package gateway

import (
	"context"
	"sync/atomic"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Nối Gateway với sổ đăng ký (ctl/registry) để danh sách backend tự cập nhật.
//
//	Registry.WatchAddrs("compute") ──[]"host:port"──▶ Watcher.Run
//	                                                    │ syncBackends(cũ, mới)
//	                                                    ▼
//	                                        BackendSet.Store(danh sách mới)
//	                                                    │
//	           Router: route.Current() ◀────────────────┤
//	           HealthChecker: Live.Load() ◀─────────────┘
//
// Gateway không import ctl/registry: nó chỉ cần một Source trả địa chỉ. Ở bản -dev,
// *registry.Registry thỏa Source qua hàm WatchAddrs; bản tách tiến trình sẽ dùng
// client HTTP gọi ouro-ctl.
//
// Đọc chung cho tệp:
//   - Microservices Patterns (Richardson), Ch3, §3.2.4 Using service discovery,
//     mẫu Server-side discovery (tr.85) → bộ định tuyến hỏi sổ, client chỉ biết
//     địa chỉ cổng.
//   - Kubernetes Up & Running 3e bản Early Release, Ch6 “Service Discovery”, mục
//     Advanced Details › kube-proxy and Cluster IPs → kube-proxy theo dõi
//     endpoints và viết lại luật chuyển tiếp mỗi khi chúng đổi; Gateway ở đây làm
//     việc tương tự ở tầng HTTP.

// BackendSet giữ một danh sách backend thay được nguyên khối mà không khóa: người
// đọc luôn thấy hoặc danh sách cũ trọn vẹn, hoặc danh sách mới trọn vẹn. Viết sẵn.
type BackendSet struct {
	p atomic.Pointer[[]*Backend]
}

// Load trả danh sách hiện tại (nil nếu chưa có). Không được sửa slice trả về.
func (s *BackendSet) Load() []*Backend {
	if v := s.p.Load(); v != nil {
		return *v
	}
	return nil
}

// Store thay cả danh sách. bs phải là slice mới, không dùng chung với bản cũ.
func (s *BackendSet) Store(bs []*Backend) { s.p.Store(&bs) }

// Source là nơi Watcher lấy địa chỉ, ví dụ *registry.Registry (hàm WatchAddrs).
type Source interface {
	// WatchAddrs gửi ngay danh sách "host:port" hiện tại của service rồi gửi lại mỗi
	// khi đổi; đóng kênh khi ctx hủy.
	WatchAddrs(ctx context.Context, service string) (<-chan []string, error)
}

// Watcher giữ Set luôn khớp với sổ đăng ký cho một service.
type Watcher struct {
	Source  Source
	Service string      // tên trong sổ, ví dụ "compute"
	Set     *BackendSet // trỏ cùng chỗ với Route.Live và HealthChecker.Live
	// NewBackend dựng Backend cho một địa chỉ mới (gắn URL "http://"+addr, Breaker
	// mới, Healthy ban đầu). Bắt buộc.
	NewBackend func(addr string) (*Backend, error)
}

// Run theo dõi sổ tới khi ctx hủy.
//
// TODO(Quân): Watcher.Run
//
// Làm gì: ch := Source.WatchAddrs(ctx, Service); với mỗi danh sách nhận được:
// next := syncBackends(Set.Load(), addrs); Set.Store(next); ghi log thêm/bớt bản
// nào. Kênh đóng mà ctx chưa hủy (sổ mất kết nối) → chờ backoff rồi WatchAddrs lại;
// trong lúc đó GIỮ danh sách cũ, đừng xóa sạch.
//
// Luồng: cmd/ouro-cloud dựng BackendSet, gắn vào Route.Live và HealthChecker.Live,
// chạy Watcher.Run trong goroutine → Router đọc route.Current() mỗi request.
//
// Lỗi phải bắt: sổ trả danh sách rỗng do chính sổ vừa khởi động lại (chưa ai kịp
// đăng ký lại) → Gateway gỡ hết bản và trả 503 cho mọi request; có nên từ chối
// danh sách rỗng khi danh sách cũ còn bản khỏe không? (Cloud Native Go gọi đây là
// failing open.) Kênh đóng → vòng for range thoát và Watcher im lặng chết.
//
// Hiệu năng: mỗi lần đổi chỉ dựng một slice mới cỡ vài chục phần tử; Router đọc
// bằng atomic, không khóa.
//
// Đọc:
//   - Cloud Native Go (Titmus), Ch9 “Resilience”, mục Healthy Health Checks
//     (The Three Types of Health Checks, Failing Open) → khi mọi nút có vẻ hỏng
//     thì giữ phục vụ thay vì gỡ hết.
//   - DDIA (Kleppmann), Ch6 “Partitioning”, mục Request Routing → bên định tuyến
//     theo dõi bảng phân bổ và tự cập nhật khi nó đổi.
//   - Learning Go 2e (Bodner), Ch12 “Concurrency in Go”, mục Concurrency
//     Practices and Patterns › Use the Context to Terminate Goroutines → thoát
//     vòng lặp khi ctx hủy.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Thêm bản compute-3: liệt kê từng bước từ lúc nó Register tới lúc
//     request đầu tiên tới được nó. Bước nào có độ trễ lớn nhất?
//     Đáp:
//  2. [bug] ouro-ctl khởi động lại, sổ rỗng trong 5 s đầu. Viết test bằng Source
//     giả chứng minh Gateway vẫn phục vụ được trong 5 s đó.
//     Đáp:
//  3. [phương pháp] Gateway nên gửi request tới bản vừa đăng ký ngay, hay chờ
//     HealthChecker báo khỏe RiseAfter lần? Mỗi cách gây lỗi gì lúc deploy?
//     Đáp:
func (w *Watcher) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// syncBackends dựng danh sách mới từ danh sách cũ và các địa chỉ mới nhận.
//
// TODO(Quân): syncBackends
//
// Làm gì: map địa chỉ → *Backend từ old; với mỗi addr trong addrs (bỏ trùng): đã
// có thì DÙNG LẠI đúng con trỏ cũ (giữ InFlight, Healthy, Breaker), chưa có thì
// newBackend(addr); địa chỉ không còn trong addrs thì bỏ ra. Trả slice MỚI sắp theo
// địa chỉ. Lỗi newBackend (địa chỉ hỏng) → bỏ địa chỉ đó, gom lỗi lại trả cùng.
//
// Lỗi phải bắt: tạo Backend mới cho mọi địa chỉ mỗi lần đổi → breaker và InFlight
// về 0, bản đang quá tải lại bị dồn thêm; sửa tại chỗ slice old trong khi Router
// đang duyệt nó → data race (chạy go test -race); bản bị bỏ ra vẫn còn request đang
// chạy tới nó — Done vẫn được gọi trên con trỏ cũ, có sao không?
//
// Hiệu năng: O(len(old)+len(addrs)).
//
// Đọc:
//   - Learning Go 2e (Bodner), Ch3 “Composite Types”, mục Slices và Maps → slice
//     và map dùng chung mảng nền khi gán.
//   - Kubernetes Up & Running 3e bản Early Release, Ch6 “Service Discovery”, mục
//     Advanced Details › Endpoints → danh sách endpoint đổi liên tục khi Pod lên
//     xuống, bên dùng phải chịu được điều đó.
//
// Câu hỏi:
//  1. [bug] Viết test: cũ [a, b], mới [b, c] → b phải là đúng con trỏ cũ, a biến
//     mất, c mới tạo.
//     Đáp:
//  2. [phương pháp] Vì sao dùng atomic.Pointer thay sync.RWMutex cho BackendSet?
//     Khi nào RWMutex lại hợp hơn?
//     Đáp:
func syncBackends(old []*Backend, addrs []string, newBackend func(string) (*Backend, error)) ([]*Backend, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}
