// Package store giữ dữ liệu cục bộ của engine: hồ sơ kết nối, lịch sử truy vấn,
// snippet. Mật khẩu được mã hóa riêng (secrets.go). Thiết kế bảng ở docs/csdl.md.
//
// Bản lõi dùng tệp (JSONL cho lịch sử, JSON cho hồ sơ), không cần cgo. Chuyển sang
// SQLite là điểm Quân cần quyết (KE-HOACH, điểm 3); interface Store giữ nguyên.
//
// Luồng:
//
//	api POST /v1/connections ─▶ Store.SaveProfile (mật khẩu ─▶ secrets.Seal)
//	session.Open ─▶ Store.Profile(id) ─▶ secrets.Open ─▶ driver.Config
//	session.Run xong ─▶ Store.AppendHistory (chạy nền)
//	app tìm lịch sử ─▶ api GET /v1/history?q= ─▶ Store.SearchHistory
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Lịch sử chỉ thêm (append-only). So JSONL với SQLite khi có 1 triệu
//     dòng và người dùng gõ tìm kiếm: mỗi cách tốn gì?
//     Đáp:
//  2. [bug] Lưu lịch sử có cả câu "ALTER USER x PASSWORD 'bí mật'". Nên làm gì?
//     Đáp:
//
// Đọc:
//   - Designing Data-Intensive Applications (Kleppmann), Ch3 “Storage and Retrieval”,
//     mục Data Structures That Power Your Database (log append-only, chỉ mục băm).
//   - Database Internals (Petrov), Ch1 “Introduction and Overview”, mục Column- Versus
//     Row-Oriented DBMS và Data Files and Index Files.
package store

import (
	"time"
)

// Profile là một hồ sơ kết nối. Mật khẩu KHÔNG nằm ở đây mà ở SealedPassword.
type Profile struct {
	ID             string            `json:"id"`
	Name           string            `json:"name"`
	Driver         string            `json:"driver"` // "postgres"
	Host           string            `json:"host"`
	Port           int               `json:"port"`
	Database       string            `json:"database"`
	User           string            `json:"user"`
	SealedPassword []byte            `json:"sealed_password,omitempty"`
	SSLMode        string            `json:"ssl_mode,omitempty"`
	Params         map[string]string `json:"params,omitempty"`
	Color          string            `json:"color,omitempty"`     // tô màu kết nối production như DataGrip
	ReadOnly       bool              `json:"read_only,omitempty"` // chặn câu ghi
	Source         string            `json:"source,omitempty"`    // "local" hoặc "ouro-db"
	CreatedAt      time.Time         `json:"created_at"`
}

// HistoryEntry là một lần chạy truy vấn.
type HistoryEntry struct {
	ID        int64     `json:"id"`
	ProfileID string    `json:"profile_id"`
	SQL       string    `json:"sql"`
	StartedAt time.Time `json:"started_at"`
	Duration  int64     `json:"duration_ms"`
	Rows      int64     `json:"rows"`
	Error     string    `json:"error,omitempty"`
}

// Snippet là một đoạn SQL lưu sẵn (live template kiểu DataGrip, bản đơn giản).
type Snippet struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Body string `json:"body"`
}

// Store là kho dữ liệu cục bộ. Mọi phương thức an toàn khi gọi đồng thời.
type Store interface {
	Profiles() ([]Profile, error)
	Profile(id string) (Profile, error)
	SaveProfile(p Profile) error
	DeleteProfile(id string) error

	AppendHistory(e HistoryEntry) (int64, error)
	SearchHistory(profileID, q string, limit int) ([]HistoryEntry, error)

	Snippets() ([]Snippet, error)
	SaveSnippet(s Snippet) error

	Close() error
}
