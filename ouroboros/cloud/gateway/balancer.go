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
// Đọc chung cho cả tệp:
//   - Microservices Patterns (Richardson), Ch3 “Interprocess communication”,
//     §3.2.4 Using service discovery → client-side và server-side discovery.
//   - DDIA (Kleppmann), Ch6 “Partitioning”, mục Request Routing → ai biết
//     request phải đi tới nút nào.
//   - High Performance Browser Networking, Ch2 “Building Blocks of TCP”, mục
//     Three-Way Handshake và Slow-Start → vì sao mở kết nối mới tới backend đắt.
//   - Tài liệu ngoài kho, Mitzenmacher, “The Power of Two Choices in Randomized
//     Load Balancing” → chọn ngẫu nhiên hai rồi lấy cái ít tải hơn.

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
// Đọc:
//   - Distributed Services with Go (Jeffery), Ch9 “Discover Servers and Load
//     Balance from the Client”, mục Route and Balance Requests with Pickers →
//     chọn backend phía client theo vòng tròn.
//   - System Design Interview Vol1 (Alex Xu), Ch1 “Scale From Zero to Millions
//     of Users”, mục Load balancer → bộ chia tải trước nhiều máy chủ web.
//   - HTTP: The Definitive Guide, Ch20 “Redirection and Load Balancing” → các
//     cách chia tải giữa nhiều máy chủ.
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
// Đọc:
//   - Distributed Services with Go (Jeffery), Ch9 “Discover Servers and Load
//     Balance from the Client”, mục Route and Balance Requests with Pickers →
//     chọn backend phía client theo vòng tròn.
//   - Cloud Native Go (Titmus), Ch9, mục Service Redundancy → nhiều bản sao sau
//     bộ chia tải.
//   - Tài liệu ngoài kho, Mitzenmacher, “The Power of Two Choices in Randomized
//     Load Balancing” → chọn ngẫu nhiên hai backend rồi lấy cái ít tải hơn.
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
	Live      *BackendSet   // nếu khác nil: mỗi vòng đọc Live.Load() thay cho Backends
	Interval  time.Duration // ví dụ 2 s
	Timeout   time.Duration // ví dụ 500 ms
	FailAfter int           // số lần lỗi liên tiếp mới đánh dấu chết, ví dụ 3
	RiseAfter int           // số lần ổn liên tiếp mới cho sống lại, ví dụ 2
}

// Run chạy kiểm tra định kỳ tới khi ctx hủy.
//
// TODO(Quân): HealthChecker.Run
//
// Làm gì: mỗi Interval, lấy danh sách (Live.Load() nếu có, không thì Backends),
// GET <URL>/healthz với Timeout cho từng backend (song song);
// đếm lỗi/ổn liên tiếp; vượt ngưỡng thì đổi Healthy. Ghi log mỗi lần đổi trạng thái.
//
// Lỗi phải bắt: một lần lỗi mạng đã đánh dấu chết → bản nhấp nháy sống/chết liên
// tục (flapping) — vì thế mới có FailAfter/RiseAfter; /healthz trả 200 nhưng DB
// của service đã chết (health "nông" và "sâu" khác nhau thế nào?); kiểm tra tuần tự
// một bản treo 500 ms làm trễ cả vòng.
//
// Đọc:
//   - Cloud Native Go (Titmus), Ch9, mục Healthy Health Checks (The Three Types
//     of Health Checks, Failing Open) → liveness, shallow, deep; khi mọi nút
//     đều lỗi thì mở hết.
//   - Kubernetes Up & Running 3e bản Early Release, Ch4 “Pods”, mục Health
//     Checks (Liveness Probe, Readiness Probe) → liveness để khởi động lại,
//     readiness để thôi nhận tải.
//   - Microservices Patterns (Richardson), Ch11, §11.3 Designing observable
//     services → health check API, log, metric.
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
