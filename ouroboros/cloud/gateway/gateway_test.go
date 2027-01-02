package gateway

// Test cho Gateway: token bucket, hai bộ chia tải, health check, Router, Auth.
// Mỗi test gọi todotest.Requires với đúng các hàm nó đo: hàm còn trống thì test báo
// "CHƯA LÀM", viết xong thì test chấm thật. Phần kiểm tra ở đây là thước đo, viết
// đầy đủ; không phải phần Quân tự viết.
//
// Đọc:
//   - Learning Go 2e (Bodner), Ch15 “Writing Tests”, mục httptest → dựng máy chủ
//     HTTP thật trên cổng tạm để test proxy và health check.
//   - Software Engineering at Google, Ch12 “Unit Testing” và Ch13 “Test Doubles”
//     (mục Faking) → AuthClient giả, đồng hồ giả thay cho time.Now.

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// ───────────────────────── Limiter.Allow ─────────────────────────

// fakeClock là đồng hồ giả cho Limiter.Now.
type fakeClock struct {
	mu sync.Mutex
	t  time.Time
}

func (c *fakeClock) Now() time.Time      { c.mu.Lock(); defer c.mu.Unlock(); return c.t }
func (c *fakeClock) Set(d time.Duration) { c.mu.Lock(); c.t = time.Unix(1000, 0).Add(d); c.mu.Unlock() }
func newClockLimiter(rate, burst float64) (*Limiter, *fakeClock) {
	c := &fakeClock{}
	c.Set(0)
	l := NewLimiter(rate, burst)
	l.Now = c.Now
	return l, c
}

func countAllowed(l *Limiter, key string, n int) int {
	got := 0
	for i := 0; i < n; i++ {
		if l.Allow(key) {
			got++
		}
	}
	return got
}

// Thùng mới tạo là thùng đầy: Δt = 0 thì qua đúng Burst cái.
func TestTokenBucketBurst(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Limiter.Allow")
	l, _ := newClockLimiter(10, 20)
	if got := countAllowed(l, "p1", 50); got != 20 {
		t.Fatalf("thùng đầy 20, Δt=0: phải qua đúng 20, được %d", got)
	}
}

// Nạp theo thời gian: Rate 10/s, sau 0,5 s thêm đúng 5 token; ngồi im lâu không
// vượt Burst.
func TestTokenBucketRefill(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Limiter.Allow")
	l, c := newClockLimiter(10, 20)
	countAllowed(l, "p1", 20)
	c.Set(500 * time.Millisecond)
	if got := countAllowed(l, "p1", 50); got != 5 {
		t.Fatalf("sau 0,5 s với Rate 10: phải qua 5, được %d", got)
	}
	c.Set(time.Hour)
	if got := countAllowed(l, "p1", 50); got != 20 {
		t.Fatalf("im 1 giờ: thùng chỉ đầy tới Burst 20, được %d", got)
	}
	// Ca biên 0,999 token: chưa đủ 1 thì chưa qua.
	c.Set(time.Hour + 99*time.Millisecond)
	if l.Allow("p1") {
		t.Fatal("mới nạp 0,99 token mà đã cho qua")
	}
	c.Set(time.Hour + 100*time.Millisecond)
	if !l.Allow("p1") {
		t.Fatal("đủ đúng 1 token mà không cho qua")
	}
}

// Mỗi project một thùng riêng.
func TestTokenBucketPerKey(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Limiter.Allow")
	l, _ := newClockLimiter(1, 3)
	countAllowed(l, "p1", 10)
	if got := countAllowed(l, "p2", 10); got != 3 {
		t.Fatalf("p1 cạn không được ảnh hưởng p2: p2 qua %d, muốn 3", got)
	}
}

