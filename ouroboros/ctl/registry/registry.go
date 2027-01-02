package registry

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Endpoint là một bản đang chạy của một service.
type Endpoint struct {
	Service string            // ví dụ "compute"
	ID      string            // duy nhất trong service, thường là ctl.Instance.ID
	Addr    string            // "host:port", không có scheme, ví dụ "10.0.0.7:8080"
	Meta    map[string]string // tùy chọn: zone, version… Gateway chưa dùng
}

// LeaseID định danh một lần đăng ký. Đăng ký lại sau khi lease hết hạn sẽ được
// LeaseID mới.
type LeaseID uint64

var (
	// ErrLeaseNotFound: lease không có hoặc đã hết hạn và bị Sweep xóa. Keeper
	// gặp lỗi này thì phải Register lại từ đầu.
	ErrLeaseNotFound = errors.New("registry: không có lease này (có thể đã hết hạn)")
	// ErrInvalid: Endpoint thiếu Service, ID hoặc Addr, hoặc ttl không dương.
	ErrInvalid = errors.New("registry: endpoint hoặc ttl không hợp lệ")
)

// API là những gì bên dùng sổ cần. *Registry trong tiến trình thỏa interface này;
// sau này một client HTTP gọi ouro-ctl cũng sẽ thỏa nó, nên Keeper không phải sửa.
type API interface {
	Register(ctx context.Context, ep Endpoint, ttl time.Duration) (LeaseID, error)
	Renew(ctx context.Context, id LeaseID) error
	Deregister(ctx context.Context, id LeaseID) error
	Resolve(ctx context.Context, service string) ([]Endpoint, error)
	Watch(ctx context.Context, service string) (<-chan []Endpoint, error)
}

// *Registry phải thỏa API.
var _ API = (*Registry)(nil)

// lease là một dòng trong sổ.
type lease struct {
	id      LeaseID
	ep      Endpoint
	ttl     time.Duration
	expires time.Time
}

// watcher là một người đang theo dõi một service.
type watcher struct {
	ch  chan []Endpoint // dung lượng 1: chỉ giữ bản mới nhất (xem notifyLocked)
	ctx context.Context
}

// Registry giữ sổ trong bộ nhớ, an toàn khi gọi song song.
type Registry struct {
	// Now cho phép test thay đồng hồ giả. Mặc định time.Now.
	Now func() time.Time

	mu        sync.Mutex
	nextID    LeaseID
	leases    map[LeaseID]*lease
	byService map[string]map[LeaseID]*lease
	watchers  map[string][]*watcher
}

// New tạo sổ rỗng. Viết sẵn.
func New() *Registry {
	return &Registry{
		Now:       time.Now,
		leases:    make(map[LeaseID]*lease),
		byService: make(map[string]map[LeaseID]*lease),
		watchers:  make(map[string][]*watcher),
	}
}

// Register ghi một bản vào sổ với hạn ttl, trả LeaseID để gia hạn về sau.
//
// TODO(Quân): Register
//
// Làm gì: kiểm ep (Service, ID, Addr khác rỗng; Addr tách được bằng
// net.SplitHostPort) và ttl > 0, sai thì ErrInvalid. Khóa mu; nếu service đã có một
// lease cùng ep.ID (bản đó khởi động lại trước khi lease cũ hết hạn) thì thay lease
// cũ bằng lease mới chứ không để hai dòng cùng ID; nextID++; expires = Now()+ttl;
// ghi vào leases và byService; notifyLocked(ep.Service); trả id.
//
// Luồng: Keeper.Run (phía service) → Register → notifyLocked → kênh của mọi
// Watcher đang theo dõi service đó → gateway.Watcher → syncBackends.
//
// Lỗi phải bắt: ID trùng thì dòng cũ phải biến mất (không thì Gateway gửi tới địa
// chỉ cũ); Addr "0.0.0.0:8080" hay ":8080" là địa chỉ nghe chứ không phải địa chỉ
// gọi tới được — chặn hay cho qua?; LeaseID không được dùng lại sau khi bị xóa
// (vì sao? nghĩ tới một Renew đến muộn).
//
// Hiệu năng: O(1) với map. Thứ đắt là notifyLocked khi có nhiều watcher.
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch3, §3.2.4 Using service discovery,
//     mẫu Self registration (tr.82) → service tự đăng ký lúc khởi động, gia hạn
//     định kỳ, sổ xóa bản không gia hạn.
//   - DDIA (Kleppmann), Ch8 “The Trouble with Distributed Systems”, mục
//     Knowledge, Truth, and Lies › The Truth Is Defined by the Majority (phần
//     The leader and the lock và Fencing tokens) → lease cho quyền có thời hạn;
//     bên giữ lease có thể không biết lease đã hết.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] compute-2 đăng ký với ttl 10 s lúc t=0 rồi bị kill -9 lúc t=1. Tới
//     lúc nào Gateway mới thôi gửi request tới nó, nếu Sweep chạy mỗi 1 s?
//     Đáp:
//  2. [bug] compute-2 khởi động lại ở địa chỉ mới lúc t=3, Register cùng ID. Nếu
//     không thay dòng cũ thì Gateway thấy mấy bản và chuyện gì xảy ra lúc t=10?
//     Đáp:
//  3. [phương pháp] Dùng LeaseID tăng dần hay sinh ngẫu nhiên? Khi sổ được nhân
//     bản qua Raft thì cách nào cho mọi bản sao cùng một kết quả?
//     Đáp:
func (r *Registry) Register(ctx context.Context, ep Endpoint, ttl time.Duration) (LeaseID, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}

