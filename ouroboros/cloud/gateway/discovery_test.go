package gateway

// Test cho phần tự cập nhật danh sách backend từ sổ đăng ký (discovery.go).
//
// Đọc:
//   - Software Engineering at Google, Ch13 “Test Doubles”, mục Faking → Source giả
//     đẩy danh sách theo kịch bản, đếm số lần WatchAddrs được gọi lại.

import (
	"context"
	"net/url"
	"sync"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

func mkBackend(addr string) (*Backend, error) {
	u, err := url.Parse("http://" + addr)
	if err != nil {
		return nil, err
	}
	return &Backend{URL: u}, nil
}

func hosts(bs []*Backend) []string {
	out := make([]string, len(bs))
	for i, b := range bs {
		out[i] = b.URL.Host
	}
	return out
}

// Cũ [a, b], mới [c, b] → [b (đúng con trỏ cũ), c (mới)], sắp theo địa chỉ.
func TestSyncBackendsReuses(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:syncBackends")
	a, _ := mkBackend("10.0.0.1:80")
	b, _ := mkBackend("10.0.0.2:80")
	b.InFlight.Store(7)
	b.Healthy.Store(true)
	old := []*Backend{a, b}
	got, err := syncBackends(old, []string{"10.0.0.3:80", "10.0.0.2:80"}, mkBackend)
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 2 || got[0] != b || got[1].URL.Host != "10.0.0.3:80" {
		t.Fatalf("muốn [b(cũ), c(mới)] sắp theo địa chỉ, được %v", hosts(got))
	}
	if got[0].InFlight.Load() != 7 || !got[0].Healthy.Load() {
		t.Fatal("bản giữ lại phải giữ nguyên InFlight và Healthy")
	}
	if old[0] != a || old[1] != b {
		t.Fatal("không được sửa tại chỗ slice cũ: Router có thể đang duyệt nó")
	}
}

// Địa chỉ trùng bị gộp; địa chỉ hỏng bị bỏ nhưng các địa chỉ khác vẫn vào, kèm lỗi.
func TestSyncBackendsDedupAndBadAddr(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:syncBackends")
	got, err := syncBackends(nil, []string{"b:1", "a:1", "b:1", "%%bad"}, mkBackend)
	if err == nil {
		t.Fatal("địa chỉ hỏng phải được báo lại trong lỗi trả về")
	}
	if h := hosts(got); len(h) != 2 || h[0] != "a:1" || h[1] != "b:1" {
		t.Fatalf("muốn [a:1 b:1], được %v", h)
	}
	got, err = syncBackends(got, nil, mkBackend)
	if err != nil || len(got) != 0 {
		t.Fatalf("danh sách mới rỗng → kết quả rỗng, được %v, %v", hosts(got), err)
	}
}

func TestBackendSetSwap(t *testing.T) {
	var s BackendSet
	if s.Load() != nil {
		t.Fatal("rỗng lúc đầu")
	}
	a, _ := mkBackend("a:1")
	s.Store([]*Backend{a})
	if got := s.Load(); len(got) != 1 || got[0] != a {
		t.Fatal("Store rồi Load phải ra đúng danh sách")
	}
	r := Route{Backends: nil, Live: &s}
	if len(r.Current()) != 1 {
		t.Fatal("Current phải đọc Live khi Live khác nil")
	}
}

// fakeSource đẩy danh sách theo kịch bản; mỗi lần WatchAddrs trả một kênh mới để
// test đóng kênh giả làm sổ mất kết nối. Giữ đúng hợp đồng Source: ctx hủy thì kênh
// đóng.
type fakeSource struct {
	mu    sync.Mutex
	calls int
	chans []*fakeChan
	ready chan struct{} // có tín hiệu mỗi lần WatchAddrs được gọi
}

type fakeChan struct {
	ch   chan []string
	once sync.Once
}

func (c *fakeChan) close() { c.once.Do(func() { close(c.ch) }) }

func newFakeSource() *fakeSource { return &fakeSource{ready: make(chan struct{}, 8)} }

func (f *fakeSource) WatchAddrs(ctx context.Context, _ string) (<-chan []string, error) {
	c := &fakeChan{ch: make(chan []string, 4)}
	f.mu.Lock()
	f.calls++
	f.chans = append(f.chans, c)
	f.mu.Unlock()
	go func() { <-ctx.Done(); c.close() }()
	f.ready <- struct{}{}
	return c.ch, nil
}

func (f *fakeSource) last() *fakeChan {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.chans[len(f.chans)-1]
}

func startWatcher(t *testing.T, src Source, set *BackendSet) (cancel func(), done chan error) {
	t.Helper()
	w := &Watcher{Source: src, Service: "compute", Set: set, NewBackend: mkBackend}
	ctx, c := context.WithCancel(context.Background())
	done = make(chan error, 1)
	go func() { done <- w.Run(ctx) }()
	t.Cleanup(c)
	return c, done
}

func waitSet(t *testing.T, set *BackendSet, want ...string) {
	t.Helper()
	deadline := time.Now().Add(2 * time.Second)
	for {
		h := hosts(set.Load())
		ok := len(h) == len(want)
		for i := 0; ok && i < len(h); i++ {
			ok = h[i] == want[i]
		}
		if ok {
			return
		}
		if time.Now().After(deadline) {
			t.Fatalf("sau 2 s Set là %v, muốn %v", h, want)
		}
		time.Sleep(5 * time.Millisecond)
	}
}

func TestWatcherUpdatesSet(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Watcher.Run", "cloud/gateway:syncBackends")
	src := newFakeSource()
	var set BackendSet
	cancel, done := startWatcher(t, src, &set)
	<-src.ready
	src.last().ch <- []string{"10.0.0.2:80", "10.0.0.1:80"}
	waitSet(t, &set, "10.0.0.1:80", "10.0.0.2:80")
	kept := set.Load()[1]
	src.last().ch <- []string{"10.0.0.3:80", "10.0.0.2:80"}
	waitSet(t, &set, "10.0.0.2:80", "10.0.0.3:80")
	if set.Load()[0] != kept {
		t.Fatal("bản 10.0.0.2 phải là đúng con trỏ cũ sau lần cập nhật")
	}
	cancel()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("Run không thoát sau khi ctx hủy")
	}
}

// Sổ mất kết nối (kênh đóng mà ctx chưa hủy): giữ danh sách cũ, WatchAddrs lại.
func TestWatcherReconnectsKeepsOld(t *testing.T) {
	todotest.Requires(t, "cloud/gateway:Watcher.Run", "cloud/gateway:syncBackends")
	src := newFakeSource()
	var set BackendSet
	_, done := startWatcher(t, src, &set)
	<-src.ready
	src.last().ch <- []string{"a:1"}
	waitSet(t, &set, "a:1")
	src.last().close()
	select {
	case <-src.ready:
	case err := <-done:
		t.Fatalf("kênh đóng thì Run phải theo dõi lại, không được thoát (err=%v)", err)
	case <-time.After(5 * time.Second):
		t.Fatal("kênh đóng mà sau 5 s chưa gọi lại WatchAddrs")
	}
	if h := hosts(set.Load()); len(h) != 1 || h[0] != "a:1" {
		t.Fatalf("trong lúc mất sổ phải giữ danh sách cũ, đang là %v", h)
	}
	src.last().ch <- []string{"a:1", "b:1"}
	waitSet(t, &set, "a:1", "b:1")
}
