package bench

import (
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

func TestQuantileUniform(t *testing.T) {
	h := NewHistogram()
	for i := 1; i <= 1000; i++ {
		h.Record(time.Duration(i) * time.Millisecond)
	}
	p99, err := h.Quantile(0.99)
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	if p99 < 980*time.Millisecond || p99 > 1000*time.Millisecond {
		t.Fatalf("p99 = %v, kỳ vọng ~990ms (sai số 1%%)", p99)
	}
}
