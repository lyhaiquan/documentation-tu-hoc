//! Tô màu: đổi token thành khoảng có lớp màu cho ui.

use crate::lexer::{Kind, Token};

/// Lớp màu. ui ánh xạ sang màu theo theme sáng/tối.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Class {
    Keyword,
    Ident,
    String,
    Number,
    Comment,
    Operator,
    Param,
    Error,
    Plain,
}

/// Đổi token thành (start, end, Class), GỘP các token kề nhau cùng lớp và bỏ khoảng
/// trắng (Plain) để ui vẽ ít đoạn hơn. Ident là từ khóa (lexer::is_keyword) → Keyword.
///
/// Nhận: văn bản, token. Trả: Vec<(usize, usize, Class)>.
///
/// Hiệu năng: chỉ tô phần đang hiện trên màn hình: nhận thêm khoảng byte [from, to)
/// là việc của bạn khi ui cần (ghi vào câu hỏi 2).
///
/// Đọc:
///   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch13
///     “Functional Language Features: Iterators and Closures” → map, filter, gộp bằng
///     fold hoặc vòng lặp.
///
/// Câu hỏi (dễ → khó):
///  1. [luồng] Vì sao lexer trả Ident cho `select` rồi highlight mới đổi thành Keyword,
///     chứ không để lexer quyết?
///     Đáp:
///  2. [hiệu năng] Văn bản 50 nghìn dòng, màn hình hiện 60 dòng. Tô cả văn bản mỗi
///     khung hình tốn bao nhiêu? Đề xuất cách chỉ tô phần hiện.
///     Đáp:
pub fn spans(src: &str, toks: &[Token]) -> Vec<(usize, usize, Class)> {
    let _ = (src, toks, Kind::Keyword);
    todokit::hollow!() // TODO(Rust)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn merge_and_keywords() {
        todokit::guard("sqlcore::highlight::spans", || {
            let src = "select 1 -- x";
            let toks = crate::lexer::lex(src);
            let s = spans(src, &toks);
            assert_eq!(s[0], (0, 6, Class::Keyword));
            assert_eq!(s[1], (7, 8, Class::Number));
            assert_eq!(s[2].2, Class::Comment);
        });
    }
}
