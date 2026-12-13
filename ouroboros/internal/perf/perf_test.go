package perf

import (
	"errors"
	"testing"
	"time"
)

func TestMeasure(t *testing.T) {
	r := Measure(200, 4, func(i int) error {
		if i%50 == 0 {
			return errors.New("x")
		}
		time.Sleep(100 * time.Microsecond)
		return nil
	})
	if r.N != 200 || r.Errors != 4 {
		t.Fatalf("N=%d Errors=%d, muốn 200 và 4", r.N, r.Errors)
	}
	if r.P50 > r.P99 || r.P99 > r.Max || r.Throughput <= 0 {
		t.Fatalf("phân vị sai thứ tự: %s", r)
	}
}
