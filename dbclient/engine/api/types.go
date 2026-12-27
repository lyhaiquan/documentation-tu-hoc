// Package api là hợp đồng giữa dbc-engine (Go) và dbc-app (Rust): HTTP/JSON cho lệnh,
// SSE cho sự kiện của một lần chạy, lô nhị phân theo cột (DBCB) cho dữ liệu lưới.
// Đặc tả đầy đủ ở ../../api/HOP-DONG.md; mẫu JSON ở ../../api/fixtures/ (test cả hai
// phía cùng đọc). Kiểu ở tệp này viết đủ; đổi gì ở đây phải đổi HOP-DONG.md, fixtures
// và crate proto bên Rust trong CÙNG một commit.
//
// Luồng:
//
//	app ─POST /v1/sessions─▶ engine ─▶ session.Open
//	app ─POST /v1/sessions/{sid}/runs─▶ run_id
//	app ─GET /v1/runs/{rid}/events (SSE)─▶ started, columns, page{n}, done, error, finished
//	app ─GET /v1/runs/{rid}/pages/{n}─▶ application/x-dbcb (lưới giải mã thẳng)
//	app ─POST /v1/runs/{rid}/cancel─▶ session.Cancel
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Vì sao sự kiện đi SSE còn dữ liệu trang đi GET riêng, không nhét
//     dòng vào SSE? (gợi ý: SSE là text UTF-8, base64 tốn 33%; GET cho phép app chỉ
//     lấy trang đang hiện)
//     Đáp:
//  2. [phương pháp] So với CloudBeaver (GraphQL + WebSocket, KHAO-SAT D3): mình bỏ
//     GraphQL được gì, mất gì?
//     Đáp:
//  3. [bug] Engine nghe 127.0.0.1 nhưng một trang web độc trên máy gửi fetch tới
//     127.0.0.1:47800. Token chống được gì? Còn kiểm tra Origin/Host thì sao (DNS
//     rebinding)?
//     Đáp:
//
// Đọc:
//   - High Performance Browser Networking (Grigorik), Ch16 “Server-Sent Events”, mục
//     Event Stream Protocol.
//   - Microservices Patterns (Richardson), Ch3 “Interprocess communication in a
//     microservice architecture”, mục về định nghĩa API và tiến hóa API (số mục con
//     cần kiểm lại).
//   - Designing Data-Intensive Applications (Kleppmann), Ch4 “Encoding and
//     Evolution”, mục Modes of Dataflow › Dataflow Through Services: REST and RPC.
package api

import (
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/catalog"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
)

// Version của hợp đồng. Tăng khi đổi không tương thích.
const Version = "1"

// ContentTypeBatch là kiểu nội dung của lô DBCB.
const ContentTypeBatch = "application/x-dbcb"

// Health trả ở GET /v1/health (không cần token).
type Health struct {
	API     string   `json:"api"`
	Engine  string   `json:"engine"`
	Drivers []string `json:"drivers"`
}

// Error là thân của mọi phản hồi lỗi (4xx, 5xx).
type Error struct {
	Code    string          `json:"code"` // "bad_request", "unauthorized", "not_found", "busy", "gone", "db_error", "not_implemented", "internal" (HOP-DONG.md mục 2)
	Message string          `json:"message"`
	DB      *driver.DBError `json:"db,omitempty"` // khi Code = db_error: SQLSTATE, vị trí…
}

// ConnectionIn là thân POST /v1/connections (tạo hoặc sửa). Mật khẩu chỉ đi vào,
// không bao giờ đi ra.
type ConnectionIn struct {
	ID       string            `json:"id,omitempty"` // rỗng = tạo mới
	Name     string            `json:"name"`
	Driver   string            `json:"driver"`
	Host     string            `json:"host"`
	Port     int               `json:"port"`
	Database string            `json:"database"`
	User     string            `json:"user"`
	Password *string           `json:"password,omitempty"` // nil = giữ mật khẩu cũ
	SSLMode  string            `json:"ssl_mode,omitempty"`
	Params   map[string]string `json:"params,omitempty"`
	Color    string            `json:"color,omitempty"`
	ReadOnly bool              `json:"read_only,omitempty"`
}

// Connection là hồ sơ trả ra (không có mật khẩu).
type Connection struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Driver      string    `json:"driver"`
	Host        string    `json:"host"`
	Port        int       `json:"port"`
	Database    string    `json:"database"`
	User        string    `json:"user"`
	HasPassword bool      `json:"has_password"`
	Color       string    `json:"color,omitempty"`
	ReadOnly    bool      `json:"read_only,omitempty"`
	Source      string    `json:"source"` // "local" | "ouro-db"
	CreatedAt   time.Time `json:"created_at"`
}

// SessionIn là thân POST /v1/sessions.
type SessionIn struct {
	ConnectionID string `json:"connection_id"`
}

// SessionOut trả về sau khi mở phiên.
type SessionOut struct {
	SessionID     string `json:"session_id"`
	ServerVersion string `json:"server_version"`
	TxMode        string `json:"tx_mode"` // "auto" | "manual"
	State         string `json:"state"`
}

// RunIn là thân POST /v1/sessions/{sid}/runs.
type RunIn struct {
	Statements      []string `json:"statements"`
	PageSize        int      `json:"page_size,omitempty"` // 0 = 500
	ContinueOnError bool     `json:"continue_on_error,omitempty"`
}

// RunOut trả run_id; app mở SSE ngay sau đó.
type RunOut struct {
	RunID string `json:"run_id"`
}

// TxIn là thân POST /v1/sessions/{sid}/tx.
type TxIn struct {
	Action string `json:"action"`         // "commit" | "rollback" | "mode"
	Mode   string `json:"mode,omitempty"` // khi action = "mode"
}

// Event là một sự kiện SSE. Trường "event:" của SSE = Type; "data:" = JSON của Event.
// Mỗi sự kiện có Seq tăng dần trong một lần chạy, dùng làm "id:" của SSE để app nối
// lại bằng Last-Event-ID nếu mất kết nối.
type Event struct {
	Seq  int64  `json:"seq"`
	Type string `json:"type"` // started|columns|page|notice|done|error|catalog_changed|finished
	Stmt int    `json:"stmt"`

	SQL       string           `json:"sql,omitempty"`        // started
	Columns   []driver.Column  `json:"columns,omitempty"`    // columns
	Page      int              `json:"page,omitempty"`       // page: số trang, lấy bằng GET /pages/{n}
	PageRows  int              `json:"page_rows,omitempty"`  // page
	Tag       string           `json:"tag,omitempty"`        // done
	Rows      int64            `json:"rows,omitempty"`       // done
	ElapsedMS int64            `json:"elapsed_ms,omitempty"` // done
	Error     *Error           `json:"error,omitempty"`      // error
	Notice    *driver.Notice   `json:"notice,omitempty"`     // notice
	Objects   []catalog.ObjRef `json:"objects,omitempty"`    // catalog_changed
	TxStatus  string           `json:"tx_status,omitempty"`  // finished: "I"|"T"|"E"
}

// HistoryOut là một dòng của GET /v1/history.
type HistoryOut struct {
	ID           int64     `json:"id"`
	ConnectionID string    `json:"connection_id"`
	SQL          string    `json:"sql"`
	StartedAt    time.Time `json:"started_at"`
	DurationMS   int64     `json:"duration_ms"`
	Rows         int64     `json:"rows"`
	Error        string    `json:"error,omitempty"`
}
