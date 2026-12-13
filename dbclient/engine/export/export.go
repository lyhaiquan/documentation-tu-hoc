// Package export ghi kết quả truy vấn ra CSV và JSON theo luồng, không giữ cả bảng
// trong bộ nhớ.
//
// Luồng:
//
//	app: Export ─▶ api POST /v1/runs/{id}/export?format=csv ─▶ session mở lại Cursor
//	   ─▶ vòng Next(page) ─▶ WriteCSV/WriteJSON ─▶ tệp (hoặc thân HTTP)
//
// Đọc:
//   - Learning Go 2nd Ed (Bodner), Ch13 “The Standard Library”, mục io and Friends →
//     nhận io.Writer để dùng được cho tệp, HTTP, gzip.
//   - RFC 4180 “Common Format and MIME Type for CSV Files” → luật nháy kép. (ngoài
//     kho sách)
package export

import (
	"context"
	"io"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// WriteCSV ghi tiêu đề cột rồi mọi trang của cur.
//
// TODO(Quân): WriteCSV
//
// Làm gì: dòng tiêu đề từ cur.Columns(); mỗi Value: Null → ô rỗng (hoặc chuỗi nullAs
// nếu khác rỗng), còn lại ghi Text. Ô có dấu phẩy, nháy kép, xuống dòng → bọc nháy
// kép, nháy kép bên trong nhân đôi (RFC 4180). Có thể dùng encoding/csv nhưng nhớ nó
// nhận string, phải đổi []byte → string mỗi ô (đo xem tốn bao nhiêu).
//
// Nhận: ctx, w, cur, nullAs. Trả: số dòng, lỗi.
//
// Lỗi phải bắt: ctx hủy giữa chừng → dừng, trả ctx.Err(); w lỗi (đĩa đầy) → dừng.
//
// Hiệu năng: 1 triệu dòng × 10 cột < 2 giây, bộ nhớ không tăng theo số dòng.
//
// Câu hỏi (dễ → khó):
//  1. [bug] NULL và chuỗi rỗng đều ra ô rỗng. Người nhận phân biệt thế nào?
//     Đáp:
//  2. [hiệu năng] Đổi []byte → string mỗi ô cấp phát bao nhiêu? Viết tay bộ quote để
//     ghi thẳng []byte có đáng không? Đo rồi trả lời.
//     Đáp:
func WriteCSV(ctx context.Context, w io.Writer, cur driver.Cursor, nullAs string) (int64, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}

// WriteJSON ghi một mảng JSON các đối tượng {cột: giá trị}, theo luồng.
//
// TODO(Quân): WriteJSON
//
// Làm gì: ghi "[", mỗi dòng một object (NULL → null, còn lại là chuỗi JSON), phẩy
// giữa các dòng, "]". Không gom cả mảng rồi json.Marshal.
//
// Lỗi phải bắt: tên cột trùng (SELECT a, a) → thêm hậu tố _2; byte không phải UTF-8
// (bytea ở dạng text vẫn là hex nên ổn, nhưng encoding lạ thì sao?).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không trả số dưới dạng số JSON mà để chuỗi? (gợi ý: numeric
//     38 chữ số, bigint > 2^53)
//     Đáp:
func WriteJSON(ctx context.Context, w io.Writer, cur driver.Cursor) (int64, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}
