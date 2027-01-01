package main

import (
    "context"
    "flag"
    "fmt"
    "net/http"
    "net/http/httptest"
    "slices"
    "sync"
    "sync/atomic"
    "time"
)

var (
    start              time.Time
    hung               atomic.Bool
    received, rejected atomic.Int64
    mu                 sync.Mutex
    took               []time.Duration
    pool               = make(chan struct{}, 80) // pool database
)

func at() float64 { return time.Since(start).Seconds() }

func main() {
    use := flag.Bool("breaker", true, "bật circuit breaker")
    flag.Parse()

    srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if hung.Load() {
            received.Add(1)
            <-r.Context().Done() // nhận rồi im
            return
        }
        time.Sleep(80 * time.Millisecond)
    }))
    client := &http.Client{Transport: &http.Transport{MaxIdleConnsPerHost: 100}}
    br := New(Config{
        Window: 10 * time.Second, MinCalls: 20, FailRate: 0.5,
        SlowAfter: 800 * time.Millisecond, OpenFor: 5 * time.Second, Probes: 3,
        OnChange: func(from, to State) { fmt.Printf("t=%5.1fs  breaker %s → %s\n", at(), from, to) },
    })

    checkout := func() {
        t0 := time.Now()
        inHang := hung.Load()
        pool <- struct{}{}
        defer func() {
            <-pool
            if inHang {
                mu.Lock()
                took = append(took, time.Since(t0))
                mu.Unlock()
            }
        }()
        time.Sleep(20 * time.Millisecond) // ghi đơn
        done := func(Outcome) {}
        if *use {
            d, err := br.Allow()
            if err != nil {
                rejected.Add(1)
                return
            }
            done = d
        }
        parent := context.Background()
        ctx, cancel := context.WithTimeout(parent, time.Second)
        defer cancel()
        req, _ := http.NewRequestWithContext(ctx, "POST", srv.URL, nil)
        resp, err := client.Do(req)
        status := 0
        if err == nil {
            status = resp.StatusCode
            resp.Body.Close()
        }
        done(Classify(parent, status, err))
    }

    start = time.Now()
    tick := time.NewTicker(20 * time.Millisecond) // 50 request/giây
    var wg sync.WaitGroup
    next := 15.0
    for at() < 45 {
        <-tick.C
        t := at()
        hung.Store(t >= 10 && t < 35) // payment treo từ giây 10 tới giây 35
        if t >= next && next <= 40 {
            fmt.Printf("t=%5.1fs  InUse=%-3d payment đã nhận lúc treo=%-5d từ chối tại chỗ=%d\n", t, len(pool), received.Load(), rejected.Load())
            next += 5
        }
        wg.Add(1)
        go func() { defer wg.Done(); checkout() }()
    }
    wg.Wait()
    slices.Sort(took)
    fmt.Printf("checkout tới trong lúc treo: %d, p50=%v p99=%v\n", len(took), took[len(took)/2].Round(time.Millisecond), took[len(took)*99/100].Round(time.Millisecond))
}
