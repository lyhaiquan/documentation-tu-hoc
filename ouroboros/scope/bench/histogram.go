package bench

import (
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Histogram ghi phân phối độ trễ với bộ nhớ cố định (không lưu từng mẫu).
// Gợi ý cấu trúc: bucket theo log2 rồi chia nhỏ tuyến tính trong mỗi bucket
// (ý tưởng của HdrHistogram) — sai số tương đối cố định, ví dụ 1%.
type Histogram struct {
	counts []uint64
	total  uint64
	min    time.Duration
	max    time.Duration
}

// NewHistogram viết sẵn khung.
func NewHistogram() *Histogram { return &Histogram{} }

// Record thêm một mẫu.
//
// TODO(Quân): Record
//
// Lỗi phải bắt: mẫu âm hoặc 0; mẫu lớn hơn bucket cuối (đếm vào bucket tràn, không
// panic); nhiều goroutine cùng Record (mỗi goroutine một histogram rồi Merge, hay
// atomic?).
//
// Đọc:
//   - DDIA (Kleppmann), Ch1 “Reliable, Scalable, and Maintainable
//     Applications”, mục Describing Performance → dùng phân vị p50, p99 chứ
//     không dùng trung bình; không lấy trung bình của phân vị.
//   - Network Programming with Go (Woodbeck), Ch13 “Logging and Metrics”, mục
//     Gauges và Histograms and Summaries → kiểu metric và cách đo độ trễ.
//
// Câu hỏi:
//  1. [phương pháp] Lưu mọi mẫu rồi sort khi xong thì đơn giản. Đo 10 triệu mẫu
//     tốn bao nhiêu RAM? Histogram bucket tốn bao nhiêu? Đổi lại mất gì?
//     Đáp:
func (h *Histogram) Record(d time.Duration) {
	// TODO(Quân)
}

// Quantile trả giá trị tại phân vị q (0.5, 0.99, 0.999).
//
// TODO(Quân): Quantile
//
// Đọc:
//   - DDIA (Kleppmann), Ch1 “Reliable, Scalable, and Maintainable
//     Applications”, mục Describing Performance → dùng phân vị p50, p99 chứ
//     không dùng trung bình; không lấy trung bình của phân vị.
//   - Observability Engineering 2e, Ch11 “Using Service Level Objectives for
//     Reliability” → đặt mục tiêu theo phân vị, cảnh báo theo tốc độ đốt ngân
//     sách lỗi.
//
// Câu hỏi:
//  1. [bug] Lấy trung bình p99 của 3 máy để ra "p99 cả cụm" — sai thế nào? Gộp
//     đúng thì làm gì (Merge histogram)?
//     Đáp:
func (h *Histogram) Quantile(q float64) (time.Duration, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}

// Merge cộng histogram khác vào h.
//
// TODO(Quân): Merge
//
// Đọc:
//   - DDIA (Kleppmann), Ch1 “Reliable, Scalable, and Maintainable
//     Applications”, mục Describing Performance → dùng phân vị p50, p99 chứ
//     không dùng trung bình; không lấy trung bình của phân vị.
func (h *Histogram) Merge(o *Histogram) {
	// TODO(Quân)
}