// Đồng hồ lùi (NTP chỉnh giờ) không được sinh token, không được panic.
func TestTokenBucketClockBackwards(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Limiter.Allow")
	l, c := newClockLimiter(10, 5)
	c.Set(10 * time.Second)
	countAllowed(l, "p1", 5)
	c.Set(5 * time.Second)
	if l.Allow("p1") {
		t.Fatal("đồng hồ lùi 5 s mà lại có token")
	}
	c.Set(20 * time.Second)
	if got := countAllowed(l, "p1", 50); got < 1 || got > 5 {
		t.Fatalf("đồng hồ chạy tiếp: phải qua từ 1 tới Burst 5, được %d", got)
	}
}

// Middleware (viết sẵn) dùng Allow: hết token → 429 kèm Retry-After.
func TestLimiterMiddleware429(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Limiter.Allow")
	l, _ := newClockLimiter(1, 2)
	h := l.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	codes := []int{}
	for i := 0; i < 3; i++ {
		req := httptest.NewRequest("GET", "/v1/instances", nil)
		req = req.WithContext(contracts.WithPrincipal(req.Context(), contracts.Principal{ProjectID: "prj"}))
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		codes = append(codes, rec.Code)
		if rec.Code == http.StatusTooManyRequests && rec.Header().Get("Retry-After") == "" {
			t.Fatal("429 phải có Retry-After")
		}
	}
	if codes[0] != 200 || codes[1] != 200 || codes[2] != 429 {
		t.Fatalf("Burst 2: muốn 200 200 429, được %v", codes)
	}
}

func BenchmarkAllowParallel(b *testing.B) {
	todotest.Requires(b, "cloud/gateway:Limiter.Allow")
	for _, keys := range []int{1, 100, 10000} {
		b.Run(fmt.Sprintf("keys=%d", keys), func(b *testing.B) {
			l := NewLimiter(1e9, 1e9)
			names := make([]string, keys)
			for i := range names {
				names[i] = fmt.Sprintf("prj-%d", i)
			}
			var n atomic.Uint64
			b.ReportAllocs()
			b.RunParallel(func(pb *testing.PB) {
				for pb.Next() {
					l.Allow(names[n.Add(1)%uint64(keys)])
				}
			})
		})
	}
}

// ───────────────────────── Balancer ─────────────────────────

func backends(n int, healthy ...int) []*Backend {
	bs := make([]*Backend, n)
	for i := range bs {
		bs[i] = &Backend{URL: &url.URL{Scheme: "http", Host: fmt.Sprintf("b%d:80", i)}}
	}
	for _, i := range healthy {
		bs[i].Healthy.Store(true)
	}
	return bs
}

func indexOf(bs []*Backend, b *Backend) int {
	for i := range bs {
		if bs[i] == b {
			return i
		}
	}
	return -1
}

// pickWithin gọi Pick trong goroutine, tránh test treo nếu Pick lặp vô hạn.
func pickWithin(t *testing.T, bal Balancer, bs []*Backend) (*Backend, error) {
	t.Helper()
	type res struct {
		b   *Backend
		err error
	}
	ch := make(chan res, 1)
	go func() {
		defer func() {
			if p := recover(); p != nil {
				ch <- res{nil, fmt.Errorf("panic: %v", p)}
			}
		}()
		b, err := bal.Pick(bs)
		ch <- res{b, err}
	}()
	select {
	case r := <-ch:
		return r.b, r.err
	case <-time.After(2 * time.Second):
		t.Fatal("Pick không trả về sau 2 s (lặp vô hạn khi mọi bản đều chết?)")
		return nil, nil
	}
}

// Ca chung cho mọi balancer: rỗng, tất cả chết, bỏ bản chết, tăng InFlight.
func balancerBasics(t *testing.T, bal Balancer) {
	if _, err := pickWithin(t, bal, nil); !errors.Is(err, ErrNoBackend) {
		t.Fatalf("danh sách rỗng: muốn ErrNoBackend, được %v", err)
	}
	if _, err := pickWithin(t, bal, backends(3)); !errors.Is(err, ErrNoBackend) {
		t.Fatalf("mọi bản đều chết: muốn ErrNoBackend, được %v", err)
	}
	bs := backends(3, 0, 2)
	for i := 0; i < 30; i++ {
		b, err := pickWithin(t, bal, bs)
		if err != nil {
			t.Fatalf("lần %d: %v", i, err)
		}
		if b == bs[1] {
			t.Fatalf("lần %d: chọn trúng bản chết", i)
		}
		if b.InFlight.Load() != 1 {
			t.Fatalf("Pick phải tăng InFlight của bản được chọn lên 1, đang %d", b.InFlight.Load())
		}
		bal.Done(b, nil)
	}
}

