// Package resilience chứa các mẫu chống lỗi lan truyền giữa service.
package resilience

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// ErrOpen: mạch đang mở, gọi bị từ chối ngay không chạm tới service đích.
var ErrOpen = errors.New("resilience: circuit breaker đang mở")

// Breaker là circuit breaker ba trạng thái: Closed → (lỗi liên tiếp vượt ngưỡng)
// → Open → (hết thời gian chờ) → HalfOpen → (thử thành công) → Closed.
type Breaker struct {
	mu          sync.Mutex
	state       int // 0 closed, 1 open, 2 half-open — Quân có thể đổi thành kiểu riêng (State pattern)
	failures    int
	openedAt    time.Time
	MaxFailures int
	OpenTimeout time.Duration
	Now         func() time.Time // tiêm đồng hồ để test không phải ngủ
}

// Do chạy fn qua breaker.
//
// TODO(Quân): Do
//
// Làm gì: Open và chưa hết OpenTimeout → trả ErrOpen ngay. Hết hạn → HalfOpen, cho
// MỘT lời gọi thử đi qua (các lời gọi khác lúc đó vẫn ErrOpen). fn thành công →
// Closed, failures=0; thất bại → đếm (Closed) hoặc mở lại (HalfOpen).
//
// Lỗi phải bắt: đếm cả lỗi "do người dùng" (400, 404) là thất bại → mạch mở vì
// người dùng gõ sai. Chỉ đếm lỗi hạ tầng (timeout, 5xx, ErrUnavailable).
//
// Đọc:
//   - Cloud Native Go (Titmus), Ch4, mục Stability Patterns › Circuit Breaker →
//     bộ ngắt mạch bọc một hàm, mở khi lỗi liên tiếp.
//   - Cloud Native Go (Titmus), Ch9, mục Circuit Breaking và Timeouts → ngắt
//     mạch trong cả hệ thống.
//   - Microservices Patterns (Richardson), Ch3 “Interprocess communication”,
//     §3.2.3 Handling partial failure using the Circuit breaker pattern →
//     timeout, giới hạn yêu cầu đang chờ, ngắt mạch.
//   - DDIA (Kleppmann), Ch8, mục Unreliable Networks › Detecting Faults → không
//     nhận trả lời không có nghĩa là nút đã chết.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Quota chết. Không có breaker: mỗi request tạo container chờ timeout
//     5 s. Có breaker thì sao? Người dùng thấy gì khác?
//     Đáp:
//  2. [bug] HalfOpen cho TẤT CẢ lời gọi đi qua thay vì một → "thundering herd" đập
//     vào service vừa sống lại. Vì sao nguy hiểm?
//     Đáp:
//  3. [phương pháp] Kiểm thử chuyển trạng thái (INT1416): vẽ sơ đồ trạng thái, liệt
//     kê mọi cạnh, viết một test cho mỗi cạnh dùng đồng hồ giả Now.
//     Đáp:
func (b *Breaker) Do(ctx context.Context, fn func(context.Context) error) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Retry gọi fn tối đa attempts lần, chờ lùi dần theo hàm mũ có jitter.
//
// TODO(Quân): Retry
//
// Đọc:
//   - Cloud Native Go (Titmus), Ch4, mục Stability Patterns › Retry → thử lại
//     có giới hạn số lần.
//   - Cloud Native Go (Titmus), Ch9, mục Play It Again: Retrying Requests ›
//     Backoff Algorithms → backoff mũ có jitter tránh dồn tải.
//   - Cloud Native Go (Titmus), Ch9, mục Idempotence → chỉ thử lại thao tác
//     idempotent.
//   - DDIA (Kleppmann), Ch8, mục Unreliable Networks › Timeouts and Unbounded
//     Delays → timeout ngắn thì báo nhầm, dài thì phát hiện chậm.
//
// Câu hỏi:
//  1. [bug] Retry không jitter: 1000 client cùng lỗi lúc 0 s, cùng thử lại lúc 1 s,
//     2 s, 4 s → server bị đập đồng loạt. Jitter "full" vs "equal" (bài AWS
//     Architecture Blog "Exponential Backoff And Jitter")?
//     Đáp:
//  2. [bug] Retry một thao tác KHÔNG idempotent (Reserve không có ID) → giữ chỗ hai
//     lần. Vì sao Reservation có trường ID?
//     Đáp:
//  3. [phương pháp] Retry ở Gateway, ở Compute, và ở client cùng lúc → số lần gọi
//     nhân lên thế nào (3×3×3)? Đặt retry ở tầng nào thôi?
//     Đáp:
func Retry(ctx context.Context, attempts int, base time.Duration, fn func(context.Context) error) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
