package store

// Ngưỡng hiệu năng của ouro-store. Chỉ chạy khi OURO_PERF=1 (make perf). Số mặc
// định là điểm xuất phát cho máy dev có SSD; đo trên máy bạn, chỉnh bằng biến môi
// trường (xem internal/perf) rồi ghi số thật vào docs/.

import (
	"fmt"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/perf"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// TestStorePerfPut: 8 goroutine cùng Put. Mỗi Put chờ fsync, nên thông lượng chỉ
// cao khi group commit gom được nhiều bản ghi vào một lần fsync (comment WAL.Sync).
func TestStorePerfPut(t *testing.T) {
	perf.Skip(t)
	todotest.Requires(t, btreeStoreFuncs...)
	s := openTemp(t, EngineBTree)
	val := make([]byte, 100)
	r := perf.Measure(5000, 8, func(i int) error {
		return s.Put([]byte(fmt.Sprintf("p%08d", i)), val)
	})
	perf.Check(t, "store_put", r, 20*time.Millisecond, 1000)
}

// TestStorePerfGet: đọc ngẫu nhiên trên 20 000 key, 8 goroutine. Đường đọc không
// chạm WAL, chỉ đi B-Tree qua buffer pool.
func TestStorePerfGet(t *testing.T) {
	perf.Skip(t)
	todotest.Requires(t, btreeStoreFuncs...)
	s := openTemp(t, EngineBTree)
	const n = 20000
	val := make([]byte, 100)
	for i := 0; i < n; i++ {
		if err := s.Put([]byte(fmt.Sprintf("g%08d", i)), val); err != nil {
			t.Fatal(err)
		}
	}
	r := perf.Measure(100000, 8, func(i int) error {
		_, err := s.Get([]byte(fmt.Sprintf("g%08d", (i*7919)%n)))
		return err
	})
	perf.Check(t, "store_get", r, time.Millisecond, 100000)
}
