package registry

// Test cho sổ đăng ký dịch vụ: lease, hết hạn, Watch gộp bản cập nhật, Keeper.
// Phần kiểm tra là thước đo, viết đầy đủ; hàm còn trống thì test báo "CHƯA LÀM".
//
// Đọc:
//   - Software Engineering at Google, Ch13 “Test Doubles”, mục Faking → đồng hồ giả
//     cho lease, API giả cho Keeper.
//   - Learning Go 2e (Bodner), Ch15 “Writing Tests”, mục Finding Concurrency
//     Problems with the Data Race Detector → chạy go test -race cho test song song.

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/gateway"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/perf"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// Gateway lấy địa chỉ từ sổ qua WatchAddrs: kiểm lúc biên dịch.
var _ gateway.Source = (*Registry)(nil)

const (
	fRegister   = "ctl/registry:Registry.Register"
	fRenew      = "ctl/registry:Registry.Renew"
	fDeregister = "ctl/registry:Registry.Deregister"
	fResolve    = "ctl/registry:Registry.Resolve"
	fWatch      = "ctl/registry:Registry.Watch"
	fSweep      = "ctl/registry:Registry.Sweep"
	fNotify     = "ctl/registry:Registry.notifyLocked"
	fKeeper     = "ctl/registry:Keeper.Run"
)

// watchFuncs: mọi test có Watch cần cả đường gửi thông báo.
var watchFuncs = []string{fRegister, fDeregister, fResolve, fWatch, fNotify}

// clock là đồng hồ giả cho test.
type clock struct {
	mu sync.Mutex
	t  time.Time
}

func (c *clock) now() time.Time { c.mu.Lock(); defer c.mu.Unlock(); return c.t }
func (c *clock) add(d time.Duration) time.Time {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.t = c.t.Add(d)
	return c.t
}

func newTest() (*Registry, *clock) {
	c := &clock{t: time.Unix(1000, 0)}
	r := New()
	r.Now = c.now
	return r, c
}

func ep(id, addr string) Endpoint { return Endpoint{Service: "compute", ID: id, Addr: addr} }

func mustReg(t *testing.T, r *Registry, e Endpoint, ttl time.Duration) LeaseID {
	t.Helper()
	id, err := r.Register(context.Background(), e, ttl)
	if err != nil {
		t.Fatalf("Register(%+v): %v", e, err)
	}
	return id
}

func ids(eps []Endpoint) []string {
	out := make([]string, len(eps))
	for i, e := range eps {
		out[i] = e.ID
	}
	return out
}

func resolveIDs(t *testing.T, r *Registry, svc string) []string {
	t.Helper()
	got, err := r.Resolve(context.Background(), svc)
	if err != nil {
		t.Fatalf("Resolve(%s): %v", svc, err)
	}
	return ids(got)
}

func eq(a, b []string) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

// ───────────────────────── Register, Resolve ─────────────────────────

func TestRegisterResolve(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve)
	r, _ := newTest()
	mustReg(t, r, ep("c2", "10.0.0.2:8080"), 10*time.Second)
	mustReg(t, r, ep("c1", "10.0.0.1:8080"), 10*time.Second)
	mustReg(t, r, Endpoint{Service: "iam", ID: "i1", Addr: "10.0.0.5:9000"}, 10*time.Second)
	if got := resolveIDs(t, r, "compute"); !eq(got, []string{"c1", "c2"}) {
		t.Fatalf("Resolve(compute) = %v; muốn [c1 c2] sắp theo ID", got)
	}
	if got := resolveIDs(t, r, "iam"); !eq(got, []string{"i1"}) {
		t.Fatalf("Resolve(iam) = %v", got)
	}
	got, err := r.Resolve(context.Background(), "khong-co")
	if err != nil || len(got) != 0 {
		t.Fatalf("service chưa ai đăng ký: muốn rỗng và nil, được %v, %v", got, err)
	}
}

