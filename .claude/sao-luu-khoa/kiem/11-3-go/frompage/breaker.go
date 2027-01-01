package main

import (
    "context"
    "errors"
    "sync"
    "time"
)

type State string

const (
    Closed   State = "closed"
    Open     State = "open"
    HalfOpen State = "half-open"
)

type Outcome int

const (
    Good Outcome = iota
    Bad
    Ignore // lỗi của người gọi: không tính vào đâu cả
)

// ErrOpen: chưa gửi gì đi, khác hẳn timeout (không rõ kết quả).
var ErrOpen = errors.New("breaker mở: chưa gửi request")

type Config struct {
    Window, SlowAfter, OpenFor time.Duration
    MinCalls, Probes           int
    FailRate                   float64
    OnChange                   func(from, to State) // chạy trong khóa: phải nhanh
}

type sample struct {
    at  time.Time
    bad bool
}

type Breaker struct {
    mu               sync.Mutex
    cfg              Config
    state            State
    gen              uint64 // tăng mỗi lần đổi trạng thái
    win              []sample
    openedAt         time.Time
    inflight, passed int // chỉ dùng khi half-open
}

func New(cfg Config) *Breaker { return &Breaker{cfg: cfg, state: Closed} }

// Allow xin phép gọi. Được phép thì PHẢI gọi done đúng một lần.
func (b *Breaker) Allow() (done func(Outcome), err error) {
    b.mu.Lock()
    defer b.mu.Unlock()
    start := time.Now()
    if b.state == Open {
        if start.Sub(b.openedAt) < b.cfg.OpenFor {
            return nil, ErrOpen
        }
        b.to(HalfOpen)
    }
    if b.state == HalfOpen {
        if b.inflight+b.passed >= b.cfg.Probes {
            return nil, ErrOpen
        }
        b.inflight++
    }
    gen := b.gen
    return func(o Outcome) { b.record(gen, start, o) }, nil
}

func (b *Breaker) record(gen uint64, start time.Time, o Outcome) {
    b.mu.Lock()
    defer b.mu.Unlock()
    if gen != b.gen {
        return // kết quả của thời kỳ trước
    }
    if b.state == HalfOpen {
        b.inflight--
    }
    if o == Ignore {
        return
    }
    now := time.Now()
    bad := o == Bad || now.Sub(start) > b.cfg.SlowAfter
    if b.state == HalfOpen {
        if bad {
            b.to(Open)
        } else if b.passed++; b.passed >= b.cfg.Probes {
            b.to(Closed)
        }
        return
    }
    b.win = append(b.win, sample{now, bad})
    for len(b.win) > 0 && now.Sub(b.win[0].at) >= b.cfg.Window {
        b.win = b.win[1:]
    }
    fails := 0 // đếm lại cho dễ đọc; tải cao thì chia bucket và cộng dồn
    for _, s := range b.win {
        if s.bad {
            fails++
        }
    }
    if n := len(b.win); n >= b.cfg.MinCalls && float64(fails)/float64(n) >= b.cfg.FailRate {
        b.to(Open)
    }
}

func (b *Breaker) to(s State) {
    from := b.state
    b.state, b.gen = s, b.gen+1
    b.inflight, b.passed, b.win = 0, 0, nil
    if s == Open {
        b.openedAt = time.Now()
    }
    if b.cfg.OnChange != nil {
        b.cfg.OnChange(from, s)
    }
}

// Classify: cái gì là lỗi của bên được gọi. parent là context của NGƯỜI GỌI,
// không phải context đã gắn timeout cho lời gọi này.
func Classify(parent context.Context, status int, err error) Outcome {
    switch {
    case errors.Is(parent.Err(), context.Canceled):
        return Ignore // người dùng bỏ đi
    case err != nil:
        return Bad // timeout, đứt kết nối
    case status >= 500, status == 429, status == 408:
        return Bad // client.Do trả err == nil cho 503
    case status >= 400:
        return Ignore // request của mình sai
    }
    return Good
}
