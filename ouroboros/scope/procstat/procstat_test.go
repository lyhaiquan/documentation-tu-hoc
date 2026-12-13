package procstat

import (
	"os"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// Đọc chính tiến trình test: chắc chắn tồn tại, có nhiều thread (runtime Go).
func TestReadSelf(t *testing.T) {
	todotest.Requires(t, "scope/procstat:ReadProc")
	s, err := ReadProc(os.Getpid())
	if err != nil {
		t.Fatal(err)
	}
	if s.PID != os.Getpid() || s.NumThreads < 1 || s.RSSBytes <= 0 {
		t.Fatalf("số liệu vô lý: %+v", s)
	}
}

// TODO(Quân): TestParseCommWithParen — tạo chuỗi stat giả có comm "a) b (c" và
// kiểm các trường sau comm vẫn đúng. Gợi ý: tách hàm parseStat([]byte) để test
// không cần /proc.