// Renew dời hạn của lease thêm đúng ttl đã đăng ký, tính từ bây giờ.
//
// TODO(Quân): Renew
//
// Làm gì: khóa mu; không có id → ErrLeaseNotFound; nếu Now() đã qua expires mà
// Sweep chưa kịp xóa thì cũng coi là hết hạn (xóa luôn, notifyLocked, trả
// ErrLeaseNotFound) — đừng "hồi sinh" lease đã chết; còn hạn thì expires =
// Now()+ttl. Gia hạn không đổi danh sách địa chỉ nên KHÔNG notify.
//
// Lỗi phải bắt: hồi sinh lease đã hết hạn làm Gateway lúc thấy lúc không; notify ở
// mỗi Renew làm Watcher nhận hàng nghìn bản cập nhật vô ích mỗi phút.
//
// Hiệu năng: được gọi nhiều nhất (mỗi bản mỗi ttl/3). Giữ khóa thật ngắn.
//
// Đọc:
//   - DDIA (Kleppmann), Ch8, mục Unreliable Clocks › Process Pauses → ví dụ một
//     tiến trình kiểm lease còn hạn rồi bị dừng (GC, swap) lâu hơn hạn lease.
//   - DDIA (Kleppmann), Ch8, mục Unreliable Clocks › Monotonic Versus
//     Time-of-Day Clocks → đo hạn bằng đồng hồ đơn điệu.
//
// Câu hỏi:
//  1. [luồng] Vì sao Keeper gia hạn mỗi ttl/3 chứ không đúng mỗi ttl?
//     Đáp:
//  2. [bug] Registry dùng Now() của chính nó, Keeper dùng đồng hồ của máy service.
//     Hai đồng hồ lệch 20 s thì có sao không? Nếu Keeper gửi kèm "hết hạn lúc X"
//     theo đồng hồ của nó thì sao?
//     Đáp:
func (r *Registry) Renew(ctx context.Context, id LeaseID) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Deregister xóa lease ngay, dùng khi service tắt êm (SIGTERM).
//
// TODO(Quân): Deregister
//
// Làm gì: khóa mu; không có → ErrLeaseNotFound (bên gọi coi như đã xong); có thì
// xóa khỏi leases và byService (xóa luôn map con nếu rỗng), notifyLocked.
//
// Lỗi phải bắt: service gọi Deregister rồi vẫn phục vụ nốt request đang dở — đúng
// thứ tự là gì: thôi nhận request mới, Deregister, chờ Gateway kịp cập nhật, rồi
// mới đóng listener?
//
// Đọc:
//   - Kubernetes Up & Running 3e bản Early Release, Ch6 “Service Discovery”,
//     mục Readiness Checks → bản chưa sẵn sàng hoặc sắp tắt bị gỡ khỏi
//     Endpoints để thôi nhận tải.
//
// Câu hỏi:
//  1. [luồng] Tắt êm compute-2 khi Gateway đang gửi 1000 request/s tới nó. Vẽ trình
//     tự từ SIGTERM tới lúc tiến trình thoát sao cho không request nào lỗi.
//     Đáp:
func (r *Registry) Deregister(ctx context.Context, id LeaseID) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Resolve trả danh sách bản còn hạn của một service, sắp theo ID.
//
// TODO(Quân): Resolve
//
// Làm gì: khóa mu; lấy byService[service]; bỏ những lease đã quá expires theo Now()
// (chưa bị Sweep nhưng đã chết); sao chép Endpoint ra slice mới (kể cả Meta — vì
// sao?); sort theo ID. Không có bản nào → slice rỗng, nil error.
//
// Lỗi phải bắt: trả slice trỏ vào dữ liệu bên trong rồi bên gọi sửa Meta → sổ bị
// sửa ngầm và data race; thứ tự map ngẫu nhiên làm test lúc đúng lúc sai.
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch3, §3.2.4, mẫu Client-side
//     discovery (tr.83) → client hỏi sổ rồi tự chọn bản.
//   - Learning Go 2e (Bodner), Ch3 “Composite Types”, mục Slices và Maps → slice
//     và map dùng chung mảng nền khi gán.
//
// Câu hỏi:
//  1. [bug] Viết test chứng minh: sửa Meta của kết quả Resolve không làm đổi sổ.
//     Đáp:
//  2. [phương pháp] Client-side discovery gọi Resolve trước mỗi request hay giữ
//     bản sao và Watch? Mỗi cách tốn gì khi sổ ở máy khác?
//     Đáp:
func (r *Registry) Resolve(ctx context.Context, service string) ([]Endpoint, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Watch trả kênh nhận danh sách bản của service mỗi khi danh sách đổi.
//
// TODO(Quân): Watch
//
// Làm gì: tạo watcher{ch: make(chan []Endpoint, 1)}; gửi NGAY danh sách hiện tại
// (để bên nhận khỏi phải gọi Resolve riêng rồi lo khoảng hở giữa hai lời gọi); ghi
// vào watchers[service]; một goroutine chờ ctx.Done() thì gỡ watcher ra và close(ch).
//
// Luồng: gateway.Watcher.Run → Watch("compute") → nhận bản đầu → syncBackends;
// sau đó mỗi Register, Deregister hoặc lease hết hạn → notifyLocked → kênh này.
//
// Lỗi phải bắt: Resolve rồi mới Watch thì thay đổi xảy ra giữa hai lời gọi bị mất;
// quên close khi ctx hủy → bên nhận treo mãi; close(ch) trong khi notifyLocked đang
// gửi → panic "send on closed channel" (ai được phép close, giữ khóa nào?).
//
// Hiệu năng: mỗi watcher một kênh dung lượng 1, không goroutine riêng cho việc gửi.
//
// Đọc:
//   - Kubernetes Up & Running 3e bản Early Release, Ch6 “Service Discovery”, mục
//     Advanced Details › Endpoints → kubectl get endpoints --watch: gửi bản đầu
//     rồi gửi mỗi khi đổi.
//   - DDIA (Kleppmann), Ch6 “Partitioning”, mục Request Routing → các nút đăng ký
//     với ZooKeeper, bên định tuyến đăng ký nhận thông báo khi bảng đổi.
//   - Learning Go 2e (Bodner), Ch12 “Concurrency in Go”, mục Concurrency
//     Practices and Patterns › Always Clean Up Your Goroutines → goroutine phải
//     có đường thoát.
//
// Câu hỏi:
//  1. [luồng] Vì sao Watch phải gửi bản đầu ngay chứ không chờ lần đổi đầu tiên?
//     Đáp:
//  2. [bug] Kịch bản panic "send on closed channel" giữa notifyLocked và goroutine
//     dọn watcher. Sắp lại khóa thế nào để không xảy ra?
//     Đáp:
//  3. [phương pháp] Watch kiểu "đẩy cả danh sách" (cách ở đây) và kiểu "đẩy từng
//     thay đổi" (thêm X, bớt Y): mỗi kiểu dễ sai ở đâu khi mất một thông báo?
//     Đáp:
func (r *Registry) Watch(ctx context.Context, service string) (<-chan []Endpoint, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Sweep xóa mọi lease đã quá hạn tại thời điểm now, trả số lease đã xóa. ouro-ctl
// gọi nó mỗi giây; test gọi thẳng với đồng hồ giả.
//
// TODO(Quân): Sweep
//
// Làm gì: khóa mu; duyệt leases, lease nào expires <= now thì xóa khỏi hai map và
// ghi nhớ service của nó; cuối cùng notifyLocked MỘT lần cho mỗi service bị đổi
// (không phải một lần cho mỗi lease).
//
// Lỗi phải bắt: duyệt 100 000 lease dưới khóa làm Renew chờ lâu (đo p99 của Renew
// khi Sweep chạy); notify từng lease khi cả node chết làm Gateway rebuild 50 lần.
//
// Hiệu năng: O(số lease) mỗi lần. Muốn O(số lease hết hạn) thì giữ min-heap theo
// expires (container/heap) — đáng không với cỡ BTL?
//
// Đọc:
//   - DDIA (Kleppmann), Ch8, mục Unreliable Networks › Timeouts and Unbounded
//     Delays → hạn ngắn thì xóa nhầm bản đang chậm, hạn dài thì gửi lâu tới bản đã
//     chết.
//   - Database Internals (Petrov), Ch9 “Failure Detection”, mục Heartbeats and
//     Pings → gia hạn lease chính là heartbeat, hết hạn là kết luận nút chết.
//
// Câu hỏi:
//  1. [phương pháp] ttl 10 s, Sweep mỗi 1 s: thời gian tối đa từ lúc bản chết tới
//     lúc bị gỡ là bao nhiêu? Muốn dưới 3 s thì đổi số nào, trả giá gì?
//     Đáp:
//  2. [bug] ouro-ctl bị dừng 15 s (GC dài, máy treo) rồi chạy tiếp: Sweep đầu tiên
//     xóa sạch mọi lease dù các service vẫn sống. Chống bằng cách nào?
//     Đáp:
func (r *Registry) Sweep(now time.Time) int {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return 0
}

// notifyLocked gửi danh sách hiện tại của service tới mọi watcher của nó. Bên gọi
// phải đang giữ r.mu.
//
// TODO(Quân): notifyLocked
//
// Làm gì: dựng danh sách (như Resolve nhưng không khóa lại); với mỗi watcher: rút bản
// cũ chưa ai đọc ra khỏi kênh nếu có (select với default), rồi gửi bản mới (select
// với default). Kênh dung lượng 1 nên người nhận chậm chỉ bỏ lỡ các bản trung gian,
// luôn nhận được bản mới nhất — gọi là gộp (coalescing).
//
// Lỗi phải bắt: gửi chặn (ch <- list) khi người nhận chậm → giữ r.mu mãi, cả sổ đứng;
// gửi cùng một slice cho nhiều watcher → hai bên nhận cùng sửa một mảng.
//
// Đọc:
//   - Learning Go 2e (Bodner), Ch12 “Concurrency in Go”, mục select → gửi không
//     chặn bằng select có default.
//   - Learning Go 2e (Bodner), Ch12, mục Concurrency Practices and Patterns › Know
//     When to Use Buffered and Unbuffered Channels → kênh có đệm và khi nào nó
//     che lỗi thiết kế.
//
// Câu hỏi:
//  1. [luồng] Watcher đang bận 2 s; trong lúc đó có 5 lần đổi. Nó nhận được mấy bản
//     và bản nào?
//     Đáp:
//  2. [phương pháp] Vì sao bỏ bản trung gian là chấp nhận được với danh sách địa chỉ
//     nhưng sẽ SAI với một luồng sự kiện như billing?
//     Đáp:
func (r *Registry) notifyLocked(service string) {
	_ = todo.ErrNotImplemented // TODO(Quân)
}

// AddrsOf lấy riêng Addr của từng Endpoint. Viết sẵn.
func AddrsOf(eps []Endpoint) []string {
	out := make([]string, len(eps))
	for i, e := range eps {
		out[i] = e.Addr
	}
	return out
}

// WatchAddrs như Watch nhưng chỉ đẩy địa chỉ "host:port" — đúng thứ
// gateway.Watcher cần, để Gateway khỏi phải import gói này. Viết sẵn (chỉ là ống
// nối); hoạt động khi Watch đã viết.
func (r *Registry) WatchAddrs(ctx context.Context, service string) (<-chan []string, error) {
	in, err := r.Watch(ctx, service)
	if err != nil {
		return nil, err
	}
	out := make(chan []string, 1)
	go func() {
		defer close(out)
		for eps := range in {
			addrs := AddrsOf(eps)
			select {
			case <-out: // bỏ bản cũ chưa ai đọc, giữ bản mới nhất
			default:
			}
			out <- addrs
		}
	}()
	return out, nil
}
