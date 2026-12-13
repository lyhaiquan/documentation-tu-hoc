package gateway

import (
	"context"
	"net/url"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

func mkBackend(addr string) (*Backend, error) {
	u, err := url.Parse("http://" + addr)
	if err != nil {
		return nil, err
	}
	return &Backend{URL: u}, nil
}

func TestSyncBackendsReuses(t *testing.T) {
	a, _ := mkBackend("10.0.0.1:80")
	b, _ := mkBackend("10.0.0.2:80")
	b.InFlight.Store(7)
	got, err := syncBackends([]*Backend{a, b}, []string{"10.0.0.3:80", "10.0.0.2:80"}, mkBackend)
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 2 || got[0] != b || got[1].URL.Host != "10.0.0.3:80" {
		t.Fatalf("muốn [b(cũ), c(mới)] sắp theo địa chỉ, được %v", got)
	}
	if got[0].InFlight.Load() != 7 {
		t.Fatal("bản giữ lại phải giữ nguyên InFlight")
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

// fakeSource đẩy danh sách theo kịch bản test.
type fakeSource struct{ ch chan []string }

func (f fakeSource) WatchAddrs(ctx context.Context, _ string) (<-chan []string, error) {
	return f.ch, nil
}

func TestWatcherUpdatesSet(t *testing.T) {
	src := fakeSource{ch: make(chan []string, 1)}
	var set BackendSet
	w := &Watcher{Source: src, Service: "compute", Set: &set, NewBackend: mkBackend}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	errc := make(chan error, 1)
	go func() { errc <- w.Run(ctx) }()
	src.ch <- []string{"10.0.0.1:80", "10.0.0.2:80"}
	deadline := time.After(time.Second)
	for len(set.Load()) != 2 {
		select {
		case err := <-errc:
			todo.SkipIfNotImpl(t, err)
			t.Fatalf("Run thoát sớm: %v", err)
		case <-deadline:
			t.Fatalf("sau 1 s Set vẫn là %v", set.Load())
		case <-time.After(5 * time.Millisecond):
		}
	}
}