func TestRegisterInvalid(t *testing.T) {
	todotest.Requires(t, fRegister)
	r, _ := newTest()
	ctx := context.Background()
	bad := []struct {
		e   Endpoint
		ttl time.Duration
	}{
		{Endpoint{}, time.Second},
		{Endpoint{Service: "compute", ID: "x"}, time.Second},
		{Endpoint{Service: "compute", Addr: "a:1"}, time.Second},
		{Endpoint{ID: "x", Addr: "a:1"}, time.Second},
		{Endpoint{Service: "compute", ID: "x", Addr: "khong-co-cong"}, time.Second},
		{ep("x", "a:1"), 0},
		{ep("x", "a:1"), -time.Second},
	}
	for _, c := range bad {
		if _, err := r.Register(ctx, c.e, c.ttl); !errors.Is(err, ErrInvalid) {
			t.Fatalf("Register(%+v, %v): muốn ErrInvalid, được %v", c.e, c.ttl, err)
		}
	}
}

// Cùng ID đăng ký lại (bản khởi động lại trước khi lease cũ hết hạn): dòng cũ biến
// mất, lease cũ không còn gia hạn được.
func TestSameIDReplacesOld(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve, fRenew)
	r, _ := newTest()
	old := mustReg(t, r, ep("c1", "10.0.0.1:8080"), 10*time.Second)
	nw := mustReg(t, r, ep("c1", "10.0.0.9:8080"), 10*time.Second)
	if old == nw {
		t.Fatal("đăng ký lại phải ra LeaseID mới")
	}
	got, _ := r.Resolve(context.Background(), "compute")
	if len(got) != 1 || got[0].Addr != "10.0.0.9:8080" {
		t.Fatalf("cùng ID phải thay dòng cũ, được %v", got)
	}
	if err := r.Renew(context.Background(), old); !errors.Is(err, ErrLeaseNotFound) {
		t.Fatalf("lease cũ đã bị thay, Renew phải ErrLeaseNotFound, được %v", err)
	}
}

// LeaseID không bao giờ dùng lại, kể cả sau khi lease bị xóa.
func TestLeaseIDsNotReused(t *testing.T) {
	todotest.Requires(t, fRegister, fDeregister)
	r, _ := newTest()
	seen := map[LeaseID]bool{}
	for i := 0; i < 50; i++ {
		id := mustReg(t, r, ep(fmt.Sprint(i%3), "10.0.0.1:1"), time.Minute)
		if seen[id] {
			t.Fatalf("LeaseID %d bị dùng lại", id)
		}
		seen[id] = true
		if i%2 == 0 {
			_ = r.Deregister(context.Background(), id)
		}
	}
}

func TestResolveCopiesMeta(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve)
	r, _ := newTest()
	e := ep("c1", "10.0.0.1:8080")
	e.Meta = map[string]string{"zone": "a"}
	mustReg(t, r, e, time.Minute)
	e.Meta["zone"] = "z" // bên gọi sửa map của mình sau khi đăng ký
	got, _ := r.Resolve(context.Background(), "compute")
	if got[0].Meta["zone"] != "a" {
		t.Fatal("Register phải sao chép Meta: bên gọi sửa map sau đó làm đổi sổ")
	}
	got[0].Meta["zone"] = "b"
	again, _ := r.Resolve(context.Background(), "compute")
	if again[0].Meta["zone"] != "a" {
		t.Fatal("sửa kết quả Resolve làm đổi sổ: phải sao chép Meta")
	}
}

// ───────────────────────── Renew, Sweep, Deregister ─────────────────────────

