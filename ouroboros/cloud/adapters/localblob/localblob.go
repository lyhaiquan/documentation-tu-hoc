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
// Đọc: TLPI Ch4–5 (open, O_EXCL, rename), Ch13 (fsync, fdatasync); OSTEP Ch39–40
// (Files and directories, file system implementation), Ch42 (crash consistency).
//
// Câu hỏi:
//  1. [bug] Viết thử chương trình ghi + rename không fsync, rút điện máy ảo giữa
//     chừng (hoặc dùng dm-flakey). Tệp ở trạng thái nào?
//     Đáp:
func (d *Dir) Put(ctx context.Context, key string, r io.Reader) (int64, string, error) {
	return 0, "", todo.ErrNotImplemented // TODO(Quân)
}

func (d *Dir) Get(ctx context.Context, key string) (io.ReadCloser, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

func (d *Dir) Delete(ctx context.Context, key string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
