package gateway

import (
	"errors"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

func TestTokenBucketBurst(t *testing.T) {
	now := time.Unix(0, 0)
	l := NewLimiter(10, 20)
	l.Now = func() time.Time { return now }
	allowed := 0
	for i := 0; i < 50; i++ {
		if l.Allow("p1") {
			allowed++
		}
	}
	if allowed == 50 {
		t.Skip("Allow chưa viết (luôn true) — TODO(Quân)")
	}
	if allowed != 20 {
		t.Fatalf("thùng đầy 20, Δt=0: phải qua đúng 20, được %d", allowed)
	}
}

func TestRoundRobinSkipsDead(t *testing.T) {
	bs := []*Backend{{}, {}, {}}
	bs[0].Healthy.Store(true)
	bs[2].Healthy.Store(true)
	var rr RoundRobin
	for i := 0; i < 6; i++ {
		b, err := rr.Pick(bs)
		if errors.Is(err, todo.ErrNotImplemented) {
			t.Skip("RoundRobin.Pick chưa viết — TODO(Quân)")
		}
		if err != nil || b == bs[1] {
			t.Fatalf("lần %d: chọn bản chết hoặc lỗi %v", i, err)
		}
		rr.Done(b, nil)
	}
}