func TestLeaseExpires(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve, fRenew, fSweep)
	r, c := newTest()
	ctx := context.Background()
	id := mustReg(t, r, ep("c1", "10.0.0.1:8080"), 10*time.Second)
	c.add(9 * time.Second)
	if err := r.Renew(ctx, id); err != nil {
		t.Fatalf("Renew lúc còn hạn: %v", err)
	}
	now := c.add(9 * time.Second) // còn hạn nhờ Renew (hết lúc +19 s)
	if n := r.Sweep(now); n != 0 {
		t.Fatalf("Sweep xóa %d lease còn hạn", n)
	}
	now = c.add(1 * time.Second) // đúng mốc hết hạn: expires <= now là hết
	if n := r.Sweep(now); n != 1 {
		t.Fatalf("lease tới đúng hạn phải bị xóa: Sweep=%d", n)
	}
	if got := resolveIDs(t, r, "compute"); len(got) != 0 {
		t.Fatalf("sau Sweep Resolve phải rỗng, được %v", got)
	}
	if err := r.Renew(ctx, id); !errors.Is(err, ErrLeaseNotFound) {
		t.Fatalf("Renew sau khi hết hạn phải ErrLeaseNotFound, được %v", err)
	}
}

// Lease đã quá hạn mà Sweep chưa chạy: Resolve không trả nó, Renew không hồi sinh.
func TestExpiredBeforeSweep(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve, fRenew)
	r, c := newTest()
	a := mustReg(t, r, ep("a", "10.0.0.1:1"), 5*time.Second)
	mustReg(t, r, ep("b", "10.0.0.2:1"), time.Minute)
	c.add(6 * time.Second)
	if got := resolveIDs(t, r, "compute"); !eq(got, []string{"b"}) {
		t.Fatalf("lease a đã quá hạn (chưa Sweep): Resolve phải bỏ nó, được %v", got)
	}
	if err := r.Renew(context.Background(), a); !errors.Is(err, ErrLeaseNotFound) {
		t.Fatalf("Renew lease đã quá hạn phải ErrLeaseNotFound (không hồi sinh), được %v", err)
	}
	c.add(-6*time.Second + time.Second) // kể cả khi đồng hồ giả quay lại lúc còn hạn
	if got := resolveIDs(t, r, "compute"); !eq(got, []string{"b"}) {
		t.Fatalf("Renew thất bại phải xóa hẳn lease a, Resolve được %v", got)
	}
}

// Renew dời hạn tính từ bây giờ thêm đúng ttl đã đăng ký (không cộng dồn).
func TestRenewFromNow(t *testing.T) {
	todotest.Requires(t, fRegister, fRenew, fSweep)
	r, c := newTest()
	id := mustReg(t, r, ep("a", "10.0.0.1:1"), 10*time.Second)
	for i := 0; i < 5; i++ { // gia hạn liên tục ở cùng một thời điểm
		if err := r.Renew(context.Background(), id); err != nil {
			t.Fatal(err)
		}
	}
	if n := r.Sweep(c.add(10 * time.Second)); n != 1 {
		t.Fatalf("5 lần Renew cùng lúc không được cộng dồn hạn: tới +10 s phải hết, Sweep=%d", n)
	}
}

func TestSweepMany(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve, fSweep)
	r, c := newTest()
	for i := 0; i < 10; i++ {
		ttl := 5 * time.Second
		if i%2 == 1 {
			ttl = time.Minute
		}
		mustReg(t, r, ep(fmt.Sprintf("c%02d", i), "10.0.0.1:1"), ttl)
		mustReg(t, r, Endpoint{Service: "iam", ID: fmt.Sprintf("i%02d", i), Addr: "10.0.0.2:1"}, ttl)
	}
	if n := r.Sweep(c.add(6 * time.Second)); n != 10 {
		t.Fatalf("Sweep phải xóa 10 lease ngắn hạn, được %d", n)
	}
	if got := resolveIDs(t, r, "compute"); len(got) != 5 {
		t.Fatalf("compute còn %v, muốn 5 bản dài hạn", got)
	}
	if n := r.Sweep(c.now()); n != 0 {
		t.Fatalf("Sweep lần hai cùng thời điểm phải xóa 0, được %d", n)
	}
}