func TestRoundRobinBasics(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:RoundRobin.Pick")
	balancerBasics(t, &RoundRobin{})
}

// Chia đều: 3 bản khỏe, 300 lần → mỗi bản đúng 100. Một bản chết thì hai bản còn
// lại mỗi bản ít nhất 1/4 (câu hỏi 1 trong comment giải thích vì sao có thể lệch).
func TestRoundRobinSpread(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:RoundRobin.Pick")
	rr := &RoundRobin{}
	bs := backends(3, 0, 1, 2)
	cnt := make([]int, 3)
	for i := 0; i < 300; i++ {
		b, err := rr.Pick(bs)
		if err != nil {
			t.Fatal(err)
		}
		cnt[indexOf(bs, b)]++
		rr.Done(b, nil)
	}
	if cnt[0] != 100 || cnt[1] != 100 || cnt[2] != 100 {
		t.Fatalf("3 bản khỏe, 300 lần: muốn 100/100/100, được %v", cnt)
	}
	bs[1].Healthy.Store(false)
	cnt = make([]int, 3)
	for i := 0; i < 300; i++ {
		b, _ := rr.Pick(bs)
		cnt[indexOf(bs, b)]++
		rr.Done(b, nil)
	}
	if cnt[0] < 75 || cnt[2] < 75 {
		t.Fatalf("bản 1 chết: hai bản còn lại phải cùng nhận tải, được %v", cnt)
	}
}

// Nhiều goroutine cùng Pick (chạy với -race): không lỗi, InFlight cộng trừ khớp.
func TestRoundRobinConcurrent(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:RoundRobin.Pick")
	rr := &RoundRobin{}
	bs := backends(4, 0, 1, 2, 3)
	var wg sync.WaitGroup
	for g := 0; g < 8; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; i < 1000; i++ {
				b, err := rr.Pick(bs)
				if err != nil {
					t.Error(err)
					return
				}
				rr.Done(b, nil)
			}
		}()
	}
	wg.Wait()
	for i, b := range bs {
		if b.InFlight.Load() != 0 {
			t.Fatalf("bản %d: InFlight còn %d sau khi mọi request xong", i, b.InFlight.Load())
		}
	}
}

func TestLeastConnBasics(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:LeastConn.Pick")
	balancerBasics(t, LeastConn{})
}

// Bản bận nhất hiếm khi được chọn, bản rảnh nhất được chọn nhiều nhất. Ngưỡng nới
// đủ để "power of two choices" (bốc có hoàn lại) cũng qua.
func TestLeastConnPrefersIdle(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:LeastConn.Pick")
	var lc LeastConn
	bs := backends(3, 0, 1, 2)
	cnt := make([]int, 3)
	for i := 0; i < 600; i++ {
		bs[0].InFlight.Store(50)
		bs[1].InFlight.Store(1)
		bs[2].InFlight.Store(20)
		b, err := lc.Pick(bs)
		if err != nil {
			t.Fatal(err)
		}
		cnt[indexOf(bs, b)]++
	}
	if cnt[0] > 120 {
		t.Fatalf("bản bận nhất (50 request) bị chọn %d/600 lần", cnt[0])
	}
	if cnt[1] < cnt[0] || cnt[1] < cnt[2] {
		t.Fatalf("bản rảnh nhất phải được chọn nhiều nhất, được %v", cnt)
	}
}

