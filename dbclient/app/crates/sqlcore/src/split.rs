//! Tách văn bản thành các câu lệnh.

/// Một câu: [start, end) theo byte, không gồm dấu `;` cuối, đã bỏ khoảng trắng hai đầu.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Stmt {
    pub start: usize,
    pub end: usize,
}

/// Tách theo `;` ở mức ngoài cùng, dựa trên token của `lexer::lex` (nên `;` trong
/// chuỗi, comment, `$$…$$` không tách).
///
/// Làm gì: duyệt token; gặp Punct `;` → kết thúc câu. Bỏ câu rỗng (chỉ khoảng trắng,
/// comment). Câu cuối không có `;` vẫn là câu.
///
/// Ngoại lệ phải xử lý: thân `CREATE FUNCTION … AS $$ … ; … $$` (đã là String nên tự
/// đúng) và `BEGIN ATOMIC … END` (SQL-standard function body, Postgres 14+): `;` bên
/// trong KHÔNG tách. Đếm BEGIN ATOMIC/END để biết đang ở trong.
///
/// Nhận: văn bản. Trả: Vec<Stmt>.
///
/// Luồng: Ctrl+Enter → `at_cursor` → gửi engine đúng câu đó; "Chạy tất cả" →
/// `statements` → RunIn.statements.
///
/// Hiệu năng: dùng lại token đã lex, không lex lại.
///
/// Đọc:
///   - PostgreSQL docs, “CREATE FUNCTION”, mục sql_body (BEGIN ATOMIC) (ngoài kho sách,
///     cần kiểm lại tên mục).
///   - DataGrip Help, Run statements (KHAO-SAT G4) → chạy câu tại con trỏ.
///
/// Câu hỏi (dễ → khó):
///  1. [bug] Người dùng đặt con trỏ ngay sau `;` của câu 1. Chạy câu nào?
///     DataGrip chọn gì? Mình chọn gì?
///     Đáp:
///  2. [phương pháp] psql dùng `\;` và dòng trống để tách khác đi. Có nên hỗ trợ không?
///     Đáp:
pub fn statements(src: &str) -> Vec<Stmt> {
    let _ = src;
    todokit::hollow!() // TODO(Rust)
}

/// Câu chứa vị trí con trỏ (byte). Con trỏ nằm giữa hai câu (khoảng trắng) → câu
/// TRƯỚC gần nhất; trước câu đầu → câu đầu; văn bản rỗng → None.
pub fn at_cursor(src: &str, cursor: usize) -> Option<Stmt> {
    let _ = (src, cursor);
    todokit::hollow!() // TODO(Rust)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn texts(src: &str) -> Vec<&str> {
        statements(src).iter().map(|s| &src[s.start..s.end]).collect()
    }

    #[test]
    fn basic_and_quoted() {
        todokit::guard("sqlcore::split::statements", || {
            assert_eq!(texts("select 1; select ';' ; -- ;\n select 2"), vec!["select 1", "select ';'", "-- ;\n select 2"]);
            assert_eq!(texts("  ;  ; "), Vec::<&str>::new());
        });
    }

    #[test]
    fn function_bodies() {
        todokit::guard("sqlcore::split::statements", || {
            let src = "create function f() returns int as $$ select 1; $$ language sql; select f()";
            assert_eq!(texts(src).len(), 2);
            let src = "create function g() returns int begin atomic select 1; select 2; end; select g()";
            assert_eq!(texts(src).len(), 2);
        });
    }

    #[test]
    fn cursor() {
        todokit::guard("sqlcore::split::at_cursor", || {
            let src = "select 1;\n\nselect 2;";
            let s = at_cursor(src, 10).unwrap();
            assert_eq!(&src[s.start..s.end], "select 1");
            let s = at_cursor(src, src.len()).unwrap();
            assert_eq!(&src[s.start..s.end], "select 2");
            assert!(at_cursor("", 0).is_none());
        });
    }
}
