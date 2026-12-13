// Package driver là ranh giới giữa engine và từng loại CSDL.
//
// Engine chỉ nói chuyện qua các interface ở đây. Bản Postgres tự viết nằm ở
// pgwire/; muốn đổi sang pgx hay thêm MySQL (việc làm sau S7) thì viết thêm một
// Driver, không sửa session/ hay api/.
//
// Tệp này là phần nối dây, viết đầy đủ; không có hàm để trống.
//
// Luồng:
//
//	session.Manager.Open ─▶ driver.Open("postgres", cfg) ─▶ pgwire.Connect
//	session.Session.Run  ─▶ Conn.Query(sql, pageSize)    ─▶ Cursor.Next … Next ─▶ Close
//	                      └▶ Conn.Exec(script)           (nhiều câu, không chia trang)
//	session.Session.Cancel ─▶ Conn.Cancel                (kết nối MỚI, xem pgwire/cancel.go)
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Vì sao Cursor trả từng trang (Next) thay vì một kênh (chan Row)?
//     Gợi ý: ai quyết định khi nào lấy trang tiếp, và chuyện gì xảy ra khi lưới
//     phía Rust không cuộn nữa.
//     Đáp:
//  2. [phương pháp] Value giữ dạng text của Postgres ([]byte) chứ không đổi sang
//     int64, time.Time… Được gì, mất gì? Khi nào nên chuyển sang định dạng nhị phân?
//     Đáp:
package driver

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"sync"
	"time"
)

// Config là thông tin để mở một kết nối. Mật khẩu đã được giải mã từ store.
type Config struct {
	Host           string
	Port           int
	User           string
	Password       string
	Database       string
	SSLMode        string            // "disable", "prefer", "require" (TLS là việc làm sau S8)
	AppName        string            // gửi lên server làm application_name
	ConnectTimeout time.Duration     // 0 = 10 s
	Params         map[string]string // tham số startup khác, ví dụ "options"
}

// Addr trả "host:port".
func (c Config) Addr() string { return fmt.Sprintf("%s:%d", c.Host, c.Port) }

// Column mô tả một cột kết quả (từ RowDescription của Postgres).
type Column struct {
	Name     string `json:"name"`
	TypeOID  uint32 `json:"type_oid"`
	TypeName string `json:"type_name"`
	TableOID uint32 `json:"table_oid,omitempty"` // 0 nếu cột không đến thẳng từ bảng
	TableCol int16  `json:"table_col,omitempty"` // số thứ tự cột trong bảng (attnum)
	Size     int16  `json:"size"`                // typlen; -1 là độ dài thay đổi
}

// Value là một ô: Null hoặc dạng text đúng như server gửi.
type Value struct {
	Null bool
	Text []byte
}

// Page là một trang kết quả theo hàng. api/batch.go đổi sang lô theo cột (DBCB).
type Page struct {
	Rows [][]Value
}

// Result là kết quả một câu khi chạy cả kịch bản (Exec).
type Result struct {
	Columns []Column
	Rows    [][]Value
	Tag     string // CommandComplete, ví dụ "UPDATE 3"
}

// TxStatus là trạng thái giao dịch, lấy từ ReadyForQuery.
type TxStatus byte

const (
	TxIdle   TxStatus = 'I' // không trong giao dịch
	TxActive TxStatus = 'T' // trong khối BEGIN
	TxFailed TxStatus = 'E' // giao dịch hỏng, chỉ còn ROLLBACK
)

// Notice là thông báo không phải lỗi (NOTICE, WARNING) server gửi kèm.
type Notice struct {
	Severity string `json:"severity"`
	Message  string `json:"message"`
}

// Conn là một kết nối. Không an toàn khi gọi đồng thời, trừ Cancel và Close.
type Conn interface {
	// Exec chạy một chuỗi có thể nhiều câu (simple query), lấy hết kết quả.
	Exec(ctx context.Context, sql string) ([]Result, error)
	// Query chạy một câu, trả Cursor lấy từng trang tối đa pageSize dòng.
	Query(ctx context.Context, sql string, args []Value, pageSize int) (Cursor, error)
	// Cancel xin server hủy câu đang chạy. Không chờ câu đó dừng.
	Cancel(ctx context.Context) error
	// TxStatus là trạng thái sau ReadyForQuery gần nhất.
	TxStatus() TxStatus
	// Notices lấy và xóa các notice đã nhận.
	Notices() []Notice
	// ServerParams là các ParameterStatus (server_version, TimeZone…).
	ServerParams() map[string]string
	Close() error
}

// Cursor đọc từng trang của một câu truy vấn.
type Cursor interface {
	Columns() []Column
	// Next trả trang kế tiếp. done=true khi đã hết dòng (trang cuối có thể rỗng).
	Next(ctx context.Context) (page *Page, done bool, err error)
	// Tag là CommandComplete, có sau khi done.
	Tag() string
	Close() error
}

// Driver mở kết nối cho một loại CSDL.
type Driver interface {
	Name() string
	Open(ctx context.Context, cfg Config) (Conn, error)
}

// DBError là lỗi do server trả (ErrorResponse), giữ đủ trường để app chỉ đúng chỗ.
type DBError struct {
	Severity string `json:"severity"`
	Code     string `json:"code"` // SQLSTATE, ví dụ "42P01" bảng không tồn tại
	Message  string `json:"message"`
	Detail   string `json:"detail,omitempty"`
	Hint     string `json:"hint,omitempty"`
	Position int    `json:"position,omitempty"` // vị trí ký tự (bắt đầu từ 1) trong câu SQL, 0 nếu không có
}

func (e *DBError) Error() string {
	return fmt.Sprintf("%s %s: %s", e.Severity, e.Code, e.Message)
}

// ErrCanceled báo câu bị hủy theo yêu cầu (SQLSTATE 57014 hoặc ctx hủy).
var ErrCanceled = errors.New("truy vấn đã bị hủy")

var (
	mu      sync.RWMutex
	drivers = map[string]Driver{}
)

// Register thêm một driver. Gọi trong init() của package driver đó.
func Register(d Driver) {
	mu.Lock()
	defer mu.Unlock()
	drivers[d.Name()] = d
}

// Open mở kết nối bằng driver tên name.
func Open(ctx context.Context, name string, cfg Config) (Conn, error) {
	mu.RLock()
	d, ok := drivers[name]
	mu.RUnlock()
	if !ok {
		return nil, fmt.Errorf("driver %q chưa đăng ký (có: %v)", name, Names())
	}
	if cfg.ConnectTimeout == 0 {
		cfg.ConnectTimeout = 10 * time.Second
	}
	return d.Open(ctx, cfg)
}

// Names liệt kê driver đã đăng ký.
func Names() []string {
	mu.RLock()
	defer mu.RUnlock()
	out := make([]string, 0, len(drivers))
	for n := range drivers {
		out = append(out, n)
	}
	sort.Strings(out)
	return out
}
