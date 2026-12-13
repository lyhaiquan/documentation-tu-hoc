package netgo

import (
	"context"
	"net"
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Client giữ MỘT kết nối, cho nhiều goroutine gửi request song song (multiplex
// bằng ReqID), một goroutine đọc nền chia trả lời về đúng người chờ.
type Client struct {
	conn    net.Conn
	wmu     sync.Mutex // khóa ghi
	mu      sync.Mutex // bảo vệ pending và nextID
	nextID  uint64
	pending map[uint64]chan Frame // ReqID → kênh nhận trả lời
	err     error                 // lỗi làm kết nối chết; mọi Do sau đó trả lỗi này
}

// Dial mở kết nối và khởi động goroutine đọc nền.
//
// TODO(Quân): Dial
func Dial(ctx context.Context, addr string) (*Client, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Do gửi req, chờ trả lời có cùng ReqID hoặc ctx hết hạn.
//
// TODO(Quân): Do (và readLoop)
//
// Làm gì: cấp ReqID, tạo kênh buffer 1, ghi vào pending, WriteFrame (có wmu),
// select { trả lời | ctx.Done() }. ctx hết hạn: xóa khỏi pending. readLoop: lặp
// ReadFrame, tra pending theo ReqID, gửi vào kênh. readLoop gặp lỗi: đặt c.err,
// đóng mọi kênh đang chờ.
//
// Lỗi phải bắt: trả lời tới SAU khi Do đã bỏ cuộc vì timeout (kênh không còn ai
// đọc — vì sao kênh phải có buffer 1?); kết nối chết giữa chừng.
//
// Đọc: Learning Go (chương Context, chương Concurrency: select, buffered channel),
// Distributed Services with Go Ch9 (client: tìm server, retry).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vẽ hai goroutine gọi Do cùng lúc, trả lời về ngược thứ tự.
//     Đáp:
//  2. [bug] Kênh không buffer + Do đã timeout → readLoop chặn mãi khi gửi vào kênh,
//     toàn bộ client đứng hình. Giải thích.
//     Đáp:
//  3. [phương pháp] Retry khi lỗi mạng: Get thì an toàn, Put có an toàn không?
//     Cần gì để Put retry được (idempotency key)?
//     Đáp:
func (c *Client) Do(ctx context.Context, req Frame) (Frame, error) {
	return Frame{}, todo.ErrNotImplemented // TODO(Quân)
}

// Close đóng kết nối.
func (c *Client) Close() error {
	if c == nil || c.conn == nil {
		return nil
	}
	return c.conn.Close()
}
