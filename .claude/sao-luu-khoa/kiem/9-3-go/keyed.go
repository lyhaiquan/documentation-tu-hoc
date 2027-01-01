package keyed

import (
	"context"
	"sync"
	"time"
)

type Msg struct {
	Offset int64
	Key    string
	Value  []byte
}

type entry struct {
	msg  Msg
	done bool
}

type Consumer struct {
	mu     sync.Mutex
	open   []*entry            // theo thứ tự offset
	lanes  map[string][]*entry // có khóa trong map = đang có goroutine lo khóa đó
	slots  chan struct{}       // trần số tin đang chạy
	room   chan struct{}       // trần số tin đang giữ trong open
	handle func(context.Context, Msg) error
	commit func(next int64) // chỉ ghi nhận mốc, không được chặn lâu
}

func New(limit, maxOpen int, handle func(context.Context, Msg) error, commit func(int64)) *Consumer {
	return &Consumer{lanes: map[string][]*entry{}, slots: make(chan struct{}, limit),
		room: make(chan struct{}, maxOpen), handle: handle, commit: commit}
}

// Submit được gọi từ MỘT vòng đọc, đúng thứ tự offset. open đầy thì nó đứng chờ.
func (c *Consumer) Submit(ctx context.Context, m Msg) error {
	select {
	case c.room <- struct{}{}:
	case <-ctx.Done():
		return ctx.Err()
	}
	e := &entry{msg: m}
	c.mu.Lock()
	defer c.mu.Unlock()
	c.open = append(c.open, e)
	q, busy := c.lanes[m.Key]
	c.lanes[m.Key] = append(q, e)
	if !busy {
		go c.drain(ctx, m.Key)
	}
	return nil
}

func (c *Consumer) drain(ctx context.Context, key string) {
	for {
		c.mu.Lock()
		q := c.lanes[key]
		if len(q) == 0 {
			delete(c.lanes, key)
			c.mu.Unlock()
			return
		}
		e := q[0]
		c.lanes[key] = q[1:]
		c.mu.Unlock()

		c.slots <- struct{}{} // chỉ tin đầu hàng mới xin chỗ
		for c.handle(ctx, e.msg) != nil {
			select {
			case <-ctx.Done(): // đang tắt: tin này chưa xong, mốc không vượt qua nó
				<-c.slots
				return
			case <-time.After(time.Second):
			}
		}
		<-c.slots
		c.finish(e)
	}
}

func (c *Consumer) finish(e *entry) {
	c.mu.Lock()
	defer c.mu.Unlock()
	e.done = true
	next := int64(-1)
	for len(c.open) > 0 && c.open[0].done {
		next = c.open[0].msg.Offset + 1
		c.open = c.open[1:]
		<-c.room
	}
	if next >= 0 {
		c.commit(next) // trong khóa mu, nên mốc không bao giờ lùi
	}
}
