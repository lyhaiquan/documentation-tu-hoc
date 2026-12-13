// Package todo chứa tín hiệu "chưa viết" dùng chung cho cả dự án.
//
// Mọi hàm lõi Quân tự viết đều bắt đầu bằng:
//
//	return ..., todo.ErrNotImplemented // TODO(Quân)
//
// Khi viết xong một hàm, xóa dòng đó đi. Lệnh `make todo` đếm số hàm còn trống.
package todo

import (
	"errors"
	"os"
	"testing"
)

// ErrNotImplemented báo hàm này còn chờ Quân viết.
var ErrNotImplemented = errors.New("chưa viết: TODO(Quân)")

// SkipIfNotImpl cho test SKIP (thay vì FAIL) khi hàm đang test còn trống.
// Nhờ vậy `go test ./...` luôn xanh lúc khung mới dựng; viết xong hàm nào thì
// test của hàm đó tự động chạy thật.
//
// Với OURO_STRICT=1 (make test-strict) thì FAIL thay vì SKIP. Test mới nên dùng
// internal/todotest.Requires để khai rõ đang đo hàm nào.
func SkipIfNotImpl(tb testing.TB, err error) {
	tb.Helper()
	if errors.Is(err, ErrNotImplemented) {
		const msg = "CHƯA LÀM: hàm còn trống — TODO(Quân)"
		if os.Getenv("OURO_STRICT") == "1" {
			tb.Fatal(msg)
		}
		tb.Skip(msg)
	}
}
