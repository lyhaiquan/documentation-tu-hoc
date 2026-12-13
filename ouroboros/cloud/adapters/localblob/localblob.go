// Package localblob cài contracts.BlobBackend bằng thư mục trên đĩa.
// Sau Phase 2 có thể thay bằng ouro-store.
package localblob

import (
	"context"
	"io"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

type Dir struct {
	Root string
}

var _ contracts.BlobBackend = (*Dir)(nil)

// Put ghi vào tệp tạm trong cùng thư mục, tính SHA-256 trong lúc chép
// (io.TeeReader / io.MultiWriter), fsync tệp, rename sang tên thật, fsync thư mục.
//
// TODO(Quân): Put / Get / Delete
//
// Lỗi phải bắt: key chứa "/" hoặc ".." (Object API nên chỉ gửi BlobKey do mình
// sinh, nhưng phòng thủ ở đây nữa); quên fsync thư mục → mất điện thì tệp đã rename
// biến mất; thư mục có 1 triệu tệp (chia hai cấp theo 2 ký tự đầu của key).
//
// Đọc:
//   - TLPI (Kerrisk), Ch4 “File I/O: The Universal I/O Model”, §4.3 Opening a
//     File: open() → các cờ O_CREAT, O_EXCL, O_APPEND.
//   - TLPI (Kerrisk), Ch18, §18.4 Changing the Name of a File: rename() →
//     rename nguyên tử trong cùng hệ thống file.
//   - TLPI (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel
//     Buffering of File I/O → fsync và fdatasync khác nhau ở metadata.
//   - OSTEP, Ch39, §39.7 Renaming Files → ghi file tạm, fsync, rename để thay
//     nguyên tử.
//
// Câu hỏi:
//  1. [bug] Viết thử chương trình ghi + rename không fsync, rút điện máy ảo giữa
//     chừng (hoặc dùng dm-flakey). Tệp ở trạng thái nào?
//     Đáp:
func (d *Dir) Put(ctx context.Context, key string, r io.Reader) (int64, string, error) {
	return 0, "", todo.ErrNotImplemented // TODO(Quân)
}

// Get mở file của một object để đọc. Xem ghi chú chung ở Put.
//
// Đọc:
//   - TLPI (Kerrisk), Ch4, §4.4 Reading from a File: read() → read có thể trả
//     ít byte hơn yêu cầu.
//   - OSTEP, Ch39, §39.4 Reading and Writing Files → open, read, write và con
//     trỏ vị trí.
func (d *Dir) Get(ctx context.Context, key string) (io.ReadCloser, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Delete xóa file của một object. Xem ghi chú chung ở Put.
//
// Đọc:
//   - TLPI (Kerrisk), Ch18 “Directories and Links”, §18.3 Creating and Removing
//     (Hard) Links: link() and unlink() → xóa tên file và khi nào dữ liệu thật
//     sự mất.
//   - OSTEP, Ch39, §39.9 Removing Files → unlink chỉ bỏ tên, dữ liệu còn khi
//     còn fd mở.
func (d *Dir) Delete(ctx context.Context, key string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