func BenchmarkRoundRobinParallel(b *testing.B) {
	todotest.Requires(b, "cloud/gateway:RoundRobin.Pick")
	rr := &RoundRobin{}
	bs := backends(8, 0, 1, 2, 3, 4, 5, 6, 7)
	b.ReportAllocs()
	b.RunParallel(func(pb *testing.PB) {
		for pb.Next() {
			x, _ := rr.Pick(bs)
			rr.Done(x, nil)
		}
	})
}

func BenchmarkLeastConnParallel(b *testing.B) {
	todotest.Requires(b, "cloud/gateway:LeastConn.Pick")
	bs := backends(8, 0, 1, 2, 3, 4, 5, 6, 7)
	b.ReportAllocs()
	b.RunParallel(func(pb *testing.PB) {
		var lc LeastConn
		for pb.Next() {
			x, _ := lc.Pick(bs)
			lc.Done(x, nil)
		}
	})
}

// ───────────────────────── HealthChecker.Run ─────────────────────────

// healthSrv là backend giả: /healthz trả mã do test đặt, có thể treo.
type healthSrv struct {
	*httptest.Server
	code atomic.Int32
	hang atomic.Bool
	hits atomic.Int64
}

func newHealthSrv(t *testing.T, code int) *healthSrv {
	h := &healthSrv{}
	h.code.Store(int32(code))
	h.Server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/healthz" {
			http.NotFound(w, r)
			return
		}
		h.hits.Add(1)
		if h.hang.Load() {
			select {
			case <-r.Context().Done():
			case <-time.After(2 * time.Second):
			}
			return
		}
		w.WriteHeader(int(h.code.Load()))
	}))
	t.Cleanup(h.Close)
	return h
}

func (h *healthSrv) backend(healthy bool) *Backend {
	u, _ := url.Parse(h.URL)
	b := &Backend{URL: u}
	b.Healthy.Store(healthy)
	return b
}

func waitFor(t *testing.T, d time.Duration, what string, cond func() bool) {
	t.Helper()
	deadline := time.Now().Add(d)
	for !cond() {
		if time.Now().After(deadline) {
			t.Fatalf("sau %v vẫn chưa: %s", d, what)
		}
		time.Sleep(5 * time.Millisecond)
	}
}

func runChecker(t *testing.T, h *HealthChecker) {
	t.Helper()
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- h.Run(ctx) }()
	t.Cleanup(func() {
		cancel()
		select {
		case <-done:
		case <-time.After(2 * time.Second):
			t.Error("Run không thoát sau khi ctx hủy")
		}
	})
}

// Bản lỗi liên tục bị loại; sửa xong thì sống lại; bản khỏe giữ nguyên.
func TestHealthMarksDownAndUp(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:HealthChecker.Run")
	good := newHealthSrv(t, 200)
	bad := newHealthSrv(t, 500)
	bg, bb := good.backend(true), bad.backend(true)
	runChecker(t, &HealthChecker{Backends: []*Backend{bg, bb}, Interval: 20 * time.Millisecond,
		Timeout: 200 * time.Millisecond, FailAfter: 2, RiseAfter: 2})
	waitFor(t, 2*time.Second, "bản trả 500 bị đánh dấu chết", func() bool { return !bb.Healthy.Load() })
	if !bg.Healthy.Load() {
		t.Fatal("bản trả 200 bị đánh dấu chết")
	}
	bad.code.Store(200)
	waitFor(t, 2*time.Second, "bản đã sửa sống lại", func() bool { return bb.Healthy.Load() })
}

// FailAfter: một lần lỗi lẻ không được loại bản (chống nhấp nháy).
func TestHealthNoFlapOnSingleFailure(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:HealthChecker.Run")
	var n atomic.Int64
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if n.Add(1) == 2 {
			w.WriteHeader(500) // đúng một lần lỗi
			return
		}
		w.WriteHeader(200)
	}))
	t.Cleanup(srv.Close)
	s := &healthSrv{Server: srv}
	b := s.backend(true)
	runChecker(t, &HealthChecker{Backends: []*Backend{b}, Interval: 15 * time.Millisecond,
		Timeout: 200 * time.Millisecond, FailAfter: 3, RiseAfter: 2})
	deadline := time.Now().Add(400 * time.Millisecond)
	for time.Now().Before(deadline) {
		if !b.Healthy.Load() {
			t.Fatalf("FailAfter 3 mà một lần lỗi (lần kiểm thứ %d) đã loại bản", n.Load())
		}
		time.Sleep(3 * time.Millisecond)
	}
	if n.Load() < 4 {
		t.Fatalf("400 ms với Interval 15 ms mà chỉ kiểm %d lần", n.Load())
	}
}

