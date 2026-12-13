package api

import (
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// SSEWriter ghi sự kiện Server-Sent Events lên một http.ResponseWriter.
type SSEWriter struct {
	w http.ResponseWriter
	f http.Flusher
}

// NewSSE đặt header và trả SSEWriter.
//
// TODO(Quân): NewSSE
//
// Làm gì: kiểm w có http.Flusher (không có → lỗi); đặt Content-Type:
// text/event-stream, Cache-Control: no-cache, X-Accel-Buffering: no; WriteHeader(200);
// Flush ngay để app biết đã nối.
//
// Đọc:
//   - High Performance Browser Networking (Grigorik), Ch16 “Server-Sent Events”, mục
//     EventSource API và Event Stream Protocol.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Quên Flush sau mỗi sự kiện. App thấy gì?
//     Đáp:
func NewSSE(w http.ResponseWriter) (*SSEWriter, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Send ghi một sự kiện: "id: <seq>\nevent: <type>\ndata: <json>\n\n" rồi Flush.
//
// TODO(Quân): SSEWriter.Send
//
// Làm gì: json.Marshal(ev); JSON một dòng nên một dòng "data:" là đủ (nếu có '\n'
// trong dữ liệu thì phải tách thành nhiều dòng "data:" — json.Marshal đã escape '\n'
// trong chuỗi nên không xảy ra, nhưng viết test chứng minh).
//
// Hiệu năng: một sự kiện "page" < 200 byte vì không chứa dòng dữ liệu.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] App mất kết nối SSE và nối lại với Last-Event-ID: 41. Engine phải giữ
//     gì để gửi lại từ sự kiện 42?
//     Đáp:
func (s *SSEWriter) Send(ev Event) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Ping ghi dòng chú thích ": ping\n\n" để giữ kết nối qua proxy. Gọi mỗi 15 giây.
//
// TODO(Quân): SSEWriter.Ping
func (s *SSEWriter) Ping() error {
	return todo.ErrNotImplemented // TODO(Quân)
}
