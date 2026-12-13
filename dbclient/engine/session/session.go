// Package session giữ các kết nối đang mở, chạy truy vấn theo yêu cầu của api, ghi
// lịch sử, làm mới catalog sau DDL và quản lý giao dịch (Auto / Manual như DataGrip).
//
// Sơ đồ trạng thái của một Session (xem docs/so-do-trang-thai.md):
//
//	Opening ─ok─▶ Idle ─Run─▶ Running ─xong─▶ Idle (auto) | InTx (manual)
//	                │             └─Cancel─▶ Cancelling ─▶ Idle/InTx
//	                │  InTx ─lỗi─▶ TxFailed ─Rollback─▶ Idle
//	                └─Close / quá idle─▶ Closed
//
// Luồng một lần chạy:
//
//	api POST /runs ─▶ Session.Run(req, sink) (goroutine riêng)
//	   ─▶ mỗi câu: sink.Started ─▶ conn.Query ─▶ sink.Columns ─▶ vòng cur.Next ─▶ sink.Page
//	   ─▶ sink.Done ─▶ catalog.AffectedObjects ─▶ Refresh ─▶ sink.CatalogChanged
//	   ─▶ store.AppendHistory ─▶ sink.Finished
//
// CÂU HỎI CẤP MODULE:
//  1. [luồng] Một Session chỉ có MỘT kết nối Postgres, mà người dùng bấm chạy câu thứ
//     hai khi câu đầu chưa xong. Engine nên xếp hàng, từ chối, hay mở kết nối thứ hai?
//     DataGrip làm gì (gợi ý: mỗi console một phiên riêng)?
//     Đáp:
//  2. [phương pháp] Vì sao Run nhận một Sink (interface) thay vì trả về channel? Viết
//     test cho Session mà không cần HTTP thì Sink giúp gì?
//     Đáp:
//
// Đọc:
//   - Learning Go 2nd Ed (Bodner), Ch12 “Concurrency in Go”, mục When to Use Mutexes
//     Instead of Channels → Manager giữ map dưới mutex.
//   - Learning Go 2nd Ed (Bodner), Ch14 “The Context” → hủy theo yêu cầu và hết giờ.
//   - PostgreSQL 14 Internals (Rogov), Ch2 “Isolation” → giao dịch ở chế độ Manual
//     giữ snapshot bao lâu.
package session

import (
	"context"
	"sync"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/catalog"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/store"
)

// State là trạng thái phiên.
type State string

const (
	StateOpening    State = "opening"
	StateIdle       State = "idle"
	StateRunning    State = "running"
	StateCancelling State = "cancelling"
	StateInTx       State = "in_tx"
	StateTxFailed   State = "tx_failed"
	StateClosed     State = "closed"
)

// TxMode như DataGrip: Auto = mỗi câu tự commit; Manual = mở giao dịch, người dùng
// bấm Commit/Rollback.
type TxMode string

const (
	TxAuto   TxMode = "auto"
	TxManual TxMode = "manual"
)

// RunRequest là một yêu cầu chạy. App đã tách câu bằng sqlcore (Rust); engine không
// tách lại.
type RunRequest struct {
	Statements      []string `json:"statements"`
	PageSize        int      `json:"page_size"`         // mặc định 500 như DataGrip
	ContinueOnError bool     `json:"continue_on_error"` // mặc định dừng ở câu lỗi đầu
}

// Sink nhận sự kiện của một lần chạy. api cài nó bằng SSE; test cài bằng slice.
// Các phương thức được gọi tuần tự từ một goroutine.
type Sink interface {
	Started(stmt int, sql string)
	Columns(stmt int, cols []driver.Column)
	Page(stmt int, n int, page *driver.Page) // n đếm từ 0 trong mỗi câu
	Notice(n driver.Notice)
	Done(stmt int, tag string, rows int64, elapsed time.Duration)
	Error(stmt int, err error)
	CatalogChanged(objs []catalog.ObjRef)
	Finished()
}

