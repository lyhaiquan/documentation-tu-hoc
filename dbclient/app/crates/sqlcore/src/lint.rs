//! Cảnh báo trước khi chạy (inspection kiểu DataGrip, bản nhỏ).

use crate::Catalog;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Severity {
    Warning,
    Error,
}

/// Một cảnh báo, có vị trí để ui gạch chân.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Diag {
    pub start: usize,
    pub end: usize,
    pub severity: Severity,
    pub code: &'static str, // "no-where", "unknown-table", "unknown-column", "unclosed"
    pub message: String,
}

/// Kiểm một câu.
///
/// Làm gì: bốn luật lõi:
///   - `no-where` (Warning): UPDATE/DELETE không có WHERE → ui hỏi xác nhận trước khi
///     gửi engine, như DataGrip.
///   - `unknown-table` (Error): bảng không có trong catalog (bỏ qua CTE; catalog rỗng
///     hoặc chưa nạp xong → không báo gì).
///   - `unknown-column` (Warning): `x.cột` mà bảng x không có cột đó.
///   - `unclosed` (Error): token Error từ lexer (chuỗi, comment chưa đóng).
///
/// Nhận: văn bản câu, catalog. Trả: Vec<Diag> theo vị trí.
///
/// Lỗi phải bắt: báo nhầm (false positive) làm người dùng tắt cảnh báo — nghi ngờ thì
/// không báo. Bảng tạm (CREATE TEMP TABLE trong cùng script) chưa có trong catalog.
///
/// Đọc:
///   - DataGrip Help, Code inspections (KHAO-SAT G3). (ngoài kho sách)
///   - Designing Data-Intensive Applications (Kleppmann), Ch7 “Transactions” → vì sao
///     UPDATE không WHERE trong giao dịch Manual vẫn còn đường lùi, Auto thì không.
///
/// Câu hỏi (dễ → khó):
///  1. [luồng] `no-where` có nên tắt khi người dùng đang ở chế độ Manual (còn
///     ROLLBACK được)? Lập luận cả hai phía.
///     Đáp:
///  2. [bug] Catalog cũ (chưa làm mới sau khi bạn khác tạo bảng). `unknown-table` báo
///     sai. Làm sao giảm thiệt hại (gợi ý: catalog.loaded_at, nút làm mới trong
///     cảnh báo)?
///     Đáp:
pub fn check(src: &str, cat: &Catalog) -> Vec<Diag> {
    let _ = (src, cat);
    todokit::hollow!() // TODO(Rust)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::Table;

    fn codes(src: &str, cat: &Catalog) -> Vec<&'static str> {
        check(src, cat).into_iter().map(|d| d.code).collect()
    }

    #[test]
    fn rules() {
        todokit::guard("sqlcore::lint::check", || {
            let cat = Catalog {
                default_schema: "public".into(),
                tables: vec![Table { schema: "public".into(), name: "users".into(), columns: vec!["id".into()], foreign_keys: vec![] }],
            };
            assert_eq!(codes("delete from users", &cat), vec!["no-where"]);
            assert_eq!(codes("select * from nope", &cat), vec!["unknown-table"]);
            assert_eq!(codes("select u.x from users u", &cat), vec!["unknown-column"]);
            assert_eq!(codes("select 'abc", &cat), vec!["unclosed"]);
            assert!(codes("with t as (select 1) select * from t", &cat).is_empty());
            assert!(codes("select * from nope", &Catalog::default()).is_empty(), "chưa có catalog thì không báo");
        });
    }
}
