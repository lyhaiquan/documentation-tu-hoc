// Package ouro là client của dịch vụ ouro-db trong Ouroboros. ĐỀ XUẤT MỚI: dịch vụ
// ouro-db chưa có trong ouroboros-SPEC.md; hợp đồng ở ../../docs/ouro-db-de-xuat.md.
//
// Hai đường đi tách nhau:
//   - Mặt điều khiển (HTTP qua Gateway của Ouroboros): đăng nhập IAM, tạo database,
//     xem trạng thái, lấy thông tin đăng nhập, backup.
//   - Mặt dữ liệu (giao thức Postgres v3): engine nối TCP tới dbc-pool (C) ở cổng
//     6432; dbc-pool đọc tên database trong StartupMessage và chuyển tới đúng
//     container Postgres. Gateway HTTP không chở được giao thức Postgres.
//
// Luồng tạo database tới chạy truy vấn:
//
//	app ─POST /v1/ouro/databases─▶ engine ─▶ Client.CreateDatabase (khóa idempotency)
//	   ─▶ Gateway ─▶ Database API: Saga (Quota.Reserve → Compute tạo container postgres
//	      → khởi tạo role SCRAM → đăng ký tuyến ở dbc-pool → READY)
//	engine ─▶ WaitReady (backoff + jitter) ─▶ Credentials ─▶ ToConfig ─▶ store.SaveProfile
//	app ─POST /v1/sessions─▶ pgwire.Connect(pool:6432, database="<project>__<db>")
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Vì sao tạo database là một Saga chứ không phải một transaction?
//     Bước bù của từng bước là gì?
//     Đáp:
//  2. [bug] Mạng đứt ngay sau khi gửi POST /v1/databases. Engine gửi lại. Không có
//     khóa idempotency thì có bao nhiêu database được tạo?
//     Đáp:
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch4 “Managing transactions with sagas”,
//     §4.2.2 Orchestration-based sagas.
//   - Microservices Patterns (Richardson), Ch8 “External API patterns”, §8.2 The API
//     gateway pattern.
//   - Microservices Patterns (Richardson), Ch3 “Interprocess communication”, mục
//     Handling partial failure using the Circuit breaker pattern (số mục cần kiểm lại).
package ouro