func TestDeregister(t *testing.T) {
	todotest.Requires(t, fRegister, fResolve, fDeregister, fRenew)
	r, _ := newTest()
	ctx := context.Background()
	a := mustReg(t, r, ep("a", "10.0.0.1:1"), time.Minute)
	mustReg(t, r, ep("b", "10.0.0.2:1"), time.Minute)
	if err := r.Deregister(ctx, a); err != nil {
		t.Fatal(err)
	}
	if got := resolveIDs(t, r, "compute"); !eq(got, []string{"b"}) {
		t.Fatalf("sau Deregister a còn %v", got)
	}
	if err := r.Deregister(ctx, a); !errors.Is(err, ErrLeaseNotFound) {
		t.Fatalf("Deregister lần hai phải ErrLeaseNotFound, được %v", err)
	}
	if err := r.Renew(ctx, a); !errors.Is(err, ErrLeaseNotFound) {
		t.Fatalf("Renew sau Deregister phải ErrLeaseNotFound, được %v", err)
	}
	if err := r.Deregister(ctx, 999999); !errors.Is(err, ErrLeaseNotFound) {
		t.Fatalf("LeaseID lạ phải ErrLeaseNotFound, được %v", err)
	}
}

// ───────────────────────── Watch, notifyLocked ─────────────────────────

// recvT đọc một bản từ kênh Watch, quá 1 s thì báo lỗi thay vì treo.
func recvT(t *testing.T, ch <-chan []Endpoint) []Endpoint {
	t.Helper()
	select {
	case v, ok := <-ch:
		if !ok {
			t.Fatal("kênh Watch bị đóng khi ctx chưa hủy")
		}
		return v
	case <-time.After(time.Second):
		t.Fatal("Watch không gửi gì trong 1 s")
		return nil
	}
}

// quiet kiểm không có bản cập nhật nào đang chờ trong kênh.
func quiet(t *testing.T, ch <-chan []Endpoint, why string) {
	t.Helper()
	select {
	case v := <-ch:
		t.Fatalf("%s: không được gửi bản cập nhật, nhận %v", why, ids(v))
	case <-time.After(30 * time.Millisecond):
	}
}

func TestWatchInitialAndChanges(t *testing.T) {
	todotest.Requires(t, watchFuncs...)
	r, _ := newTest()
	mustReg(t, r, ep("c0", "10.0.0.1:1"), time.Minute)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	ch, err := r.Watch(ctx, "compute")
	if err != nil {
		t.Fatal(err)
	}
	if first := recvT(t, ch); !eq(ids(first), []string{"c0"}) {
		t.Fatalf("bản đầu phải là danh sách hiện tại [c0], được %v", ids(first))
	}
	id := mustReg(t, r, ep("c1", "10.0.0.2:1"), time.Minute)
	if v := recvT(t, ch); !eq(ids(v), []string{"c0", "c1"}) {
		t.Fatalf("sau Register muốn [c0 c1], được %v", ids(v))
	}
	mustReg(t, r, Endpoint{Service: "iam", ID: "i1", Addr: "10.0.0.3:1"}, time.Minute)
	quiet(t, ch, "service khác (iam) đổi")
	_ = r.Deregister(context.Background(), id)
	if v := recvT(t, ch); !eq(ids(v), []string{"c0"}) {
		t.Fatalf("sau Deregister muốn [c0], được %v", ids(v))
	}
	cancel()
	deadline := time.After(time.Second)
	for {
		select {
		case _, ok := <-ch:
			if !ok {
				return
			}
		case <-deadline:
			t.Fatal("ctx hủy mà kênh Watch không đóng")
		}
	}
}

