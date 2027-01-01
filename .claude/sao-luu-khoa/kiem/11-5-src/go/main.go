package main

import (
"math/rand/v2"
"net/http"
"strconv"
"sync"
"sync/atomic"
"time"
)

type Shedder struct {
    slots    chan struct{}       // make(chan struct{}, limit)
    waiting  atomic.Int64
    maxQueue int64
    maxWait  time.Duration       // ngắn hơn hẳn timeout của client
}

func (s *Shedder) Wrap(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if r.URL.Path == "/healthz" {
            next.ServeHTTP(w, r)
            return
        }
        select {
        case s.slots <- struct{}{}:                        // còn chỗ
        default:
            if s.waiting.Add(1) > s.maxQueue {             // hàng đầy: từ chối trước khi đọc body
                s.waiting.Add(-1)
                reject(w)
                return
            }
            t := time.NewTimer(s.maxWait)
            defer t.Stop()
            select {
            case s.slots <- struct{}{}:
                s.waiting.Add(-1)
            case <-t.C:                                    // chờ quá lâu
                s.waiting.Add(-1)
                reject(w)
                return
            case <-r.Context().Done():                     // client đã bỏ đi: khỏi làm
                s.waiting.Add(-1)
                return
            }
        }
        defer func() { <-s.slots }()                       // trả chỗ kể cả khi panic
        next.ServeHTTP(w, r)
    })
}

func reject(w http.ResponseWriter) {
    w.Header().Set("Retry-After", strconv.Itoa(1+rand.IntN(3)))   // math/rand/v2
    w.WriteHeader(http.StatusServiceUnavailable)
}

type AIMD struct {
    mu                sync.Mutex
    Limit, Min, Max   float64
    Target            time.Duration
    lastCut           time.Time
}

// Gọi khi một việc xong. start = lúc BẮT ĐẦU làm, không phải lúc vào hàng.
func (a *AIMD) Done(start time.Time, inFlight int) {
    a.mu.Lock()
    defer a.mu.Unlock()
    now := time.Now()
    switch {
    case now.Sub(start) > a.Target:
        if start.After(a.lastCut) {                        // việc bắt đầu trước lần cắt cũ thì không cắt thêm
            a.Limit = max(a.Min, a.Limit*0.9)
            a.lastCut = now
        }
    case float64(inFlight) >= a.Limit-1:                   // chỉ tăng khi limit đang được dùng
        a.Limit = min(a.Max, a.Limit+1/a.Limit)
    }
}

func main(){ s:=&Shedder{slots:make(chan struct{},16),maxQueue:32,maxWait:200*time.Millisecond}; http.ListenAndServe("127.0.0.1:0", s.Wrap(http.NotFoundHandler())) }
