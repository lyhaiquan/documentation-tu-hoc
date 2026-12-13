package pgwire

import (
	"context"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// cancelRequestCode là mã yêu cầu hủy: 1234 ở 16 bit cao, 5678 ở 16 bit thấp.
const cancelRequestCode = 1234<<16 | 5678

// SendCancel mở một kết nối TCP MỚI tới addr và gửi CancelRequest(pid, secret).
//
// TODO(Quân): SendCancel
//
// Làm gì: dial (có timeout ngắn, ví dụ 3 s), ghi đúng 16 byte: Int32 độ dài 16,
// Int32 cancelRequestCode, Int32 pid, Int32 secret; rồi đọc tới khi server đóng
// (io.Copy(io.Discard, nc)) hoặc hết hạn; đóng kết nối.
//
// Nhận: ctx, địa chỉ server, pid, secret (từ BackendKeyData). Trả: lỗi mạng nếu có.
//
// Luồng: api POST /runs/{id}/cancel → session.Cancel → Conn.Cancel → SendCancel.
// Song song, goroutine đang chạy câu vẫn chờ trên kết nối cũ và sẽ nhận 'E' 57014.
//
// Lỗi phải bắt: gửi tới nhầm server sau load balancer (pid không khớp, server lặng
// lẽ bỏ qua); không coi "không trả lời" là lỗi, vì giao thức vốn không trả lời.
//
// Hiệu năng: hủy phải nhanh hơn chờ câu chạy xong. Mục tiêu: từ lúc bấm Hủy tới lúc
// nhận 57014 < 50 ms ở localhost với `SELECT pg_sleep(60)`.
//
// Đọc:
//   - PostgreSQL docs, Ch54, §54.2.8 Canceling Requests in Progress → vì sao dùng
//     kết nối mới và không có xác nhận.
//   - UNIX Network Programming Vol 1 (Stevens), Ch16 “Nonblocking I/O”, §16.3
//     Nonblocking connect → connect có giới hạn thời gian.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không gửi tin hủy trên chính kết nối đang chạy câu?
//     Đáp:
//  2. [bug] Hủy tới đúng lúc câu vừa xong và câu MỚI bắt đầu chạy. Câu mới có thể bị
//     hủy nhầm không? Engine giảm rủi ro này thế nào?
//     Đáp:
//  3. [phương pháp] Trong Ouroboros, client nối qua dbc-pool. Pooler phải làm gì với
//     CancelRequest để nó tới đúng backend thật?
//     Đáp:
func SendCancel(ctx context.Context, addr string, pid, secret int32) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