// Renew không đổi danh sách nên không gửi gì; lease hết hạn (Sweep) thì gửi.
func TestWatchRenewQuietSweepNotifies(t *testing.T) {
	todotest.Requires(t, append(watchFuncs, fRenew, fSweep)...)
	r, c := newTest()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	id := mustReg(t, r, ep("a", "10.0.0.1:1"), 10*time.Second)
	mustReg(t, r, ep("b", "10.0.0.2:1"), 5*time.Second)
	ch, _ := r.Watch(ctx, "compute")
	recvT(t, ch)
	for i := 0; i < 10; i++ {
		if err := r.Renew(ctx, id); err != nil {
			t.Fatal(err)
		}
	}
	quiet(t, ch, "Renew")
	r.Sweep(c.add(6 * time.Second))
	if v := recvT(t, ch); !eq(ids(v), []string{"a"}) {
		t.Fatalf("sau Sweep muốn [a], được %v", ids(v))
	}
}

// Người nhận chậm chỉ bỏ lỡ bản trung gian, luôn nhận được bản mới nhất, và không
// làm sổ đứng.
func TestWatchCoalesces(t *testing.T) {
	todotest.Requires(t, watchFuncs...)
	r, _ := newTest()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	ch, _ := r.Watch(ctx, "compute")
	recvT(t, ch)
	done := make(chan struct{})
	go func() {
		defer close(done)
		for i := 0; i < 100; i++ { // người nhận "bận", không đọc
			if _, err := r.Register(ctx, ep(fmt.Sprintf("c%03d", i), "10.0.0.1:1"), time.Minute); err != nil {
				t.Error(err)
				return
			}
		}
	}()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("người nhận không đọc làm Register bị chặn (gửi kênh không dùng select default?)")
	}
	if v := recvT(t, ch); len(v) != 100 {
		t.Fatalf("người nhận chậm phải nhận bản MỚI NHẤT (100 bản), được %d", len(v))
	}
	quiet(t, ch, "đã đọc bản mới nhất")
}

// Hai watcher nhận hai slice riêng: một bên sửa không ảnh hưởng bên kia hay sổ.
func TestWatchSlicesNotShared(t *testing.T) {
	todotest.Requires(t, watchFuncs...)
	r, _ := newTest()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	c1, _ := r.Watch(ctx, "compute")
	c2, _ := r.Watch(ctx, "compute")
	recvT(t, c1)
	recvT(t, c2)
	mustReg(t, r, ep("a", "10.0.0.1:1"), time.Minute)
	v1, v2 := recvT(t, c1), recvT(t, c2)
	v1[0].Addr = "hong:0"
	if v2[0].Addr != "10.0.0.1:1" {
		t.Fatal("hai watcher dùng chung một mảng: sửa bên này làm đổi bên kia")
	}
	got, _ := r.Resolve(ctx, "compute")
	if got[0].Addr != "10.0.0.1:1" {
		t.Fatal("sửa bản nhận từ Watch làm đổi sổ")
	}
}

// Nhiều goroutine cùng đăng ký, gia hạn, gỡ, theo dõi rồi hủy theo dõi (chạy
// -race): không panic "send on closed channel", không deadlock.
func TestWatchConcurrentChurn(t *testing.T) {
	todotest.Requires(t, append(watchFuncs, fRenew, fSweep)...)
	r, c := newTest()
	var wg sync.WaitGroup
	stop := make(chan struct{})
	for g := 0; g < 4; g++ {
		wg.Add(1)
		go func(g int) {
			defer wg.Done()
			for i := 0; ; i++ {
				select {
				case <-stop:
					return
				default:
				}
				id, err := r.Register(context.Background(), ep(fmt.Sprintf("g%d-%d", g, i%5), "10.0.0.1:1"), time.Second)
				if err != nil {
					t.Error(err)
					return
				}
				_ = r.Renew(context.Background(), id)
				if i%3 == 0 {
					_ = r.Deregister(context.Background(), id)
				}
				if i%50 == 0 {
					r.Sweep(c.add(100 * time.Millisecond))
				}
			}
		}(g)
	}
	for g := 0; g < 4; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; i < 200; i++ {
				ctx, cancel := context.WithCancel(context.Background())
				ch, err := r.Watch(ctx, "compute")
				if err != nil {
					t.Error(err)
					cancel()
					return
				}
				<-ch
				cancel()
				for range ch { // phải đóng sau khi hủy
				}
			}
		}()
	}
	done := make(chan struct{})
	go func() {
		time.Sleep(300 * time.Millisecond)
		close(stop)
		wg.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(10 * time.Second):
		t.Fatal("sổ bị kẹt (deadlock?) sau 10 s")
	}
}

