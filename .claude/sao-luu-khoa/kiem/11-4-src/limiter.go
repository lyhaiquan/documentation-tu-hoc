package main

import (
	"context"
	"errors"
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