// Bản treo không được làm trễ việc phát hiện bản khác (kiểm song song, có Timeout).
func TestHealthHangDoesNotBlock(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:HealthChecker.Run")
	hang := newHealthSrv(t, 200)
	hang.hang.Store(true)
	bad := newHealthSrv(t, 503)
	bh, bb := hang.backend(true), bad.backend(true)
	start := time.Now()
	runChecker(t, &HealthChecker{Backends: []*Backend{bh, bb}, Interval: 20 * time.Millisecond,
		Timeout: 100 * time.Millisecond, FailAfter: 2, RiseAfter: 1})
	waitFor(t, 2*time.Second, "bản 503 bị loại", func() bool { return !bb.Healthy.Load() })
	if d := time.Since(start); d > 600*time.Millisecond {
		t.Fatalf("bản 503 bị loại sau %v; bản treo đang làm chậm cả vòng", d)
	}
	waitFor(t, 2*time.Second, "bản treo quá Timeout bị loại", func() bool { return !bh.Healthy.Load() })
}

// Live khác nil: mỗi vòng đọc danh sách mới nhất (Watcher có thể vừa thay).
func TestHealthFollowsLive(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:HealthChecker.Run")
	a := newHealthSrv(t, 200)
	c := newHealthSrv(t, 500)
	var set BackendSet
	set.Store([]*Backend{a.backend(true)})
	runChecker(t, &HealthChecker{Live: &set, Interval: 20 * time.Millisecond,
		Timeout: 200 * time.Millisecond, FailAfter: 2, RiseAfter: 1})
	waitFor(t, time.Second, "kiểm bản a", func() bool { return a.hits.Load() > 0 })
	bc := c.backend(true)
	set.Store([]*Backend{bc})
	waitFor(t, 2*time.Second, "bản mới thêm vào Live được kiểm và bị loại", func() bool { return !bc.Healthy.Load() })
}

// ───────────────────────── Router ─────────────────────────

// echoSrv trả JSON {"name":…, "path":…} để test biết request tới bản nào.
func echoSrv(t *testing.T, name string) (*httptest.Server, *Backend) {
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]string{"name": name, "path": r.URL.Path, "q": r.URL.RawQuery})
	}))
	t.Cleanup(s.Close)
	u, _ := url.Parse(s.URL)
	b := &Backend{URL: u}
	b.Healthy.Store(true)
	return s, b
}

type echo struct{ Name, Path, Q string }

func get(t *testing.T, h http.Handler, path string) (int, echo) {
	t.Helper()
	srv := httptest.NewServer(h)
	defer srv.Close()
	resp, err := http.Get(srv.URL + path)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)
	var e echo
	_ = json.Unmarshal(body, &e)
	return resp.StatusCode, e
}

var routerFuncs = []string{"cloud/gateway:Router", "cloud/gateway:RoundRobin.Pick"}

// Tiền tố dài nhất thắng, giữ nguyên đường dẫn và query khi chuyển tiếp.
func TestRouterLongestPrefix(t *testing.T) {
	todotest.Requires(t, routerFuncs...)
	_, a := echoSrv(t, "a")
	_, b := echoSrv(t, "b")
	h := Router([]Route{
		{Prefix: "/v1", Backends: []*Backend{a}, Balancer: &RoundRobin{}},
		{Prefix: "/v1/instances", Backends: []*Backend{b}, Balancer: &RoundRobin{}},
	})
	code, e := get(t, h, "/v1/instances/i-1?watch=1")
	if code != 200 || e.Name != "b" || e.Path != "/v1/instances/i-1" || e.Q != "watch=1" {
		t.Fatalf("/v1/instances/i-1: muốn tới b, giữ path và query; được %d %+v", code, e)
	}
	if code, e = get(t, h, "/v1/buckets"); code != 200 || e.Name != "a" {
		t.Fatalf("/v1/buckets: muốn tới a, được %d %+v", code, e)
	}
	if code, _ = get(t, h, "/other"); code != 404 {
		t.Fatalf("không route nào khớp: muốn 404, được %d", code)
	}
}

