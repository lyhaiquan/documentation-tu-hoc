package registry

import (
	"context"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/gateway"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Gateway lấy địa chỉ từ sổ qua WatchAddrs: kiểm lúc biên dịch.
var _ gateway.Source = (*Registry)(nil)

// clock là đồng hồ giả cho test.
type clock struct{ t time.Time }

func (c *clock) now() time.Time { return c.t }

func newTest() (*Registry, *clock) {
	c := &clock{t: time.Unix(1000, 0)}
	r := New()
	r.Now = c.now
	return r, c
}

func ep(id, addr string) Endpoint { return Endpoint{Service: "compute", ID: id, Addr: addr} }

func TestRegisterResolve(t *testing.T) {
	r, _ := newTest()
	ctx := context.Background()
	_, err := r.Register(ctx, ep("c2", "10.0.0.2:8080"), 10*time.Second)
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := r.Register(ctx, ep("c1", "10.0.0.1:8080"), 10*time.Second); err != nil {
		t.Fatal(err)
	}
	got, err := r.Resolve(ctx, "compute")
	todo.SkipIfNotImpl(t, err)
	if err != nil || len(got) != 2 || got[0].ID != "c1" || got[1].ID != "c2" {
		t.Fatalf("Resolve = %v, %v; muốn [c1 c2] sắp theo ID", got, err)
	}
}

func TestRegisterInvalid(t *testing.T) {
	r, _ := newTest()
	ctx := context.Background()
	for _, e := range []Endpoint{{}, {Service: "compute", ID: "x"}, {Service: "compute", Addr: "a:1"}} {
		_, err := r.Register(ctx, e, time.Second)
		todo.SkipIfNotImpl(t, err)
		if err == nil {
			t.Fatalf("Register(%+v) phải báo ErrInvalid", e)
		}
	}
}

func TestSameIDReplacesOld(t *testing.T) {
	r, _ := newTest()
	ctx := context.Background()
	_, err := r.Register(ctx, ep("c1", "10.0.0.1:8080"), 10*time.Second)
	todo.SkipIfNotImpl(t, err)
	if _, err := r.Register(ctx, ep("c1", "10.0.0.9:8080"), 10*time.Second); err != nil {
		t.Fatal(err)
	}
	got, err := r.Resolve(ctx, "compute")
	todo.SkipIfNotImpl(t, err)
	if len(got) != 1 || got[0].Addr != "10.0.0.9:8080" {
		t.Fatalf("cùng ID phải thay dòng cũ, được %v", got)
	}
}

func TestLeaseExpires(t *testing.T) {
	r, c := newTest()
	ctx := context.Background()
	id, err := r.Register(ctx, ep("c1", "10.0.0.1:8080"), 10*time.Second)
	todo.SkipIfNotImpl(t, err)
	c.t = c.t.Add(9 * time.Second)
	err = r.Renew(ctx, id)
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatalf("Renew lúc còn hạn: %v", err)
	}
	c.t = c.t.Add(9 * time.Second) // còn hạn nhờ Renew (hết lúc +19 s)
	if n := r.Sweep(c.t); n != 0 {
		t.Fatalf("Sweep xóa %d lease còn hạn", n)
	}
	c.t = c.t.Add(11 * time.Second)
	n := r.Sweep(c.t)
	got, _ := r.Resolve(ctx, "compute")
	if n == 0 && len(got) == 1 {
		t.Skip("Sweep chưa viết — TODO(Quân)")
	}
	if n != 1 || len(got) != 0 {
		t.Fatalf("lease quá hạn phải bị xóa: Sweep=%d, Resolve=%v", n, got)
	}
	if err := r.Renew(ctx, id); err != ErrLeaseNotFound {
		t.Fatalf("Renew sau khi hết hạn phải ErrLeaseNotFound, được %v", err)
	}
}

func TestResolveCopiesMeta(t *testing.T) {
	r, _ := newTest()
	ctx := context.Background()
	e := ep("c1", "10.0.0.1:8080")
	e.Meta = map[string]string{"zone": "a"}
	_, err := r.Register(ctx, e, time.Minute)
	todo.SkipIfNotImpl(t, err)
	got, err := r.Resolve(ctx, "compute")
	todo.SkipIfNotImpl(t, err)
	got[0].Meta["zone"] = "b"
	again, _ := r.Resolve(ctx, "compute")
	if again[0].Meta["zone"] != "a" {
		t.Fatal("sửa kết quả Resolve làm đổi sổ: phải sao chép Meta")
	}
}

func TestWatchInitialAndChanges(t *testing.T) {
	r, _ := newTest()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	ch, err := r.Watch(ctx, "compute")
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	recv := func() []Endpoint {
		t.Helper()
		select {
		case v := <-ch:
			return v
		case <-time.After(time.Second):
			t.Fatal("Watch không gửi gì trong 1 s")
			return nil
		}
	}
	if first := recv(); len(first) != 0 {
		t.Fatalf("bản đầu phải rỗng, được %v", first)
	}
	id, err := r.Register(ctx, ep("c1", "10.0.0.1:8080"), time.Minute)
	todo.SkipIfNotImpl(t, err)
	if v := recv(); len(v) != 1 {
		t.Fatalf("sau Register phải thấy 1 bản, được %v", v)
	}
	_ = r.Deregister(ctx, id)
	if v := recv(); len(v) != 0 {
		t.Fatalf("sau Deregister phải rỗng, được %v", v)
	}
	cancel()
	select {
	case _, ok := <-ch:
		for ok {
			_, ok = <-ch
		}
	case <-time.After(time.Second):
		t.Fatal("ctx hủy mà kênh Watch không đóng")
	}
}

func TestWatchCoalesces(t *testing.T) {
	r, _ := newTest()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	ch, err := r.Watch(ctx, "compute")
	todo.SkipIfNotImpl(t, err)
	recvT(t, ch)
	for i := 0; i < 5; i++ { // người nhận "bận", không đọc
		_, err := r.Register(ctx, ep(string(rune('a'+i)), "10.0.0.1:8080"), time.Minute)
		todo.SkipIfNotImpl(t, err)
	}
	v := recvT(t, ch)
	if len(v) != 5 {
		t.Fatalf("người nhận chậm phải nhận bản MỚI NHẤT (5 bản), được %d", len(v))
	}
}

// recvT đọc một bản từ kênh Watch, quá 1 s thì báo lỗi thay vì treo.
func recvT(t *testing.T, ch <-chan []Endpoint) []Endpoint {
	t.Helper()
	select {
	case v := <-ch:
		return v
	case <-time.After(time.Second):
		t.Fatal("Watch không gửi gì trong 1 s")
		return nil
	}
}
