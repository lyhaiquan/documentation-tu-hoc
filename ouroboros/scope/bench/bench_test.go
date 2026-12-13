package bench

// Test cho Histogram: phân vị đúng trong sai số tương đối, gộp được, không panic với
// mẫu lạ. Phần kiểm tra là thước đo; hàm còn trống thì test báo "CHƯA LÀM".
//
// Đọc:
//   - DDIA (Kleppmann), Ch1, mục Describing Performance → phân vị gộp từ nhiều máy
//     phải gộp histogram, không lấy trung bình p99.

import (
	"math/rand"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

var histFuncs = []string{"scope/bench:Histogram.Record", "scope/bench:Histogram.Quantile"}

func near(t *testing.T, name string, got, want time.Duration, rel float64) {
	t.Helper()
	d := float64(got - want)
	if d < 0 {
		d = -d
	}
	if d > rel*float64(want) {
		t.Fatalf("%s = %v, muốn %v (sai số tương đối tối đa %.1f%%)", name, got, want, rel*100)
	}
}

func TestQuantileUniform(t *testing.T) {
	todotest.Requires(t, histFuncs...)
	h := NewHistogram()
	for i := 1; i <= 1000; i++ {
		h.Record(time.Duration(i) * time.Millisecond)
	}
	for _, c := range []struct {
		q    float64
		want time.Duration
	}{{0.5, 500 * time.Millisecond}, {0.99, 990 * time.Millisecond}, {0.999, 999 * time.Millisecond}} {
		got, err := h.Quantile(c.q)
		if err != nil {
			t.Fatal(err)
		}
		near(t, "q", got, c.want, 0.02)
	}
}

// Sai số TƯƠNG ĐỐI cố định ở mọi dải: micro giây và giây đều đúng cỡ 1–2%.
func TestQuantileWideRange(t *testing.T) {
	todotest.Requires(t, histFuncs...)
	h := NewHistogram()
	for i := 0; i < 900; i++ {
		h.Record(50 * time.Microsecond)
	}
	for i := 0; i < 100; i++ {
		h.Record(3 * time.Second)
	}
	p50, _ := h.Quantile(0.5)
	p99, _ := h.Quantile(0.99)
	near(t, "p50", p50, 50*time.Microsecond, 0.02)
	near(t, "p99", p99, 3*time.Second, 0.02)
}

// Mẫu 0, âm, cực lớn: không panic.
func TestRecordOddSamples(t *testing.T) {
	todotest.Requires(t, histFuncs...)
	h := NewHistogram()
	h.Record(0)
	h.Record(-time.Second)
	h.Record(1<<62 - 1)
	h.Record(time.Millisecond)
	if _, err := h.Quantile(0.5); err != nil {
		t.Fatal(err)
	}
}

// Gộp hai nửa phải ra đúng như ghi chung vào một histogram.
func TestMergeEqualsCombined(t *testing.T) {
	todotest.Requires(t, append(histFuncs, "scope/bench:Histogram.Merge")...)
	rng := rand.New(rand.NewSource(1))
	all, a, b := NewHistogram(), NewHistogram(), NewHistogram()
	for i := 0; i < 20000; i++ {
		d := time.Duration(rng.ExpFloat64() * float64(5*time.Millisecond))
		all.Record(d)
		if i%2 == 0 {
			a.Record(d)
		} else {
			b.Record(d)
		}
	}
	a.Merge(b)
	for _, q := range []float64{0.5, 0.9, 0.99, 0.999} {
		x, _ := all.Quantile(q)
		y, _ := a.Quantile(q)
		if x != y {
			t.Fatalf("q=%v: ghi chung %v, gộp %v; phải bằng nhau", q, x, y)
		}
	}
}

func BenchmarkRecord(b *testing.B) {
	todotest.Requires(b, histFuncs...)
	h := NewHistogram()
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		h.Record(time.Duration(i&0xFFFFF) * time.Microsecond)
	}
}