// "/v1/instance" không được khớp "/v1/instances-admin" (khớp theo đoạn đường dẫn).
func TestRouterPrefixBoundary(t *testing.T) {
	todotest.Requires(t, routerFuncs...)
	_, a := echoSrv(t, "a")
	h := Router([]Route{{Prefix: "/v1/instance", Backends: []*Backend{a}, Balancer: &RoundRobin{}}})
	if code, _ := get(t, h, "/v1/instances-admin"); code != 404 {
		t.Fatalf("/v1/instance khớp nhầm /v1/instances-admin: mã %d", code)
	}
	for _, p := range []string{"/v1/instance", "/v1/instance/x"} {
		if code, e := get(t, h, p); code != 200 || e.Name != "a" {
			t.Fatalf("%s phải khớp /v1/instance, được %d", p, code)
		}
	}
}

// Không còn bản khỏe → 503; backend tắt → 502 JSON; InFlight về 0 sau khi xong.
func TestRouterErrors(t *testing.T) {
	todotest.Requires(t, routerFuncs...)
	_, a := echoSrv(t, "a")
	a.Healthy.Store(false)
	h := Router([]Route{{Prefix: "/v1", Backends: []*Backend{a}, Balancer: &RoundRobin{}}})
	if code, _ := get(t, h, "/v1/x"); code != 503 {
		t.Fatalf("không bản nào khỏe: muốn 503, được %d", code)
	}

	dead, d := echoSrv(t, "dead")
	dead.Close() // cổng còn đó nhưng không ai nghe
	h = Router([]Route{{Prefix: "/v1", Backends: []*Backend{d}, Balancer: &RoundRobin{}}})
	srv := httptest.NewServer(h)
	defer srv.Close()
	resp, err := http.Get(srv.URL + "/v1/x")
	if err != nil {
		t.Fatal(err)
	}
	body, _ := io.ReadAll(resp.Body)
	resp.Body.Close()
	if resp.StatusCode != 502 {
		t.Fatalf("backend tắt: muốn 502, được %d", resp.StatusCode)
	}
	var m map[string]any
	if json.Unmarshal(body, &m) != nil || m["error"] == nil {
		t.Fatalf("lỗi 502 phải là JSON có khóa \"error\", được %q", body)
	}
	waitFor(t, time.Second, "InFlight về 0 sau request lỗi (Done phải được gọi)", func() bool { return d.InFlight.Load() == 0 })
}

// Router đọc Route.Current() mỗi request: Watcher thay Live thì request sau đi bản mới.
func TestRouterFollowsLive(t *testing.T) {
	todotest.Requires(t, routerFuncs...)
	_, a := echoSrv(t, "a")
	_, b := echoSrv(t, "b")
	var set BackendSet
	set.Store([]*Backend{a})
	h := Router([]Route{{Prefix: "/v1", Live: &set, Balancer: &RoundRobin{}}})
	if _, e := get(t, h, "/v1/x"); e.Name != "a" {
		t.Fatalf("muốn a, được %+v", e)
	}
	set.Store([]*Backend{b})
	if _, e := get(t, h, "/v1/x"); e.Name != "b" {
		t.Fatalf("sau khi Live đổi muốn b, được %+v", e)
	}
	if a.InFlight.Load() != 0 || b.InFlight.Load() != 0 {
		t.Fatal("InFlight phải về 0 sau khi request xong")
	}
}

// ───────────────────────── Auth ─────────────────────────

type fakeAuth struct{}

