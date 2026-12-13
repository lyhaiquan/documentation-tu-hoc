package catalog

import (
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// Change là một khác biệt giữa hai catalog (làm sau, S4: so sánh schema).
type Change struct {
	Kind   string // "add_table", "drop_table", "add_column", "drop_column", "alter_column_type"…
	Schema string
	Table  string
	Column string
	From   string
	To     string
}

// Diff so hai catalog (LÀM SAU, S4).
//
// TODO(Quân): Diff
//
// Làm gì: ghép bảng theo (schema, tên), cột theo tên; liệt kê thêm, bớt, đổi kiểu,
// đổi NOT NULL. Không đoán đổi tên (bảng mất + bảng mới = drop + add).
//
// Nhận: a (nguồn), b (đích). Trả: []Change theo thứ tự xác định (sắp theo schema,
// bảng, cột) để test so sánh được.
//
// Đọc:
//   - Database Internals (Petrov), Ch1 “Introduction and Overview” → catalog là siêu
//     dữ liệu của engine.
//   - Designing Data-Intensive Applications (Kleppmann), Ch4 “Encoding and
//     Evolution” → tương thích tiến lùi khi schema đổi.
//
// Câu hỏi (dễ → khó):
//  1. [phương pháp] Vì sao "đoán đổi tên" nguy hiểm khi sinh migration tự động?
//     Đáp:
func Diff(a, b *Catalog) []Change {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return nil
}

// MigrationSQL sinh câu lệnh ALTER từ danh sách thay đổi (LÀM SAU, S4).
//
// TODO(Quân): MigrationSQL
//
// Làm gì: mỗi Change một câu, tên luôn qua edit.QuoteIdent; drop xếp sau add để
// khóa ngoại không vỡ.
//
// Đọc:
//   - PostgreSQL 14 Internals (Rogov), Ch12 “Relation-Level Locks” → ALTER TABLE
//     lấy khóa AccessExclusive; chạy trên bảng lớn sẽ chặn đọc.
//
// Câu hỏi (dễ → khó):
//  1. [hiệu năng] ALTER COLUMN TYPE trên bảng 100 triệu dòng giữ khóa bao lâu, và
//     client nên cảnh báo gì trước khi chạy?
//     Đáp:
func MigrationSQL(changes []Change) []string {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return nil
}
