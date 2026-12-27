package session

import (
	"context"
	"fmt"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/catalog"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

// recSink ghi lại sự kiện dạng chuỗi để so.
type recSink struct{ ev []string }

func (r *recSink) Started(i int, sql string) { r.ev = append(r.ev, fmt.Sprintf("started %d", i)) }
func (r *recSink) Columns(i int, c []driver.Column) {
	r.ev = append(r.ev, fmt.Sprintf("columns %d %d", i, len(c)))
}
func (r *recSink) Page(i, n int, p *driver.Page) {
	r.ev = append(r.ev, fmt.Sprintf("page %d %d %d", i, n, len(p.Rows)))
}
func (r *recSink) Notice(n driver.Notice) { r.ev = append(r.ev, "notice") }
func (r *recSink) Done(i int, tag string, rows int64, _ time.Duration) {
	r.ev = append(r.ev, fmt.Sprintf("done %d %s", i, tag))
}
func (r *recSink) Error(i int, err error) { r.ev = append(r.ev, fmt.Sprintf("error %d", i)) }
func (r *recSink) CatalogChanged(o []catalog.ObjRef) {
	r.ev = append(r.ev, fmt.Sprintf("catalog %d", len(o)))
}
func (r *recSink) Finished() { r.ev = append(r.ev, "finished") }

func TestReapIdle(t *testing.T) {
	todotest.Requires(t, "session:Manager.ReapIdle", "session:Manager.Close")
	m := NewManager(nil, t.TempDir(), time.Minute)
	now := time.Now()
	m.sessions["cu"] = &Session{ID: "cu", state: StateIdle, lastUse: now.Add(-2 * time.Minute)}
	m.sessions["moi"] = &Session{ID: "moi", state: StateIdle, lastUse: now}
	m.sessions["tx"] = &Session{ID: "tx", state: StateInTx, lastUse: now.Add(-2 * time.Hour)}
	if n := m.ReapIdle(now); n != 1 {
		t.Errorf("muốn đóng 1 phiên, được %d", n)
	}
	if _, ok := m.sessions["tx"]; !ok {
		t.Error("phiên đang trong giao dịch không được tự đóng")
	}
}

// TestRunPG: cần Postgres thật và một hồ sơ; chạy 3 câu, câu 2 lỗi, kiểm chuỗi sự kiện.
func TestRunPG(t *testing.T) {
	todotest.Requires(t, "session:Manager.Open", "session:Session.Run")
	if os.Getenv("DBC_PG_DSN") == "" {
		t.Skip("cần DBC_PG_DSN")
	}
	t.Skip("CHƯA LÀM: dựng store giả chứa hồ sơ từ DBC_PG_DSN khi store xong")
	var s *Session
	sink := &recSink{}
	s.Run(context.Background(), RunRequest{Statements: []string{"select 1", "select 1/0", "select 2"}}, sink)
	want := "started 0,columns 0 1,page 0 0 1,done 0 SELECT 1,started 1,error 1,finished"
	if got := strings.Join(sink.ev, ","); got != want {
		t.Errorf("được %s\nmuốn %s", got, want)
	}
}