// Session là một kết nối đang mở và trạng thái của nó.
type Session struct {
	ID        string
	ProfileID string

	mu      sync.Mutex
	conn    driver.Conn
	state   State
	mode    TxMode
	cat     *catalog.Catalog
	cancel  context.CancelFunc // của lần chạy hiện tại
	lastUse time.Time
	store   store.Store
}

// Manager giữ mọi Session.
type Manager struct {
	store   store.Store
	dataDir string
	idle    time.Duration // đóng phiên không dùng quá lâu; mặc định 30 phút

	mu       sync.Mutex
	sessions map[string]*Session
}

// NewManager tạo Manager. (Viết sẵn.)
func NewManager(st store.Store, dataDir string, idle time.Duration) *Manager {
	if idle == 0 {
		idle = 30 * time.Minute
	}
	return &Manager{store: st, dataDir: dataDir, idle: idle, sessions: map[string]*Session{}}
}

// Open mở phiên cho một hồ sơ kết nối.
//
// TODO(Quân): Manager.Open
//
// Làm gì: store.Profile → giải mã mật khẩu → driver.Open(ctx, "postgres", cfg) →
// tạo Session (ID ngẫu nhiên 16 byte hex) → nạp catalog: LoadCache trước, rồi
// Fingerprint, khác thì Introspect trong goroutine nền (app không phải chờ).
//
// Nhận: ctx, profileID. Trả: *Session.
//
// Luồng: api POST /v1/sessions → Open → trả session_id, server_version, tx_mode.
//
// Lỗi phải bắt: hồ sơ không có; sai mật khẩu (DBError 28P01) → trả nguyên để app
// hiện đúng câu; hết giờ kết nối; hồ sơ ReadOnly → SET default_transaction_read_only
// = on ngay sau khi mở.
//
// Hiệu năng: localhost < 50 ms tính tới lúc trả (không chờ introspection).
//
// Đọc:
//   - Learning Go 2nd Ed (Bodner), Ch14 “The Context”, mục Timers và Cancellation.
//   - PostgreSQL docs, Ch20 “Server Configuration”, default_transaction_read_only (số
//     chương cần kiểm lại).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không chờ Introspect xong mới trả phiên?
//     Đáp:
//  2. [bug] default_transaction_read_only có chặn được người dùng gõ
//     "SET default_transaction_read_only = off" không? Vậy ReadOnly bảo vệ tới đâu?
//     Đáp:
func (m *Manager) Open(ctx context.Context, profileID string) (*Session, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Get trả phiên theo ID, cập nhật lastUse.
//
// TODO(Quân): Manager.Get
func (m *Manager) Get(id string) (*Session, bool) {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return nil, false
}

// Close đóng một phiên: hủy lần chạy đang dở, ROLLBACK nếu đang trong giao dịch,
// đóng kết nối, xóa khỏi map.
//
// TODO(Quân): Manager.Close
//
// Câu hỏi (dễ → khó):
//  1. [bug] Đóng phiên khi đang InTx mà không ROLLBACK, chỉ đóng socket. Postgres làm
//     gì với giao dịch đó? Có hại gì không?
//     Đáp:
func (m *Manager) Close(id string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// ReapIdle đóng các phiên không dùng quá m.idle. Gọi định kỳ từ main.
//
// TODO(Quân): Manager.ReapIdle
//
// Làm gì: dưới khóa, gom các phiên Idle quá hạn; NGOÀI khóa mới gọi Close (Close
// chạm mạng, không giữ khóa của Manager khi chạm mạng). Phiên InTx không đóng tự động,
// chỉ cảnh báo qua sự kiện (người dùng có thể đang dở việc).
//
// Câu hỏi (dễ → khó):
//  1. [hiệu năng] Vì sao không gọi Close khi đang giữ m.mu?
//     Đáp:
func (m *Manager) ReapIdle(now time.Time) int {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return 0
}

// Run chạy các câu trong req, đẩy sự kiện vào sink. Chặn tới khi xong hoặc bị hủy.
//
// TODO(Quân): Session.Run
//
// Làm gì:
//  1. Đổi state Idle/InTx → Running (đang Running → trả ErrBusy). Tạo ctx con và
//     lưu cancel.
//  2. Manual mà chưa trong giao dịch → BEGIN trước câu đầu.
//  3. Mỗi câu: Started → conn.Query(sql, nil, pageSize) → Columns → vòng Next →
//     Page → Done. Lỗi → Error; dừng nếu !ContinueOnError.
//  4. Không lỗi và câu là DDL → AffectedObjects → Refresh → CatalogChanged.
//  5. AppendHistory (mỗi câu một dòng). Notices → Notice.
//  6. Về Idle (auto) hoặc InTx / TxFailed (manual theo conn.TxStatus). Finished.
//
// Nhận: ctx, req, sink. Trả: lỗi (chỉ lỗi của chính Run, lỗi SQL đi qua sink).
//
// Lỗi phải bắt: ctx của api bị hủy vì app ngắt SSE → vẫn chạy nốt? (chọn: hủy truy
// vấn, ghi lịch sử "canceled"); conn hỏng (broken) → state Closed, báo app mở lại.
//
// Hiệu năng: không giữ quá 2 trang trong bộ nhớ mỗi lần chạy (trang đã đẩy cho sink
// thì sink giữ — api giữ cho GET /pages/{n}, xem api/run.go).
//
// Đọc:
//   - PostgreSQL 14 Internals (Rogov), Ch16 “Query Execution Stages”, §16.3.4
//     Getting the Results → lấy theo trang bằng Execute có giới hạn dòng (số mục con
//     cần kiểm lại).
//   - Learning Go 2nd Ed (Bodner), Ch12 “Concurrency in Go”, mục Backpressure.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Câu 2 trong 3 câu lỗi, chế độ Manual. Trạng thái phiên sau đó là gì?
//     Câu 3 có chạy được không, vì sao?
//     Đáp:
//  2. [hiệu năng] App đọc SSE chậm (mạng chậm không có, nhưng UI bị treo). Sink.Page
//     chặn thì Run chặn, Postgres giữ portal mở. Vì sao như vậy lại là điều ta muốn?
//     Đáp:
//  3. [bug] Run đang chạy, Close được gọi từ goroutine khác. Liệt kê các cuộc đua dữ
//     liệu có thể có và cách khóa.
//     Đáp:
func (s *Session) Run(ctx context.Context, req RunRequest, sink Sink) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Cancel hủy lần chạy hiện tại: gọi cancel của ctx và conn.Cancel (CancelRequest trên
// kết nối mới). Không có gì đang chạy → không làm gì.
//
// TODO(Quân): Session.Cancel
//
// Đọc:
//   - PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.2.8 Canceling Requests
//     in Progress.
//
// Câu hỏi (dễ → khó):
//  1. [bug] CancelRequest tới server đúng lúc câu đã xong và câu tiếp theo vừa bắt
//     đầu. Câu nào bị hủy? Engine chống thế nào?
//     Đáp:
func (s *Session) Cancel() error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// SetTxMode đổi Auto/Manual. Đang InTx mà đổi sang Auto → lỗi (phải Commit hoặc
// Rollback trước), như DataGrip hỏi người dùng.
//
// TODO(Quân): Session.SetTxMode
func (s *Session) SetTxMode(mode TxMode) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Commit kết thúc giao dịch hiện tại. Không trong giao dịch → không làm gì.
//
// TODO(Quân): Session.Commit
func (s *Session) Commit(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Rollback hủy giao dịch hiện tại (cả khi TxFailed).
//
// TODO(Quân): Session.Rollback
func (s *Session) Rollback(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// State trả trạng thái hiện tại. (Viết sẵn.)
func (s *Session) State() State {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.state
}

// Catalog trả catalog hiện có (có thể nil khi chưa nạp xong). (Viết sẵn.)
func (s *Session) Catalog() *catalog.Catalog {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.cat
}
