package api

import (
	"net/http"
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/session"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/store"
)

// Server là HTTP server của engine.
type Server struct {
	token    string
	sessions *session.Manager
	store    store.Store
	key      []byte // khóa giải mã mật khẩu

	mu   sync.Mutex
	runs map[string]*run // run_id → lần chạy (xem run.go)
	mux  *http.ServeMux
}

// New tạo Server và đăng ký đường dẫn. (Viết sẵn: bảng route là hợp đồng, xem
// HOP-DONG.md.) Dùng mẫu route của Go 1.22: "METHOD /path/{param}".
func New(token string, sm *session.Manager, st store.Store, key []byte) *Server {
	s := &Server{token: token, sessions: sm, store: st, key: key, runs: map[string]*run{}, mux: http.NewServeMux()}
	m := s.mux
	m.HandleFunc("GET /v1/health", s.health)

	m.HandleFunc("GET /v1/connections", s.auth(s.listConnections))
	m.HandleFunc("POST /v1/connections", s.auth(s.saveConnection))
	m.HandleFunc("DELETE /v1/connections/{id}", s.auth(s.deleteConnection))
	m.HandleFunc("POST /v1/connections/test", s.auth(s.testConnection))

	m.HandleFunc("POST /v1/sessions", s.auth(s.openSession))
	m.HandleFunc("DELETE /v1/sessions/{sid}", s.auth(s.closeSession))
	m.HandleFunc("GET /v1/sessions/{sid}/catalog", s.auth(s.getCatalog))
	m.HandleFunc("POST /v1/sessions/{sid}/catalog/refresh", s.auth(s.refreshCatalog))
	m.HandleFunc("POST /v1/sessions/{sid}/runs", s.auth(s.startRun))
	m.HandleFunc("POST /v1/sessions/{sid}/tx", s.auth(s.tx))
	m.HandleFunc("POST /v1/sessions/{sid}/edits/preview", s.auth(s.previewEdits))
	m.HandleFunc("POST /v1/sessions/{sid}/edits/apply", s.auth(s.applyEdits))

	m.HandleFunc("GET /v1/runs/{rid}/events", s.auth(s.runEvents))
	m.HandleFunc("GET /v1/runs/{rid}/pages/{n}", s.auth(s.runPage))
	m.HandleFunc("POST /v1/runs/{rid}/cancel", s.auth(s.cancelRun))
	m.HandleFunc("POST /v1/runs/{rid}/export", s.auth(s.exportRun))

	m.HandleFunc("GET /v1/history", s.auth(s.history))
	m.HandleFunc("GET /v1/snippets", s.auth(s.listSnippets))
	m.HandleFunc("POST /v1/snippets", s.auth(s.saveSnippet))

	// Đề xuất mới: nối với ouro-db của Ouroboros (docs/ouro-db-de-xuat.md).
	m.HandleFunc("POST /v1/ouro/login", s.auth(s.ouroLogin))
	m.HandleFunc("GET /v1/ouro/databases", s.auth(s.ouroList))
	m.HandleFunc("POST /v1/ouro/databases", s.auth(s.ouroCreate))
	return s
}

// ServeHTTP cho Server dùng như http.Handler. (Viết sẵn.)
func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) { s.mux.ServeHTTP(w, r) }

// auth bọc handler: kiểm token và Host.
//
// TODO(Quân): Server.auth
//
// Làm gì: (1) Host phải là "127.0.0.1:<cổng>" hoặc "localhost:<cổng>" (chống DNS
// rebinding); (2) header "Authorization: Bearer <token>" so với s.token bằng
// subtle.ConstantTimeCompare; (3) SSE của trình duyệt không gửi header được nên chấp
// nhận thêm "?token=" CHỈ ở đường dẫn /events. Sai → 401 với Error{Code:"unauthorized"}.
//
// Lỗi phải bắt: token rỗng ở cấu hình → từ chối mọi yêu cầu (không bao giờ "tắt xác
// thực" vì quên cấu hình).
//
// Đọc:
//   - Network Security (Kaufman, Perlman, Speciner), Ch9 “Authentication of People”
//     (mục con cần kiểm lại).
//   - Learning Go 2nd Ed (Bodner), Ch13 “The Standard Library”, mục net/http ›
//     Middleware.
//
// Câu hỏi (dễ → khó):
//  1. [bug] So token bằng == rò rỉ gì? Kẻ tấn công cần điều kiện gì để khai thác?
//     Đáp:
//  2. [phương pháp] Token sinh ở đâu, app Rust lấy bằng cách nào (gợi ý: engine in ra
//     stdout một dòng JSON khi khởi động, app đọc; hoặc tệp 0600)?
//     Đáp:
func (s *Server) auth(h http.HandlerFunc) http.HandlerFunc {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return h
}
