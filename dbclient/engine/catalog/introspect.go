package catalog

import (
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// Options cho một lần introspect.
type Options struct {
	Schemas    []string // rỗng = schema đầu của search_path
	ForceLevel Level    // 0 = tự chọn theo ChooseLevel
}

// ChooseLevel chọn mức nạp theo loại schema và số đối tượng n.
//
// TODO(Quân): ChooseLevel
//
// Làm gì: theo bảng của DataGrip [KHAO-SAT G7]: schema đang dùng: Level3 nếu
// n ≤ 1000, Level2 nếu n ≤ 3000, còn lại Level1; schema khác: không bao giờ Level3,
// Level2 nếu n ≤ 3000; schema hệ thống: Level2 nếu n ≤ 100. Vì Level3 là việc làm
// sau (S5), khi lõi chưa có Level3 thì hạ xuống Level2 (để một hằng số bật tắt).
//
// Nhận: loại schema, số đối tượng (bảng + view + hàm). Trả: Level.
//
// Luồng: Introspect → đếm đối tượng mỗi schema (một truy vấn rẻ) → ChooseLevel →
// chạy bộ truy vấn của mức đó.
//
// Lỗi phải bắt: n âm (truy vấn đếm lỗi) → coi như rất lớn, chọn Level1 cho an toàn.
//
// Hiệu năng: O(1). Ý nghĩa hiệu năng nằm ở chỗ khác: đo thời gian Introspect với
// schema 5000 bảng ở từng mức để kiểm ngưỡng có hợp lý với máy mình không.
//
// Đọc:
//   - DataGrip Help, Introspection levels (KHAO-SAT G7) → bảng ngưỡng. (ngoài kho sách)
//   - Designing Data-Intensive Applications (Kleppmann), Ch1 “Reliable, Scalable,
//     and Maintainable Applications”, mục Scalability → mô tả tải bằng con số, đo
//     trước khi tối ưu.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao schema hệ thống chỉ nạp Level2 khi rất nhỏ (≤ 100)?
//     Đáp:
//  2. [phương pháp] Ngưỡng 1000 và 3000 của DataGrip có chắc hợp với Postgres trên máy
//     mình không? Thiết kế thí nghiệm đo để tự chọn ngưỡng.
//     Đáp:
func ChooseLevel(kind SchemaKind, n int) Level {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return 0
}

// Introspect nạp catalog cho các schema trong opts.
//
// TODO(Quân): Introspect
//
// Làm gì: (1) đọc database hiện tại, server_version, search_path; (2) liệt kê schema
// từ pg_namespace (bỏ pg_toast, pg_temp_*), chỉ giữ schema được chọn; (3) đếm đối
// tượng mỗi schema, gọi ChooseLevel; (4) chạy bộ truy vấn của mức đó — MỘT truy vấn
// cho mỗi loại đối tượng của cả schema (pg_class, pg_attribute, pg_index,
// pg_constraint, pg_proc), KHÔNG một truy vấn mỗi bảng; (5) ghép thành Catalog;
// (6) gán Fingerprint.
//
// Nhận: q, opts. Trả: *Catalog.
//
// Luồng: session.Open (nếu cache cũ) và api POST /catalog/refresh → Introspect.
//
// Lỗi phải bắt: thiếu quyền đọc một schema (bỏ qua schema đó, ghi cảnh báo, không
// hỏng cả lần nạp); bảng bị DROP giữa hai truy vấn (cột trỏ tới bảng không còn: bỏ);
// chạy quá lâu → ctx hủy giữa chừng thì không ghi cache dở.
//
// Hiệu năng: số truy vấn cố định, không phụ thuộc số bảng (tránh N+1). Mục tiêu:
// 1000 bảng × 20 cột ở Level2 < 300 ms trên localhost. Đo bằng BenchmarkIntrospectPG.
//
// Đọc:
//   - PostgreSQL docs, Ch51 “System Catalogs”, các mục pg_class, pg_attribute,
//     pg_index, pg_constraint, pg_proc → cột nào cần (số chương đổi theo phiên bản,
//     cần kiểm lại).
//   - PostgreSQL 14 Internals (Rogov), Ch1, §1.1 Data Organization › System
//     Catalog, Relations → relkind, OID.
//   - Microservices Patterns (Richardson), Ch7 “Implementing queries in a
//     microservice architecture”, §7.1 API composition → ghép kết quả nhiều truy
//     vấn theo khóa trong bộ nhớ (cùng ý với ghép cột vào bảng theo attrelid).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao lấy kiểu cột bằng format_type(atttypid, atttypmod) chứ không
//     chỉ atttypid? Ví dụ varchar(20).
//     Đáp:
//  2. [bug] Chạy 5 truy vấn introspection ở chế độ auto-commit, mỗi truy vấn một ảnh
//     dữ liệu khác nhau. Có thể thấy cột của một bảng chưa có trong danh sách bảng
//     không? Sửa bằng cách nào (gợi ý: một giao dịch REPEATABLE READ)?
//     Đáp:
//  3. [phương pháp] So "N+1 truy vấn" và "mỗi loại một truy vấn" với 1000 bảng:
//     số vòng mạng, thời gian; đo bằng scope bench của Ouroboros nếu muốn.
//     Đáp:
func Introspect(q Querier, opts Options) (*Catalog, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// AffectedObjects đoán đối tượng nào có thể đã đổi sau một câu SQL.
//
// TODO(Quân): AffectedObjects
//
// Làm gì: nhận diện thô bằng từ khóa đầu câu (bỏ qua comment và khoảng trắng):
// CREATE/ALTER/DROP/COMMENT ON TABLE|VIEW|INDEX|FUNCTION|SCHEMA … tên. Trả các
// ObjRef; DROP thì Drop=true. Câu không phải DDL trả rỗng. Không cần parser đầy đủ;
// nghi ngờ thì trả cả schema (an toàn hơn bỏ sót).
//
// Nhận: sql, schema mặc định. Trả: []ObjRef.
//
// Luồng: session.Run → (câu chạy xong không lỗi) → AffectedObjects → Refresh.
//
// Lỗi phải bắt: tên có dấu nháy kép ("Bảng Hoa"), tên có schema (a.b), IF EXISTS,
// CREATE OR REPLACE, DO $$ … $$ (không đoán được → cả schema).
//
// Hiệu năng: chạy sau mỗi câu, phải < 10 µs với câu thường. Đo bằng
// BenchmarkAffectedObjects.
//
// Đọc:
//   - DataGrip Help, Introspection (KHAO-SAT G2) → fragment introspection sau câu
//     lệnh trong console. (ngoài kho sách)
//   - PostgreSQL docs, Ch4 “SQL Syntax”, §4.1.1 Identifiers and Key Words → luật
//     tên có và không có nháy kép, chữ hoa thành chữ thường.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Người dùng chạy `ALTER TABLE "Users" ADD x int` rồi `alter table users
//     add y int`. Hai câu này có cùng một bảng không?
//     Đáp:
//  2. [phương pháp] Phía Rust đã có parser (sqlcore). Có nên để app gửi kèm danh sách
//     đối tượng bị đổi thay vì engine tự đoán? Ưu nhược của mỗi cách cho hợp đồng API?
//     Đáp:
func AffectedObjects(sql, defaultSchema string) []ObjRef {
	_ = todo.ErrNotImplemented // TODO(Quân)
	return nil
}

// Refresh nạp lại đúng các đối tượng trong objs và vá vào cat (fragment introspection).
//
// TODO(Quân): Refresh
//
// Làm gì: gom objs theo schema; Drop → xóa khỏi cat; còn lại chạy bộ truy vấn của
// Introspect nhưng thêm điều kiện "relname = ANY($1)"; thay đúng phần tử trong
// cat.Schemas[i].Tables; cập nhật LoadedAt, Fingerprint. Trả catalog MỚI (copy phần
// bị đổi), không sửa tại chỗ khi app có thể đang đọc.
//
// Nhận: q, cat hiện tại, objs. Trả: catalog mới.
//
// Luồng: session.Run → AffectedObjects → Refresh → api đẩy sự kiện "catalog_changed"
// qua SSE → app nạp lại phần cây đó.
//
// Lỗi phải bắt: đối tượng không còn (bị DROP bởi người khác) → xóa; schema mới tạo
// chưa có trong cat → thêm.
//
// Hiệu năng: một bảng < 5 ms. Mục tiêu: sau CREATE TABLE, cây trên app có bảng mới
// trong < 100 ms.
//
// Đọc:
//   - Designing Data-Intensive Applications (Kleppmann), Ch11 “Stream Processing”,
//     mục Databases and Streams → cập nhật bản sao theo thay đổi thay vì chép lại cả.
//   - Learning Go 2nd Ed (Bodner), Ch3 “Composite Types”, mục Slices → copy hay chia
//     sẻ mảng nền khi trả catalog mới.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Sửa cat tại chỗ trong khi goroutine của api đang json.Encode nó. Race
//     detector báo gì? Cách "copy khi ghi" ở đây tốn bao nhiêu bộ nhớ?
//     Đáp:
func Refresh(q Querier, cat *Catalog, objs []ObjRef) (*Catalog, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}
