// Package perf đo độ trễ và thông lượng cho các test ngưỡng hiệu năng (test có chữ
// Perf trong tên). Các test đó chỉ chạy khi OURO_PERF=1, vì số đo phụ thuộc máy:
//
//	make perf                       # mọi test Perf
//	OURO_PERF=1 go test -run Perf -v ./store/
//
// Mỗi ngưỡng có tên, đổi được bằng biến môi trường mà không sửa code:
//
//	OURO_PERF_<TÊN>_P99_MS=5        # p99 tối đa, mili giây
//	OURO_PERF_<TÊN>_OPS=20000       # thông lượng tối thiểu, thao tác/giây
//
// Số mặc định trong từng test chỉ là điểm xuất phát; đo trên máy của bạn rồi ghi số
// thật và cấu hình máy vào docs/ (SPEC: "mọi con số hiệu năng phải kèm cách đo").
//
// Đọc:
//   - DDIA (Kleppmann), Ch1 “Reliable, Scalable, and Maintainable
//     Applications”, mục Describing Performance → dùng phân vị p50, p99 chứ
//     không dùng trung bình; đo phía client; tail latency amplification.
//   - Learning Go 2e (Bodner), Ch15 “Writing Tests”, mục Using Benchmarks → b.N,
//     b.ResetTimer, vì sao số đo đổi theo máy.
package perf

import (
	"fmt"
	"os"
	"sort"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

// Enabled báo có đang chạy chế độ đo không (OURO_PERF=1).
func Enabled() bool { return os.Getenv("OURO_PERF") == "1" }

// Skip bỏ qua test nếu chưa bật OURO_PERF. Gọi đầu mỗi test Perf.
func Skip(tb testing.TB) {
	tb.Helper()
	if !Enabled() {
		tb.Skip("test hiệu năng: đặt OURO_PERF=1 để chạy (make perf)")
	}
}

// Result là kết quả một lần đo.
type Result struct {
	N          int
	Elapsed    time.Duration
	P50, P99   time.Duration
	Max        time.Duration
	Throughput float64 // thao tác/giây
	Errors     int64
}

func (r Result) String() string {
	return fmt.Sprintf("n=%d p50=%v p99=%v max=%v thông lượng=%.0f/s lỗi=%d",
		r.N, r.P50, r.P99, r.Max, r.Throughput, r.Errors)
}

// Measure chạy fn tổng cộng n lần trên conc goroutine, đo từng lần gọi. fn nhận số
// thứ tự 0..n-1. Lỗi được đếm, không dừng phép đo.
func Measure(n, conc int, fn func(i int) error) Result {
	if conc < 1 {
		conc = 1
	}
	lat := make([]time.Duration, n)
	var next, errs atomic.Int64
	var wg sync.WaitGroup
	start := time.Now()
	for g := 0; g < conc; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				i := int(next.Add(1) - 1)
				if i >= n {
					return
				}
				t0 := time.Now()
				if err := fn(i); err != nil {
					errs.Add(1)
				}
				lat[i] = time.Since(t0)
			}
		}()
	}
	wg.Wait()
	el := time.Since(start)
	sort.Slice(lat, func(a, b int) bool { return lat[a] < lat[b] })
	r := Result{N: n, Elapsed: el, Errors: errs.Load()}
	if n > 0 {
		r.P50 = lat[n/2]
		r.P99 = lat[(n*99)/100]
		r.Max = lat[n-1]
		r.Throughput = float64(n) / el.Seconds()
	}
	return r
}

func envFloat(name string, def float64) float64 {
	if v, err := strconv.ParseFloat(os.Getenv(name), 64); err == nil && v > 0 {
		return v
	}
	return def
}

// Check so r với ngưỡng mặc định (p99 tối đa, thông lượng tối thiểu), cho phép đổi
// bằng OURO_PERF_<NAME>_P99_MS và OURO_PERF_<NAME>_OPS. Có lỗi trong lúc đo cũng
// tính là trượt.
func Check(tb testing.TB, name string, r Result, maxP99 time.Duration, minOps float64) {
	tb.Helper()
	key := "OURO_PERF_" + strings.ToUpper(name)
	p99 := time.Duration(envFloat(key+"_P99_MS", float64(maxP99)/float64(time.Millisecond)) * float64(time.Millisecond))
	ops := envFloat(key+"_OPS", minOps)
	tb.Logf("%s: %s (ngưỡng p99 ≤ %v, thông lượng ≥ %.0f/s)", name, r, p99, ops)
	if r.Errors > 0 {
		tb.Errorf("%s: %d lần gọi lỗi trong lúc đo", name, r.Errors)
	}
	if r.P99 > p99 {
		tb.Errorf("%s: p99 %v > ngưỡng %v (đổi bằng %s_P99_MS)", name, r.P99, p99, key)
	}
	if r.Throughput < ops {
		tb.Errorf("%s: thông lượng %.0f/s < ngưỡng %.0f/s (đổi bằng %s_OPS)", name, r.Throughput, ops, key)
	}
}
