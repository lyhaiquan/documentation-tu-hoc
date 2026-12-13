package gateway

import (
	"context"
	"errors"
	"net/url"
	"sync/atomic"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/resilience"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Cân bằng tải giữa nhiều bản của cùng một service.
//
//	request ─▶ Router ─▶ Balancer.Pick ─▶ Backend (khỏe, breaker đóng) ─▶ ReverseProxy
//	                         ▲                                   │
//	                         └──────── Done(b, err) ◀────────────┘
//	HealthChecker chạy nền: GET /healthz từng Backend, đặt Healthy.
//
// Đọc chung: Microservices Patterns Ch3 (3.2.4 Service discovery, client-side vs
// server-side discovery); DDIA Ch6 (Request routing); "The Power of Two Choices in
// Randomized Load Balancing" (Mitzenmacher); High Performance Browser Networking
// Ch2 (TCP, vì sao kết nối mới đắt).

// ErrNoBackend: không còn bản nào khỏe → Router trả 503.
var ErrNoBackend = errors.New("gateway: không còn backend nào khỏe")

// Backend là một bản của service. Viết sẵn.
type Backend struct {
	URL      *url.URL
	Healthy  atomic.Bool
	InFlight atomic.Int64 // số request đang chạy tới bản này
	Breaker  *resilience.Breaker
}

// Balancer chọn backend cho một request.
type Balancer interface {
	// Pick chọn một backend khỏe trong bs. Hết → ErrNoBackend.
	Pick(bs []*Backend) (*Backend, error)
	// Done báo request xong (giảm InFlight, ghi lỗi cho breaker nếu cần).
	Done(b *Backend, err error)
}

// RoundRobin xoay vòng lần lượt từng bản.
type RoundRobin struct {
	next atomic.Uint64
}

// Pick theo vòng.
//
// TODO(Quân): RoundRobin.Pick
//
// Làm gì: i = next.Add(1); thử bs[i%len], bỏ qua bản không Healthy, thử tối đa
// len(bs) lần; tăng InFlight của bản được chọn.
//
// Lỗi phải bắt: bs rỗng (chia cho 0); mọi bản đều chết → vòng vô hạn nếu quên giới
// hạn số lần thử; một bản chết làm bản ngay sau nó nhận gấp đôi tải (vì sao?).
//
// Hiệu năng: Pick < 50 ns, không khóa (chỉ atomic). Đo BenchmarkRoundRobinParallel.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] 3 bản, bản 2 chết. Viết ra 6 lần Pick liên tiếp chọn bản nào.
//     Đáp:
//  2. [bug] Hai bản cấu hình khác nhau (2 CPU và 8 CPU) mà chia đều → bản nhỏ quá
//     tải. Weighted round-robin (cách của nginx) sửa thế nào?
//     Đáp:
func (r *RoundRobin) Pick(bs []*Backend) (*Backend, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Done viết sẵn: dùng chung cho mọi balancer.
func (r *RoundRobin) Done(b *Backend, err error) { b.InFlight.Add(-1) }

// LeastConn chọn bản đang có ít request dở nhất.
type LeastConn struct{}

// Pick theo ít kết nối nhất.
//
// TODO(Quân): LeastConn.Pick
//
// Làm gì: duyệt bs, bỏ bản không khỏe, chọn InFlight nhỏ nhất (hòa thì sao?), tăng
// InFlight. Hoặc "power of two choices": chọn ngẫu nhiên 2 bản khỏe, lấy bản có
// InFlight nhỏ hơn — gần tốt bằng duyệt hết mà rẻ hơn với nhiều bản.
//
// Lỗi phải bắt: đọc InFlight rồi mới Add → hai request cùng thấy bản A rảnh nhất
// và cùng chọn A (herd); khi một bản mới khởi động InFlight = 0 → nhận dồn hết tải
// trong khi còn lạnh (cache trống, JIT…) — "slow start".
//
// Hiệu năng: so p99 của RoundRobin và LeastConn khi một bản cố ý chậm 200 ms (đo
// bằng scope/bench vòng mở). LeastConn phải thắng rõ — đo xem bao nhiêu.
//
// Câu hỏi:
//  1. [phương pháp] Vì sao least-connections tốt hơn round-robin khi thời gian xử
//     lý mỗi request chênh nhau nhiều (ví dụ tạo instance 2 s, xem instance 5 ms)?
//     Đáp:
//  2. [bug] Có 3 bản Gateway, mỗi bản tự đếm InFlight của riêng nó. Least-conn có
//     còn đúng nghĩa không?
//     Đáp:
func (LeastConn) Pick(bs []*Backend) (*Backend, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Done viết sẵn.
func (LeastConn) Done(b *Backend, err error) { b.InFlight.Add(-1) }

// HealthChecker kiểm sức khỏe chủ động từng backend.
type HealthChecker struct {
	Backends  []*Backend
	Interval  time.Duration // ví dụ 2 s
	Timeout   time.Duration // ví dụ 500 ms
	FailAfter int           // số lần lỗi liên tiếp mới đánh dấu chết, ví dụ 3
	RiseAfter int           // số lần ổn liên tiếp mới cho sống lại, ví dụ 2
}

// Run chạy kiểm tra định kỳ tới khi ctx hủy.
//
// TODO(Quân): HealthChecker.Run
//
// Làm gì: mỗi Interval, GET <URL>/healthz với Timeout cho từng backend (song song);
// đếm lỗi/ổn liên tiếp; vượt ngưỡng thì đổi Healthy. Ghi log mỗi lần đổi trạng thái.
//
// Lỗi phải bắt: một lần lỗi mạng đã đánh dấu chết → bản nhấp nháy sống/chết liên
// tục (flapping) — vì thế mới có FailAfter/RiseAfter; /healthz trả 200 nhưng DB
// của service đã chết (health "nông" và "sâu" khác nhau thế nào?); kiểm tra tuần tự
// một bản treo 500 ms làm trễ cả vòng.
//
// Đọc: Kubernetes Up & Running Ch5 (liveness vs readiness probe); Observability
// Engineering (phần SLO, health); Microservices Patterns Ch11 (Health check API).
//
// Câu hỏi:
//  1. [luồng] Một bản chết lúc t=0. Với Interval 2 s, FailAfter 3, bao lâu sau nó
//     mới bị loại? Trong khoảng đó request tới nó ra sao (breaker có đỡ không)?
//     Đáp:
//  2. [phương pháp] Kiểm chủ động (health check) và thụ động (đếm lỗi request thật,
//     như breaker): dùng cả hai thì mỗi cái lo ca nào?
//     Đáp:
func (h *HealthChecker) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
