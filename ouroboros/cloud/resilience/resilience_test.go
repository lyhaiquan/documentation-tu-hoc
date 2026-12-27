package resilience

// Test cho circuit breaker và retry. Mỗi cạnh của sơ đồ trạng thái một test, dùng
// đồng hồ giả Now nên không phải ngủ (câu hỏi 3 của Breaker.Do).
//
// Đọc:
//   - Software Engineering at Google, Ch12 “Unit Testing” → mỗi test kiểm một hành
//     vi, đặt tên theo hành vi đó.
//   - Cloud Native Go (Titmus), Ch4, mục Stability Patterns › Circuit Breaker và
//     Retry → hành vi mà các test dưới đây đòi.

import (
	"context"
	"errors"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

var errDown = errors.New("service đích lỗi")

func newBreaker() (*Breaker, *time.Time) {
	now := time.Unix(1000, 0)
	b := &Breaker{MaxFailures: 3, OpenTimeout: 10 * time.Second, Now: func() time.Time { return now }}
	return b, &now
}

func fail(context.Context) error { return errDown }
func ok(context.Context) error   { return nil }

// Closed → Open: đủ MaxFailures lỗi liên tiếp thì mở; lời gọi sau đó bị chặn ngay.
func TestBreakerOpensAfterMaxFailures(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Breaker.Do")
	b, _ := newBreaker()
	ctx := context.Background()
	for i := 0; i < 3; i++ {
		if err := b.Do(ctx, fail); !errors.Is(err, errDown) {
			t.Fatalf("lần %d: lỗi của fn phải được trả nguyên, được %v", i, err)
		}
	}
	called := false
	err := b.Do(ctx, func(context.Context) error { called = true; return nil })
	if !errors.Is(err, ErrOpen) || called {
		t.Fatalf("sau 3 lỗi phải mở mạch: err=%v, fn được gọi=%v", err, called)
	}
}

// Thành công giữa chừng đặt lại bộ đếm: lỗi phải LIÊN TIẾP mới mở.
func TestBreakerSuccessResetsCount(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Breaker.Do")
	b, _ := newBreaker()
	ctx := context.Background()
	for i := 0; i < 5; i++ {
		_ = b.Do(ctx, fail)
		_ = b.Do(ctx, fail)
		if err := b.Do(ctx, ok); err != nil {
			t.Fatalf("vòng %d: 2 lỗi rồi 1 thành công không được mở mạch, được %v", i, err)
		}
	}
}

// Open → HalfOpen → Closed: hết OpenTimeout thì cho một lời gọi thử; thành công thì
// đóng hẳn.
func TestBreakerHalfOpenSuccessCloses(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Breaker.Do")
	b, now := newBreaker()
	ctx := context.Background()
	for i := 0; i < 3; i++ {
		_ = b.Do(ctx, fail)
	}
	*now = now.Add(9 * time.Second)
	if err := b.Do(ctx, ok); !errors.Is(err, ErrOpen) {
		t.Fatalf("chưa hết OpenTimeout phải vẫn ErrOpen, được %v", err)
	}
	*now = now.Add(2 * time.Second)
	if err := b.Do(ctx, ok); err != nil {
		t.Fatalf("hết OpenTimeout: lời gọi thử phải đi qua, được %v", err)
	}
	_ = b.Do(ctx, fail)
	_ = b.Do(ctx, fail)
	if err := b.Do(ctx, ok); err != nil {
		t.Fatalf("đã đóng lại: 2 lỗi chưa đủ mở, được %v", err)
	}
}

// HalfOpen → Open: lời gọi thử thất bại thì mở lại ngay, chờ thêm OpenTimeout.
func TestBreakerHalfOpenFailureReopens(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Breaker.Do")
	b, now := newBreaker()
	ctx := context.Background()
	for i := 0; i < 3; i++ {
		_ = b.Do(ctx, fail)
	}
	*now = now.Add(11 * time.Second)
	if err := b.Do(ctx, fail); !errors.Is(err, errDown) {
		t.Fatalf("lời gọi thử phải chạy fn và trả lỗi của nó, được %v", err)
	}
	if err := b.Do(ctx, ok); !errors.Is(err, ErrOpen) {
		t.Fatalf("thử thất bại phải mở lại ngay (một lỗi là đủ), được %v", err)
	}
	*now = now.Add(11 * time.Second)
	if err := b.Do(ctx, ok); err != nil {
		t.Fatalf("hết OpenTimeout lần hai phải cho thử lại, được %v", err)
	}
}

// HalfOpen chỉ cho MỘT lời gọi thử; các lời gọi cùng lúc khác vẫn ErrOpen
// (chống thundering herd, câu hỏi 2).
func TestBreakerHalfOpenSingleProbe(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Breaker.Do")
	b, now := newBreaker()
	ctx := context.Background()
	for i := 0; i < 3; i++ {
		_ = b.Do(ctx, fail)
	}
	*now = now.Add(11 * time.Second)
	release := make(chan struct{})
	var inFn atomic.Int32
	var wg sync.WaitGroup
	var rejected atomic.Int32
	probe := func(context.Context) error {
		inFn.Add(1)
		<-release
		return nil
	}
	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if errors.Is(b.Do(ctx, probe), ErrOpen) {
				rejected.Add(1)
			}
		}()
	}
	deadline := time.Now().Add(time.Second)
	for inFn.Load() == 0 && time.Now().Before(deadline) {
		time.Sleep(time.Millisecond)
	}
	time.Sleep(20 * time.Millisecond)
	n := inFn.Load()
	close(release)
	wg.Wait()
	if n != 1 {
		t.Fatalf("HalfOpen cho %d lời gọi chạy cùng lúc, muốn đúng 1", n)
	}
	if rejected.Load() < 1 {
		t.Fatal("các lời gọi còn lại lúc HalfOpen phải nhận ErrOpen")
	}
}