// WatchAddrs (viết sẵn) chạy trên Watch: đẩy đúng địa chỉ cho gateway.Watcher.
func TestWatchAddrs(t *testing.T) {
	todotest.Requires(t, watchFuncs...)
	r, _ := newTest()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	mustReg(t, r, ep("b", "10.0.0.2:1"), time.Minute)
	mustReg(t, r, ep("a", "10.0.0.1:1"), time.Minute)
	ch, err := r.WatchAddrs(ctx, "compute")
	if err != nil {
		t.Fatal(err)
	}
	select {
	case v := <-ch:
		if !eq(v, []string{"10.0.0.1:1", "10.0.0.2:1"}) {
			t.Fatalf("WatchAddrs = %v", v)
		}
	case <-time.After(time.Second):
		t.Fatal("WatchAddrs không gửi gì")
	}
}

// ───────────────────────── Keeper.Run ─────────────────────────

// fakeAPI ghi lại các lời gọi của Keeper và cho test cài lỗi.
type fakeAPI struct {
	mu          sync.Mutex
	registers   int
	renews      int
	deregs      int
	deregCtxErr error
	failReg     int  // số lần Register đầu tiên trả lỗi mạng
	loseLease   bool // Renew kế tiếp trả ErrLeaseNotFound
	next        LeaseID
	cur         LeaseID
	renewIDs    []LeaseID
}

var errNet = errors.New("lỗi mạng giả")

func (f *fakeAPI) Register(ctx context.Context, e Endpoint, ttl time.Duration) (LeaseID, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.registers++
	if f.failReg > 0 {
		f.failReg--
		return 0, errNet
	}
	f.next++
	f.cur = f.next
	return f.cur, nil
}

func (f *fakeAPI) Renew(ctx context.Context, id LeaseID) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.renews++
	f.renewIDs = append(f.renewIDs, id)
	if f.loseLease {
		f.loseLease = false
		return ErrLeaseNotFound
	}
	if id != f.cur {
		return ErrLeaseNotFound
	}
	return nil
}

func (f *fakeAPI) Deregister(ctx context.Context, id LeaseID) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.deregs++
	f.deregCtxErr = ctx.Err()
	return nil
}

func (f *fakeAPI) Resolve(context.Context, string) ([]Endpoint, error)      { return nil, nil }
func (f *fakeAPI) Watch(context.Context, string) (<-chan []Endpoint, error) { return nil, nil }

func (f *fakeAPI) snap() fakeAPI {
	f.mu.Lock()
	defer f.mu.Unlock()
	return fakeAPI{registers: f.registers, renews: f.renews, deregs: f.deregs,
		deregCtxErr: f.deregCtxErr, cur: f.cur, renewIDs: append([]LeaseID(nil), f.renewIDs...)}
}

func runKeeper(t *testing.T, f *fakeAPI, ttl time.Duration) (cancel func() error) {
	t.Helper()
	k := &Keeper{Reg: f, Ep: ep("c1", "10.0.0.1:8080"), TTL: ttl, Logf: t.Logf}
	ctx, c := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- k.Run(ctx) }()
	return func() error {
		c()
		select {
		case err := <-done:
			return err
		case <-time.After(3 * time.Second):
			t.Fatal("Keeper.Run không thoát sau khi ctx hủy")
			return nil
		}
	}
}

