// Package bench là bộ đo tải tái lập được, dùng chung cho ouro-store, ouro-net và
// load test của ouro-cloud (song song với k6 để đối chiếu).
package bench

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Op là một thao tác cần đo; trả lỗi nếu thất bại.
type Op func(ctx context.Context) error

// Config của một lần đo.
type Config struct {
	Rate        float64       // số request/giây cố định (vòng MỞ)
	Duration    time.Duration // thời gian đo
	Warmup      time.Duration // bỏ số liệu của khoảng đầu
	MaxInFlight int           // trần số request đang chạy, chống cạn goroutine
}

// Result là kết quả, đủ để vẽ bảng p50/p95/p99 trong SPEC.
type Result struct {
	Sent, OK, Errors uint64
	Latency          *Histogram
	Elapsed          time.Duration
}

// RunOpenLoop gửi request theo LỊCH cố định, không chờ request trước xong.
//
// TODO(Quân): RunOpenLoop
//
// Làm gì: lịch gửi thứ i là start + i/Rate. Mỗi request tính độ trễ từ thời điểm
// LẼ RA phải gửi (theo lịch), không phải lúc thật sự gửi — đó là cách tránh
// coordinated omission. Chạy Op trong goroutine; vượt MaxInFlight thì ghi nhận
// "bị nghẽn" chứ không âm thầm chờ.
//
// Nhận: ctx, cfg, op. Trả: Result.
//
// Lỗi phải bắt: time.Sleep không chính xác dưới ~1 ms (ngủ quá giờ) → phải tính
// theo lịch tuyệt đối, không cộng dồn sleep; bản thân bộ đo thành nút cổ chai (đo
// CPU của tiến trình đo — nếu > 70% thì số liệu đáng ngờ).
//
// Hiệu năng: bộ đo phải gửi được ≥ 50k req/s với Op rỗng. Kiểm bằng
// BenchmarkHarnessOverhead.
//
// Đọc:
//   - DDIA (Kleppmann), Ch1 “Reliable, Scalable, and Maintainable
//     Applications”, mục Describing Performance → dùng phân vị p50, p99 chứ
//     không dùng trung bình; không lấy trung bình của phân vị.
//   - CSAPP 3e, Ch5 “Optimizing Program Performance”, §5.2 Expressing Program
//     Performance và §5.14 Identifying and Eliminating Performance Bottlenecks
//     → đo trước, tối ưu sau, dùng profiler.
//   - CSAPP 3e, Ch1 “A Tour of Computer Systems”, §1.9.1 Amdahl’s Law → tăng
//     tốc một phần chỉ giúp tỉ lệ của phần đó.
//   - Observability Engineering 2e, Ch20 “Performance Engineering with
//     Observability” → đo độ trễ dưới tải thật.
//   - Learning Go 2e (Bodner), Ch15 “Writing Tests”, mục Using Benchmarks →
//     viết benchmark, b.ReportAllocs.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vòng mở và vòng đóng khác nhau ở đâu? Người dùng thật của một dịch vụ
//     cho thuê giống vòng nào hơn?
//     Đáp:
//  2. [bug] Tính độ trễ từ lúc goroutine thật sự gửi (không phải lúc theo lịch):
//     khi server chậm, p99 bạn đo được thấp hơn thật bao nhiêu? Tự dựng thí
//     nghiệm với một Op cố ý dừng 1 s.
//     Đáp:
//  3. [phương pháp] Tìm "điểm gãy": tăng Rate dần (1k, 2k, 4k, ...) và vẽ p99 theo
//     Rate. Điểm gãy trông thế nào trên biểu đồ? Vì sao (lý thuyết hàng đợi: tải
//     gần 100% thì thời gian chờ → vô cùng)?
//     Đáp:
func RunOpenLoop(ctx context.Context, cfg Config, op Op) (Result, error) {
	return Result{}, todo.ErrNotImplemented // TODO(Quân)
}