// ───────────────────────── Retry ─────────────────────────

func TestRetrySucceedsAfterFailures(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Retry")
	calls := 0
	err := Retry(context.Background(), 5, time.Millisecond, func(context.Context) error {
		calls++
		if calls < 3 {
			return errDown
		}
		return nil
	})
	if err != nil || calls != 3 {
		t.Fatalf("lỗi 2 lần rồi thành công: muốn nil sau 3 lần gọi, được %v sau %d lần", err, calls)
	}
}

func TestRetryGivesUp(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Retry")
	calls := 0
	start := time.Now()
	err := Retry(context.Background(), 4, time.Millisecond, func(context.Context) error { calls++; return errDown })
	if calls != 4 || !errors.Is(err, errDown) {
		t.Fatalf("lỗi mãi: phải gọi đúng 4 lần và trả lỗi bọc lỗi cuối, được %d lần, %v", calls, err)
	}
	if d := time.Since(start); d > time.Second {
		t.Fatalf("base 1 ms, 4 lần mà mất %v: backoff quá dài", d)
	}
}

// ctx hủy trong lúc chờ lùi thì thoát ngay, không gọi thêm.
func TestRetryStopsOnCancel(t *testing.T) {
	todotest.Requires(t, "cloud/resilience:Retry")
	ctx, cancel := context.WithCancel(context.Background())
	calls := 0
	done := make(chan error, 1)
	go func() {
		done <- Retry(ctx, 100, 200*time.Millisecond, func(context.Context) error { calls++; return errDown })
	}()
	time.Sleep(50 * time.Millisecond)
	cancel()
	select {
	case err := <-done:
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("ctx hủy phải trả context.Canceled, được %v", err)
		}
		if calls > 2 {
			t.Fatalf("đã gọi %d lần dù ctx hủy lúc đang chờ", calls)
		}
	case <-time.After(time.Second):
		t.Fatal("ctx hủy mà Retry vẫn chờ")
	}
}
