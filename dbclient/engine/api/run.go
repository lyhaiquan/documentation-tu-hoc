package api

import (
	"sync"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/catalog"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// run là một lần chạy: cài session.Sink, giữ sự kiện để SSE gửi (và gửi lại khi nối
// lại), giữ các trang đã mã hóa DBCB để GET /pages/{n} trả.
//
// Giới hạn bộ nhớ: giữ tối đa maxPages trang gần nhất của mỗi câu; trang cũ hơn bị bỏ
// và GET trả 410 Gone (app phải chạy lại hoặc cuộn lên trong phạm vi còn giữ). Đây là
// chỗ khác DataGrip (DataGrip giữ kết quả phía client); ghi rõ trong HOP-DONG.md.
type run struct {
	id   string
	sid  string
	done chan struct{}

	mu     sync.Mutex
	cond   *sync.Cond // báo cho SSE khi có sự kiện mới
	events []Event
	pages  map[[2]int][]byte // (stmt, n) → lô DBCB
	ncols  map[int]int
}

const maxPages = 20

func newRun(id, sid string) *run {
	r := &run{id: id, sid: sid, done: make(chan struct{}), pages: map[[2]int][]byte{}, ncols: map[int]int{}}
	r.cond = sync.NewCond(&r.mu)
	return r
}

// push thêm sự kiện với Seq tăng dần và đánh thức SSE. (Viết sẵn.)
func (r *run) push(ev Event) {
	r.mu.Lock()
	ev.Seq = int64(len(r.events) + 1)
	r.events = append(r.events, ev)
	r.mu.Unlock()
	r.cond.Broadcast()
}

func (r *run) Started(stmt int, sql string) { r.push(Event{Type: "started", Stmt: stmt, SQL: sql}) }
func (r *run) Columns(stmt int, cols []driver.Column) {
	r.mu.Lock()
	r.ncols[stmt] = len(cols)
	r.mu.Unlock()
	r.push(Event{Type: "columns", Stmt: stmt, Columns: cols})
}
func (r *run) Notice(n driver.Notice) { r.push(Event{Type: "notice", Notice: &n}) }
func (r *run) Done(stmt int, tag string, rows int64, el time.Duration) {
	r.push(Event{Type: "done", Stmt: stmt, Tag: tag, Rows: rows, ElapsedMS: el.Milliseconds()})
}
func (r *run) CatalogChanged(objs []catalog.ObjRef) {
	r.push(Event{Type: "catalog_changed", Objects: objs})
}

// Page mã hóa trang thành DBCB, lưu, bỏ trang cũ quá maxPages, rồi đẩy sự kiện "page".
//
// TODO(Quân): run.Page
//
// Câu hỏi (dễ → khó):
//  1. [hiệu năng] Mã hóa trong goroutine của Session.Run làm chậm việc đọc Postgres.
//     Có nên mã hóa lười khi GET /pages/{n} tới không? Đổi lại phải giữ gì?
//     Đáp:
func (r *run) Page(stmt, n int, page *driver.Page) {
	_ = todo.ErrNotImplemented // TODO(Quân)
}

// Error đổi lỗi thành Error (DBError giữ nguyên SQLSTATE) rồi đẩy sự kiện.
//
// TODO(Quân): run.Error
func (r *run) Error(stmt int, err error) {
	_ = todo.ErrNotImplemented // TODO(Quân)
}

// Finished đẩy "finished" kèm TxStatus và đóng r.done.
//
// TODO(Quân): run.Finished
func (r *run) Finished() {
	_ = todo.ErrNotImplemented // TODO(Quân)
}