import (
	"context"
	"net/http"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// DBState theo vòng đời trong docs/so-do-trang-thai.md (phần ouro-db).
type DBState string

const (
	DBPending      DBState = "PENDING"
	DBProvisioning DBState = "PROVISIONING"
	DBReady        DBState = "READY"
	DBFailed       DBState = "FAILED"
	DBDeleting     DBState = "DELETING"
)

// Database là một database do ouro-db quản lý.
type Database struct {
	ID        string    `json:"id"`
	Project   string    `json:"project"`
	Name      string    `json:"name"`
	Engine    string    `json:"engine"`  // "postgres"
	Version   string    `json:"version"` // "16"
	Size      string    `json:"size"`    // "small" | "medium"
	State     DBState   `json:"state"`
	Endpoint  string    `json:"endpoint,omitempty"` // "pool.ouro.local:6432", có khi READY
	DBName    string    `json:"db_name,omitempty"`  // "<project>__<name>", tên để dbc-pool định tuyến
	Error     string    `json:"error,omitempty"`
	CreatedAt time.Time `json:"created_at"`
}

// CreateRequest là thân POST /v1/databases.
type CreateRequest struct {
	Name    string `json:"name"`
	Version string `json:"version,omitempty"`
	Size    string `json:"size,omitempty"`
}

// Credentials là user và mật khẩu (SCRAM ở phía server) do ouro-db cấp.
type Credentials struct {
	User     string    `json:"user"`
	Password string    `json:"password"`
	Expires  time.Time `json:"expires,omitempty"`
}

// Client gọi Gateway của Ouroboros.
type Client struct {
	Base  string // "https://gw.ouro.local"
	HTTP  *http.Client
	token string // token IAM, chỉ giữ trong bộ nhớ
}

// Login đăng nhập IAM (POST /v1/login) và giữ token.
//
// TODO(Quân): Client.Login
//
// Làm gì: gửi {"email","password"}; 200 → lưu token; 401 → ErrUnauthorized. Không ghi
// token ra đĩa hay log.
//
// Đọc:
//   - ouroboros-SPEC.md, mục Sáu service › IAM / tenant (trong repo).
//
// Câu hỏi (dễ → khó):
//  1. [phương pháp] Token hết hạn giữa lúc WaitReady. Ai làm mới, và làm sao không
//     bắt người dùng đăng nhập lại?
//     Đáp:
func (c *Client) Login(ctx context.Context, email, password string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// ListDatabases gọi GET /v1/databases.
//
// TODO(Quân): Client.ListDatabases
func (c *Client) ListDatabases(ctx context.Context) ([]Database, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// CreateDatabase gọi POST /v1/databases với header Idempotency-Key.
//
// TODO(Quân): Client.CreateDatabase
//
// Làm gì: idemKey do người gọi sinh MỘT lần cho một ý định tạo (UUID ngẫu nhiên) và
// dùng lại khi gửi lại. 201 hoặc 200 (đã có với cùng khóa) → Database ở PENDING.
// 409 (trùng tên, khác khóa) → ErrExists. 429 → đọc Retry-After.
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch3, mục về idempotent message handling
//     (số mục cần kiểm lại).
//
// Câu hỏi (dễ → khó):
//  1. [bug] Sinh khóa idempotency mới mỗi lần gửi lại thì khóa còn tác dụng gì?
//     Đáp:
func (c *Client) CreateDatabase(ctx context.Context, req CreateRequest, idemKey string) (Database, error) {
	return Database{}, todo.ErrNotImplemented // TODO(Quân)
}

// WaitReady hỏi GET /v1/databases/{id} tới khi READY hoặc FAILED hoặc ctx hết giờ.
//
// TODO(Quân): Client.WaitReady
//
// Làm gì: backoff mũ 500 ms → tối đa 10 s, cộng jitter ngẫu nhiên ±20%; gọi
// progress(state) mỗi lần trạng thái đổi (api đẩy qua SSE cho app). FAILED → trả lỗi
// kèm Database.Error.
//
// Hiệu năng: tạo một database thường 10–60 s (kéo image, initdb). Không hỏi dồn dập.
//
// Đọc:
//   - Designing Data-Intensive Applications (Kleppmann), Ch8 “The Trouble with
//     Distributed Systems”, mục Timeouts and Unbounded Delays.
//   - Microservices Patterns (Richardson), Ch11 “Developing production-ready
//     services” (số mục con cần kiểm lại).
//
// Câu hỏi (dễ → khó):
//  1. [phương pháp] Vì sao cần jitter khi 100 client cùng chờ?
//     Đáp:
func (c *Client) WaitReady(ctx context.Context, id string, progress func(DBState)) (Database, error) {
	return Database{}, todo.ErrNotImplemented // TODO(Quân)
}

// Credentials gọi POST /v1/databases/{id}/credentials (cấp mới hoặc xoay mật khẩu).
//
// TODO(Quân): Client.Credentials
func (c *Client) Credentials(ctx context.Context, id string) (Credentials, error) {
	return Credentials{}, todo.ErrNotImplemented // TODO(Quân)
}

// ToConfig đổi Database + Credentials thành driver.Config để mở kết nối qua dbc-pool.
//
// TODO(Quân): ToConfig
//
// Làm gì: tách host:port từ Endpoint; Database = DBName (không phải Name — dbc-pool
// định tuyến theo "<project>__<name>"); SSLMode "prefer" khi pgwire chưa có TLS
// (việc làm sau S8), đổi sang "require" khi có, vì mật khẩu đi qua mạng (rủi ro ghi
// trong README); application_name "dbc-engine".
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao không đưa người dùng thẳng tới IP container Postgres mà phải qua
//     dbc-pool?
//     Đáp:
func ToConfig(db Database, cr Credentials) (driver.Config, error) {
	return driver.Config{}, todo.ErrNotImplemented // TODO(Quân)
}
