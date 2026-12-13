package api

import (
	"encoding/json"
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// writeJSON và writeErr dùng chung. (Viết sẵn.)
func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}

func writeErr(w http.ResponseWriter, code int, kind, msg string) {
	writeJSON(w, code, Error{Code: kind, Message: msg})
}

func notYet(w http.ResponseWriter) {
	writeErr(w, http.StatusNotImplemented, "not_implemented", "CHƯA LÀM")
}

// health không cần token. (Viết sẵn.)
func (s *Server) health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, 200, Health{API: Version, Engine: "dbc-engine dev", Drivers: []string{"postgres"}})
}

// Các handler dưới đây chỉ làm ba việc: đọc JSON vào, gọi session/store/edit/ouro,
// viết JSON ra. Không nhét logic nghiệp vụ vào handler.
//
// Đọc:
//   - Network Programming with Go (Woodbeck), Ch9 “Building HTTP Services” → handler,
//     middleware, giới hạn kích thước thân (mục con cần kiểm lại).
//   - Learning Go 2nd Ed (Bodner), Ch15 “Writing Tests”, mục httptest.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Không giới hạn thân yêu cầu (http.MaxBytesReader). App gửi nhầm tệp 2 GB
//     làm "statements". Chuyện gì xảy ra?
//     Đáp:

// TODO(Quân): Server.listConnections — store.Profiles → []Connection (bỏ mật khẩu).
func (s *Server) listConnections(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.saveConnection — ConnectionIn → Seal mật khẩu với aad = ID → SaveProfile.
func (s *Server) saveConnection(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.deleteConnection — đóng các phiên của hồ sơ trước khi xóa.
func (s *Server) deleteConnection(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.testConnection — driver.Open với ConnectionIn, "SELECT version()", đóng.
func (s *Server) testConnection(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.openSession — session.Manager.Open → SessionOut. DBError → 400 db_error.
func (s *Server) openSession(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.closeSession
func (s *Server) closeSession(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.getCatalog — chưa nạp xong → 202 kèm {"state":"loading"}; app đợi catalog_changed.
func (s *Server) getCatalog(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.refreshCatalog — Introspect toàn bộ (nút "Làm mới"), chạy nền.
func (s *Server) refreshCatalog(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.startRun — tạo run (run.go), chạy Session.Run trong goroutine, trả RunOut ngay.
func (s *Server) startRun(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.tx — commit | rollback | mode.
func (s *Server) tx(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.previewEdits — []edit.Change → edit.Plan → []edit.Stmt.
func (s *Server) previewEdits(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.applyEdits — edit.Plan rồi edit.Apply trên conn của phiên (phiên phải Idle hoặc InTx).
func (s *Server) applyEdits(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.cancelRun — tìm run → session.Cancel.
func (s *Server) cancelRun(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.exportRun — chạy lại câu của run với Cursor mới, export.WriteCSV/WriteJSON ra thân phản hồi.
func (s *Server) exportRun(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.history — ?connection_id=&q=&limit= (mặc định 100, tối đa 1000).
func (s *Server) history(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.listSnippets
func (s *Server) listSnippets(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.saveSnippet
func (s *Server) saveSnippet(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.ouroLogin — ouro.Client.Login; giữ token trong bộ nhớ, không ghi đĩa.
func (s *Server) ouroLogin(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.ouroList — ouro.Client.ListDatabases.
func (s *Server) ouroList(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// TODO(Quân): Server.ouroCreate — CreateDatabase → WaitReady (nền, đẩy tiến độ qua SSE) → Credentials → SaveProfile(Source "ouro-db").
func (s *Server) ouroCreate(w http.ResponseWriter, r *http.Request) {
	_ = todo.ErrNotImplemented
	notYet(w) // TODO(Quân)
}

// runEvents mở SSE cho một lần chạy.
//
// TODO(Quân): Server.runEvents
//
// Làm gì: tìm run; NewSSE; đọc Last-Event-ID (header, hoặc ?last= cho EventSource
// tự viết) → gửi lại các sự kiện sau đó; rồi chờ trên run.cond, gửi sự kiện mới; Ping
// mỗi 15 giây; dừng khi gửi "finished" hoặc r.Context() hủy (app đóng).
//
// Lỗi phải bắt: run không có → 404; app đóng giữa chừng → KHÔNG hủy truy vấn (app có
// thể nối lại); chỉ POST /cancel mới hủy.
//
// Câu hỏi (dễ → khó):
//  1. [bug] sync.Cond không có Wait với timeout hay ctx. Làm sao vừa chờ sự kiện vừa
//     thoát khi r.Context() hủy, vừa Ping mỗi 15 giây? (gợi ý: goroutine Broadcast
//     khi ctx.Done, hoặc đổi sang channel)
//     Đáp:
func (s *Server) runEvents(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}

// runPage trả lô DBCB của trang n của câu ?stmt= (mặc định 0).
//
// TODO(Quân): Server.runPage
//
// Làm gì: Content-Type ContentTypeBatch; trang đã bị bỏ → 410; chưa tới → 404.
func (s *Server) runPage(w http.ResponseWriter, r *http.Request) {
	notYet(w) // TODO(Quân)
}
