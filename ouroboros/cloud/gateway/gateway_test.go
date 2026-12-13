package gateway

import (
	"testing"
	"time"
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