func (fakeAuth) Authenticate(_ context.Context, bearer string) (contracts.Principal, error) {
	switch bearer {
	case "tok-a":
		return contracts.Principal{UserID: "u-a", ProjectID: "prj-a", Role: "member"}, nil
	case "iam-down":
		return contracts.Principal{}, contracts.ErrUnavailable
	}
	return contracts.Principal{}, contracts.ErrUnauthorized
}

// seen ghi lại những gì handler phía sau thấy.
type seen struct {
	called            bool
	principal         contracts.Principal
	hasPrincipal      bool
	project, user, rl string
}

func authCall(t *testing.T, method, path, authz string, extra map[string]string) (int, seen) {
	t.Helper()
	var s seen
	h := Auth(fakeAuth{})(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		s.called = true
		s.principal, s.hasPrincipal = contracts.PrincipalFrom(r.Context())
		s.project, s.user, s.rl = r.Header.Get("X-Ouro-Project"), r.Header.Get("X-Ouro-User"), r.Header.Get("X-Ouro-Role")
	}))
	req := httptest.NewRequest(method, path, nil)
	if authz != "" {
		req.Header.Set("Authorization", authz)
	}
	for k, v := range extra {
		req.Header.Set(k, v)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec.Code, s
}

func TestAuthRejects(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Auth")
	cases := []struct {
		name, authz string
		want        int
	}{
		{"thiếu header", "", 401},
		{"sai kiểu", "Basic dTpw", 401},
		{"token sai", "Bearer nope", 401},
		{"IAM chết", "Bearer iam-down", 503},
	}
	for _, c := range cases {
		code, s := authCall(t, "GET", "/v1/instances", c.authz, nil)
		if code != c.want || s.called {
			t.Fatalf("%s: muốn %d và không gọi tiếp, được %d (gọi tiếp=%v)", c.name, c.want, code, s.called)
		}
	}
}

func TestAuthAttachesPrincipal(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Auth")
	code, s := authCall(t, "GET", "/v1/instances", "Bearer tok-a", nil)
	if code != 200 || !s.called || !s.hasPrincipal || s.principal.ProjectID != "prj-a" {
		t.Fatalf("token đúng: phải gọi tiếp với Principal trong context, được %d %+v", code, s)
	}
	if s.project != "prj-a" || s.user != "u-a" || s.rl != "member" {
		t.Fatalf("header nội bộ sai: %+v", s)
	}
}

// Client tự gửi X-Ouro-* để giả mạo project khác: phải bị ghi đè hoặc xóa.
func TestAuthStripsSpoofedHeaders(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Auth")
	spoof := map[string]string{"X-Ouro-Project": "prj-victim", "X-Ouro-User": "u-victim", "X-Ouro-Role": "admin"}
	_, s := authCall(t, "GET", "/v1/instances", "Bearer tok-a", spoof)
	if s.project != "prj-a" || s.user != "u-a" || s.rl != "member" {
		t.Fatalf("header giả mạo lọt xuống service: %+v", s)
	}
	code, s := authCall(t, "POST", "/v1/signup", "", spoof)
	if code != 200 || !s.called {
		t.Fatalf("POST /v1/signup là đường công khai, phải cho qua; được %d", code)
	}
	if s.project != "" || s.user != "" || s.rl != "" || s.hasPrincipal {
		t.Fatalf("đường công khai cũng phải xóa header X-Ouro-*: %+v", s)
	}
}

func TestAuthPublicPaths(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Auth")
	for _, c := range []struct{ m, p string }{{"POST", "/v1/signup"}, {"POST", "/v1/login"}, {"GET", "/healthz"}} {
		if code, s := authCall(t, c.m, c.p, "", nil); code != 200 || !s.called {
			t.Fatalf("%s %s không cần token, được %d", c.m, c.p, code)
		}
	}
	if code, _ := authCall(t, "GET", "/v1/signup-admin", "", nil); code != 401 {
		t.Fatalf("/v1/signup-admin không phải đường công khai, muốn 401, được %d", code)
	}
}