// Đăng ký, gia hạn khoảng TTL/3 một lần, tắt thì gỡ bằng ctx còn sống.
func TestKeeperLifecycle(t *testing.T) {
	todotest.Requires(t, fKeeper)
	f := &fakeAPI{}
	stop := runKeeper(t, f, 90*time.Millisecond)
	time.Sleep(330 * time.Millisecond) // khoảng 11 nhịp TTL/3
	err := stop()
	s := f.snap()
	if err != nil {
		t.Fatalf("Run phải trả nil khi tắt êm, được %v", err)
	}
	if s.registers != 1 {
		t.Fatalf("Register %d lần, muốn 1", s.registers)
	}
	if s.renews < 5 || s.renews > 16 {
		t.Fatalf("330 ms với TTL 90 ms (nhịp ~30 ms): Renew %d lần, muốn khoảng 11", s.renews)
	}
	if s.deregs != 1 {
		t.Fatalf("tắt êm phải Deregister đúng 1 lần, được %d", s.deregs)
	}
	if s.deregCtxErr != nil {
		t.Fatalf("Deregister phải dùng ctx MỚI (ctx cũ đã hủy): ctx.Err() = %v", s.deregCtxErr)
	}
}

// Register lỗi mạng thì thử lại; mất lease thì đăng ký lại và gia hạn lease mới.
func TestKeeperRetriesAndReRegisters(t *testing.T) {
	todotest.Requires(t, fKeeper)
	f := &fakeAPI{failReg: 2}
	stop := runKeeper(t, f, 90*time.Millisecond)
	deadline := time.Now().Add(2 * time.Second)
	for f.snap().cur == 0 {
		if time.Now().After(deadline) {
			t.Fatalf("Register lỗi 2 lần đầu mà sau 2 s vẫn chưa thử lại thành công (%d lần gọi)", f.snap().registers)
		}
		time.Sleep(5 * time.Millisecond)
	}
	f.mu.Lock()
	f.loseLease = true
	f.mu.Unlock()
	for f.snap().cur < 2 {
		if time.Now().After(deadline) {
			t.Fatal("Renew trả ErrLeaseNotFound mà Keeper không Register lại")
		}
		time.Sleep(5 * time.Millisecond)
	}
	time.Sleep(100 * time.Millisecond)
	_ = stop()
	s := f.snap()
	if last := s.renewIDs[len(s.renewIDs)-1]; last != 2 {
		t.Fatalf("sau khi đăng ký lại phải gia hạn lease mới (2), đang gia hạn %d", last)
	}
}

// ───────────────────────── Hiệu năng ─────────────────────────

// TestRegistryPerfRenew: 1000 bản cùng gia hạn trong khi Sweep chạy đều đặn.
// Renew là lời gọi nhiều nhất vào sổ (comment Renew).
func TestRegistryPerfRenew(t *testing.T) {
	perf.Skip(t)
	todotest.Requires(t, fRegister, fRenew, fSweep)
	r := New()
	idsList := make([]LeaseID, 1000)
	for i := range idsList {
		idsList[i] = mustReg(t, r, ep(fmt.Sprint(i), "10.0.0.1:1"), time.Hour)
	}
	stop := make(chan struct{})
	go func() {
		for {
			select {
			case <-stop:
				return
			default:
				r.Sweep(time.Now())
				time.Sleep(time.Millisecond)
			}
		}
	}()
	defer close(stop)
	res := perf.Measure(200000, 8, func(i int) error { return r.Renew(context.Background(), idsList[i%1000]) })
	perf.Check(t, "registry_renew", res, 2*time.Millisecond, 200000)
}

func BenchmarkRenew(b *testing.B) {
	todotest.Requires(b, fRegister, fRenew)
	r := New()
	id, _ := r.Register(context.Background(), ep("a", "10.0.0.1:1"), time.Hour)
	b.ReportAllocs()
	b.RunParallel(func(pb *testing.PB) {
		for pb.Next() {
			_ = r.Renew(context.Background(), id)
		}
	})
}
