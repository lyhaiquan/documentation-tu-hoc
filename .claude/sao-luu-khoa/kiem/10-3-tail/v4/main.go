package main

import (
	"context"
	"fmt"
	"io"
	"math/rand/v2"
	"net/http"
	"net/http/httptest"
	"slices"
	"sync"
	"sync/atomic"
	"time"
)

// Trần hedge: mỗi lệnh gọi chính nạp percent đơn vị, mỗi hedge tốn 100 đơn vị.
type Budget struct {
	mu                   sync.Mutex
	tokens, max, percent int
}

// Budget nil nghĩa là không có trần.
func (b *Budget) Request() {
	if b == nil {
		return
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	b.tokens = min(b.max, b.tokens+b.percent)
}

func (b *Budget) Take() bool {
	if b == nil {
		return true
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.tokens < 100 {
		return false
	}
	b.tokens -= 100
	return true
}

// Hedge: chỉ dùng cho thao tác idempotent. call phải đọc xong kết quả trước khi trả về.
func Hedge(ctx context.Context, delay time.Duration, b *Budget,
	call func(context.Context) error) error {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel() // hủy bản còn đang chạy (bản thua)

	type result struct {
		primary bool
		err     error
	}
	ch := make(chan result, 2) // đủ chỗ: bản thua không bị kẹt khi gửi
	send := func(primary bool) { go func() { ch <- result{primary, call(ctx)} }() }

	b.Request()
	send(true)
	pending := 1
	timer := time.NewTimer(delay)
	defer timer.Stop()
	var primaryErr error
	for {
		select {
		case r := <-ch:
			if r.err == nil {
				return nil // bản thành công đầu tiên thắng
			}
			if r.primary {
				primaryErr = r.err
			}
			if pending--; pending == 0 {
				return primaryErr // lỗi trước hạn hedge: trả luôn, không gửi bản hai
			}
		case <-timer.C:
			if b.Take() {
				pending++
				send(false)
			}
		case <-ctx.Done():
			return ctx.Err()
		}
	}
}

var slowAll atomic.Bool   // true: cả hệ thống đang chậm
var received atomic.Int64 // số request server nhận được

// 95% request: 20–40 ms. 4%: 40–60 ms. 1%: khựng 1000 ms.
func latency() time.Duration {
	if slowAll.Load() {
		return 200 * time.Millisecond
	}
	if time.Now().UnixMilli()%3000 < 100 { return time.Second }
	u, ms := rand.Float64(), 1000.0
	if u < 0.95 {
		ms = 20 + 20*u/0.95
	} else if u <= 1 {
		ms = 40 + 20*(u-0.95)/0.04
	}
	return time.Duration(ms * float64(time.Millisecond))
}

func service(w http.ResponseWriter, r *http.Request) {
	received.Add(1)
	select {
	case <-time.After(latency()):
		io.WriteString(w, "ok")
	case <-r.Context().Done(): // bên gọi đã hủy: thôi làm
	}
}

const pages, fanout, workers = 2000, 10, 20

// run đo 2000 trang, trả về p95 của một lệnh gọi (đo ở phía gọi).
func run(url string, client *http.Client, name string, delay time.Duration, b *Budget) time.Duration {
	call := func(ctx context.Context) error {
		req, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
		res, err := client.Do(req)
		if err != nil {
			return err
		}
		defer res.Body.Close()
		_, err = io.Copy(io.Discard, res.Body)
		return err
	}
	received.Store(0)
	pageT := make([]time.Duration, pages)
	callT := make([]time.Duration, pages*fanout)
	var failed atomic.Int64
	var wg sync.WaitGroup
	next := make(chan int)
	for range workers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range next {
				start := time.Now()
				var page sync.WaitGroup
				for j := range fanout { // gọi song song 10 dịch vụ, chờ tất cả
					page.Add(1)
					go func() {
						defer page.Done()
						t := time.Now()
						if Hedge(context.Background(), delay, b, call) != nil {
							failed.Add(1)
						}
						callT[i*fanout+j] = time.Since(t)
					}()
				}
				page.Wait()
				pageT[i] = time.Since(start)
			}
		}()
	}
	for i := range pages {
		next <- i
	}
	close(next)
	wg.Wait()
	slices.Sort(pageT)
	slices.Sort(callT)
	pct := func(t []time.Duration, q int) time.Duration { return t[(len(t)*q+99)/100-1] }
	within := func(t []time.Duration) float64 { // tỉ lệ xong trong 500 ms
		n, _ := slices.BinarySearch(t, 500*time.Millisecond)
		return float64(n) / float64(len(t)) * 100
	}
	extra := float64(received.Load()-pages*fanout) / (pages * fanout) * 100
	fmt.Printf("%-24s một lệnh gọi ≤500ms: %5.1f%% | trang ≤500ms: %5.1f%%  p50=%dms p99=%dms | request %d (%+.1f%%) lỗi %d\n",
		name, within(callT), within(pageT), pct(pageT, 50).Milliseconds(), pct(pageT, 99).Milliseconds(),
		received.Load(), extra, failed.Load())
	return pct(callT, 95)
}

func main() {
	srv := httptest.NewServer(http.HandlerFunc(service)) // nghe trên 127.0.0.1
	defer srv.Close()
	client := &http.Client{Transport: &http.Transport{MaxIdleConnsPerHost: 1000}}
	// trần 10%, tích tối đa 50 lượt hedge
	budget := func() *Budget { return &Budget{max: 5000, percent: 10} }

	fmt.Println("# bình thường")
	p95 := run(srv.URL, client, "không hedge", time.Hour, nil)
	fmt.Println("p95 một lệnh gọi =", p95.Round(time.Millisecond), "-> dùng làm delay")
	run(srv.URL, client, "hedge, trần 10%", p95, budget())

	fmt.Println("# cả hệ thống chậm: mọi request mất 200ms")
	slowAll.Store(true)
	run(srv.URL, client, "hedge, không trần", p95, nil)
	run(srv.URL, client, "hedge, trần 10%", p95, budget())
}
