// Package catalog nạp cấu trúc CSDL (introspection), giữ trong bộ nhớ và trên đĩa,
// và làm mới từng mảnh khi người dùng chạy DDL.
//
// Ý tưởng lấy từ DataGrip [KHAO-SAT §2]: chỉ nạp schema được chọn, ba mức nạp, làm
// mới từng mảnh (fragment) sau câu lệnh có thể đổi cấu trúc, lưu bản sao xuống đĩa.
//
// Luồng:
//
//	session.Open ─▶ LoadCache(đĩa) ─▶ app có cây ngay (có thể cũ)
//	             └▶ Fingerprint ≠ cache? ─▶ Introspect(level theo ChooseLevel) ─▶ SaveCache
//	session.Run(DDL) ─▶ AffectedObjects(sql) ─▶ Refresh(chỉ các đối tượng đó)
//	api GET /catalog ─▶ Catalog (JSON) ─▶ app: cây explorer + gợi ý code (sqlcore)
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Catalog trong engine là bản sao của pg_catalog. Giống bài toán
//     nào trong DDIA Ch5 “Replication” (Problems with Replication Lag)? Người dùng
//     thấy "đọc dữ liệu cũ" ở đâu trên giao diện?
//     Đáp:
//  2. [phương pháp] Vì sao introspect bằng truy vấn pg_catalog thay vì
//     information_schema? (gợi ý: tốc độ, và information_schema chỉ hiện đối tượng
//     mình có quyền)
//     Đáp:
//
// Đọc:
//   - PostgreSQL 14 Internals (Rogov), Ch1 “Introduction”, §1.1 Data Organization ›
//     System Catalog, Schemas, Relations → pg_class, pg_namespace, pg_attribute.
//   - PostgreSQL 14 Internals (Rogov), Ch4 “Snapshots”, §4.6 System Catalog
//     Snapshots → catalog đọc theo ảnh riêng, khác dữ liệu thường (cần kiểm lại số mục).
//   - Designing Data-Intensive Applications (Kleppmann), Ch5 “Replication”, mục
//     Problems with Replication Lag → bản sao chậm và cách cho người dùng biết.
package catalog

import "time"

// Level là mức nạp, giống DataGrip [KHAO-SAT G7].
type Level int

const (
	Level1 Level = 1 // tên và chữ ký; kiểu cột để "unknown"
	Level2 Level = 2 // mọi thứ trừ mã nguồn hàm, view
	Level3 Level = 3 // tất cả (việc làm sau S5)
)

// SchemaKind phân loại schema để chọn mức nạp.
type SchemaKind int

const (
	KindCurrent SchemaKind = iota // schema đầu của search_path
	KindOther
	KindSystem // pg_catalog, information_schema, pg_toast
)

// Catalog là ảnh cấu trúc một database tại một thời điểm.
type Catalog struct {
	Database    string    `json:"database"`
	ServerVer   string    `json:"server_version"`
	LoadedAt    time.Time `json:"loaded_at"`
	Fingerprint string    `json:"fingerprint"` // xem Fingerprint()
	Schemas     []Schema  `json:"schemas"`
}

// Schema là một namespace.
type Schema struct {
	OID       uint32     `json:"oid"`
	Name      string     `json:"name"`
	Kind      SchemaKind `json:"kind"`
	Level     Level      `json:"level"`
	Tables    []Table    `json:"tables"` // gồm bảng, view, materialized view, bảng ngoài
	Functions []Function `json:"functions"`
}

// TableKind theo pg_class.relkind.
type TableKind string

const (
	RelTable       TableKind = "r"
	RelView        TableKind = "v"
	RelMatView     TableKind = "m"
	RelForeign     TableKind = "f"
	RelPartitioned TableKind = "p"
)

// Table là một quan hệ.
type Table struct {
	OID         uint32       `json:"oid"`
	Name        string       `json:"name"`
	Kind        TableKind    `json:"kind"`
	Columns     []Column     `json:"columns"`
	PrimaryKey  []string     `json:"primary_key,omitempty"`
	Indexes     []Index      `json:"indexes,omitempty"`
	ForeignKeys []ForeignKey `json:"foreign_keys,omitempty"`
	Comment     string       `json:"comment,omitempty"`
	EstRows     int64        `json:"est_rows"`         // pg_class.reltuples, chỉ là ước lượng
	Source      string       `json:"source,omitempty"` // định nghĩa view, chỉ ở Level3
}

// Column là một cột (pg_attribute).
type Column struct {
	Num      int16  `json:"num"` // attnum
	Name     string `json:"name"`
	Type     string `json:"type"` // format_type(atttypid, atttypmod), "unknown" ở Level1
	NotNull  bool   `json:"not_null"`
	Default  string `json:"default,omitempty"`
	Identity bool   `json:"identity,omitempty"`
	Comment  string `json:"comment,omitempty"`
}

// Index là một chỉ mục.
type Index struct {
	Name    string   `json:"name"`
	Columns []string `json:"columns"`
	Unique  bool     `json:"unique"`
	Method  string   `json:"method"` // btree, hash, gin…
}

// ForeignKey là một khóa ngoại, dùng cho gợi ý JOIN và ER diagram (S3).
type ForeignKey struct {
	Name       string   `json:"name"`
	Columns    []string `json:"columns"`
	RefSchema  string   `json:"ref_schema"`
	RefTable   string   `json:"ref_table"`
	RefColumns []string `json:"ref_columns"`
}

// Function là một hàm hoặc thủ tục.
type Function struct {
	OID     uint32 `json:"oid"`
	Name    string `json:"name"`
	Args    string `json:"args"` // pg_get_function_identity_arguments
	Returns string `json:"returns"`
	Kind    string `json:"kind"`             // f hàm, p thủ tục, a aggregate, w window
	Source  string `json:"source,omitempty"` // chỉ ở Level3
}

// ObjRef trỏ tới một đối tượng cần làm mới.
type ObjRef struct {
	Schema string `json:"schema"`
	Name   string `json:"name"` // rỗng = cả schema
	Kind   string `json:"kind"` // "table", "view", "function", "schema"
	Drop   bool   `json:"drop"` // DROP: xóa khỏi cache, không cần truy vấn
}

// Querier là phần của driver.Conn mà introspection cần, để test bằng dữ liệu giả.
type Querier interface {
	QueryAll(sql string, args ...string) ([]map[string]string, error)
}
