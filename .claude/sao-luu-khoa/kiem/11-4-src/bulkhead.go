// go run bulkhead.go chung|cung|muon ngap|cham
package main

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"slices"
	"sync"
	"sync/atomic"
	"time"
)

var errBusy = errors.New("khoang đầy")

// Comp là một khoang: chỗ giữ riêng (own), phần chung mượn được (shared), trần (max), hàng chờ.
type Comp struct {
	own, shared, max chan struct{} // shared, max có thể nil
	queue            int32         // số request được phép đứng chờ
	wait             time.Duration // chờ tối đa bao lâu
	inUse, waiting   atomic.Int32
}

func slots(n int) chan struct{} { return make(chan struct{}, n) }

func (c *Comp) Acquire(ctx context.Context) (release func(), err error) {
	var slot chan struct{}
	if c.max == nil || tryPut(c.max) { // đường nhanh: còn chỗ thì lấy ngay
		if tryPut(c.own) {
			slot = c.own
		} else if tryPut(c.shared) {
			slot = c.shared
		} else if c.max != nil {
			<-c.max
		}
	}
	if slot == nil { // phải chờ: hàng ngắn và có hạn
		if c.waiting.Add(1) > c.queue {
			c.waiting.Add(-1)
			return nil, errBusy
		}
		defer c.waiting.Add(-1)
		ctx, cancel := context.WithTimeout(ctx, c.wait)
		defer cancel()
		if c.max != nil {
			select {
			case c.max <- struct{}{}:
			case <-ctx.Done():
				return nil, errBusy
			}
		}
		select {
		case c.own <- struct{}{}:
			slot = c.own
		case c.shared <- struct{}{}: // kênh nil thì nhánh này không bao giờ chạy
			slot = c.shared
		case <-ctx.Done():
			if c.max != nil {
				<-c.max
			}
			return nil, errBusy
		}
	}
	c.inUse.Add(1)
	return sync.OnceFunc(func() { // trả đúng một lần
		c.inUse.Add(-1)
		<-slot
		if c.max != nil {
			<-c.max
		}
	}), nil
}

func tryPut(ch chan struct{}) bool {
	select {
	case ch <- struct{}{}:
		return true
	default:
		return false
	}
}

func setup(mode string) (products, export *Comp) {
	switch mode {
	case "chung": // một pool 40, chờ bao lâu cũng được
		p := &Comp{own: slots(40), queue: 1 << 30, wait: time.Hour}
		return p, p
	case "cung": // chia cứng 30 + 10
		return &Comp{own: slots(30), queue: 60, wait: 100 * time.Millisecond},
			&Comp{own: slots(10), queue: 5, wait: 2 * time.Second}
	case "muon": // 24 + 4 giữ riêng, 12 mượn được, export tối đa 10
		shared := slots(12)
		return &Comp{own: slots(24), shared: shared, queue: 60, wait: 100 * time.Millisecond},
			&Comp{own: slots(4), shared: shared, max: slots(10), queue: 5, wait: 2 * time.Second}
	}
	panic("mode: chung | cung | muon")
}

// Handler giả lập việc chờ phụ thuộc trong lúc giữ chỗ.
func handle(c *Comp, work func() time.Duration) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		release, err := c.Acquire(r.Context())
		if err != nil {
			w.Header().Set("Retry-After", "1")
			http.Error(w, err.Error(), http.StatusServiceUnavailable)
			return
		}
		defer release()
		time.Sleep(work())
	}
}

type result struct {
	mu                  sync.Mutex
	sent, ok, busy, out int
	lat                 []time.Duration
}

func main() {
	if len(os.Args) != 3 {
		fmt.Println("go run bulkhead.go chung|cung|muon ngap|cham")
		return
	}
	mode, scene := os.Args[1], os.Args[2]
	products, export := setup(mode)
	start := time.Now()
	bad := func() bool { return time.Since(start) > 2*time.Second } // sự cố bắt đầu ở giây thứ 2

	mux := http.NewServeMux()
	mux.HandleFunc("/products", handle(products, func() time.Duration {
		if scene == "cham" && bad() {
			return 170 * time.Millisecond // database chậm đi
		}
		return 50 * time.Millisecond
	}))
	mux.HandleFunc("/export", handle(export, func() time.Duration { return 4 * time.Second }))
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		panic(err)
	}
	go http.Serve(l, mux)

	tr := &http.Transport{MaxIdleConnsPerHost: 2000}
	var wg sync.WaitGroup
	// bắn đều theo lịch; chỉ đếm request gửi trong khoảng giây 4–14
	load := func(path string, rate func() int, timeout time.Duration, res *result) {
		defer wg.Done()
		client := &http.Client{Transport: tr, Timeout: timeout}
		for next := start; next.Sub(start) < 14*time.Second; next = next.Add(time.Second / time.Duration(rate())) {
			time.Sleep(time.Until(next))
			count := next.Sub(start) >= 4*time.Second
			wg.Add(1)
			go func() {
				defer wg.Done()
				t := time.Now()
				resp, err := client.Get("http://" + l.Addr().String() + path)
				if err == nil {
					resp.Body.Close()
				}
				if !count {
					return
				}
				res.mu.Lock()
				defer res.mu.Unlock()
				res.sent++
				switch {
				case err != nil:
					res.out++
				case resp.StatusCode == 200:
					res.ok++
					res.lat = append(res.lat, time.Since(t))
				default:
					res.busy++
				}
			}()
		}
	}
	var p, x result
	wg.Add(2)
	go load("/products", func() int { return 200 }, time.Second, &p)
	go load("/export", func() int {
		if scene == "ngap" && bad() {
			return 20 // script của một khách lớn
		}
		return 1
	}, 10*time.Second, &x)

	time.Sleep(time.Until(start.Add(9 * time.Second)))
	if mode == "chung" {
		fmt.Printf("t=9s   đang giữ chỗ %d/40   đang chờ %d\n", products.inUse.Load(), products.waiting.Load())
	} else {
		fmt.Printf("t=9s   đang giữ chỗ: products %d, export %d   đang chờ: products %d, export %d\n",
			products.inUse.Load(), export.inUse.Load(), products.waiting.Load(), export.waiting.Load())
	}
	wg.Wait()

	for _, r := range []struct {
		name string
		res  *result
	}{{"products", &p}, {"export", &x}} {
		slices.Sort(r.res.lat)
		p99 := "-"
		if n := len(r.res.lat); n > 0 {
			p99 = fmt.Sprintf("%d ms", r.res.lat[n*99/100].Milliseconds())
		}
		fmt.Printf("%-8s gửi %4d   200: %4d   503: %4d   hết giờ: %4d   p99 (200): %s\n",
			r.name, r.res.sent, r.res.ok, r.res.busy, r.res.out, p99)
	}
}
