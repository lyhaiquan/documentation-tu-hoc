package health

import (
	"context"
	"net/http"
	"sync/atomic"
	"time"
)

type Health struct {
	beat     atomic.Int64 // lần cuối vòng lặp chính quay (unix nano)
	ready    atomic.Bool  // bộ kiểm nền ghi, handler chỉ đọc
	checked  atomic.Int64 // lần cuối bộ kiểm nền chạy xong
	stopping atomic.Bool  // bật khi nhận SIGTERM (bài 11.6)
	MaxAge   time.Duration
}

// Vòng lặp làm việc tự đập nhịp. Không đập từ một goroutine hẹn giờ riêng:
// goroutine đó vẫn chạy khi vòng lặp chính đã deadlock.
func (h *Health) Work(ctx context.Context, jobs <-chan func(context.Context)) {
	idle := time.NewTicker(time.Second)
	defer idle.Stop()
	for {
		h.beat.Store(time.Now().UnixNano())
		select {
		case job := <-jobs:
			c, cancel := context.WithTimeout(ctx, 2*time.Second) // ngắn hơn MaxAge
			job(c)
			cancel()
		case <-idle.C: // không có việc vẫn phải đập
		case <-ctx.Done():
			return
		}
	}
}

// Kiểm tra nền: chỉ những thứ RIÊNG của pod. 2 lần liên tiếp mới đổi trạng thái.
func (h *Health) Watch(ctx context.Context, own func(context.Context) error) {
	streak := 0
	t := time.NewTicker(2 * time.Second)
	defer t.Stop()
	for {
		c, cancel := context.WithTimeout(ctx, time.Second)
		ok := own(c) == nil
		cancel()
		h.checked.Store(time.Now().UnixNano())
		if ok == h.ready.Load() {
			streak = 0
		} else if streak++; streak >= 2 {
			h.ready.Store(ok)
			streak = 0
		}
		select {
		case <-t.C:
		case <-ctx.Done():
			return
		}
	}
}

func (h *Health) fresh() bool {
	return time.Since(time.Unix(0, h.beat.Load())) <= h.MaxAge
}

func (h *Health) Livez(w http.ResponseWriter, _ *http.Request) {
	reply(w, h.fresh())
}

func (h *Health) Readyz(w http.ResponseWriter, _ *http.Request) {
	known := time.Since(time.Unix(0, h.checked.Load())) <= 10*time.Second // bộ kiểm chết thì không tin
	reply(w, h.ready.Load() && known && h.fresh() && !h.stopping.Load())
}

func (h *Health) Stop() { h.stopping.Store(true) }

func reply(w http.ResponseWriter, ok bool) {
	if !ok {
		w.WriteHeader(http.StatusServiceUnavailable)
	}
}
