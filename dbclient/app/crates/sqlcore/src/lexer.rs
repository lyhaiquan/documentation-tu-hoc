//! Lexer SQL phương ngữ Postgres.

/// Loại token.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Keyword,
    Ident,       // tên không nháy: users, Users (so sánh theo chữ thường)
    QuotedIdent, // "Bảng Hoa" (giữ nguyên hoa thường)
    String,      // 'abc', E'a\n', $$…$$, $tag$…$tag$
    Number,
    Param,    // $1
    Operator, // = <> :: || ->> …
    Punct,    // ( ) , ; .
    Comment,  // -- … và /* … */ (lồng nhau được)
    Whitespace,
    Error, // chuỗi chưa đóng, ký tự lạ
}

/// Token là một đoạn [start, end) theo BYTE trong văn bản nguồn.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Token {
    pub kind: Kind,
    pub start: usize,
    pub end: usize,
}

/// Một số từ khóa thường gặp. Danh sách đủ ở PostgreSQL docs, Appendix C “SQL Key
/// Words”. (Viết sẵn.)
pub const KEYWORDS: &[&str] = &[
    "select", "from", "where", "and", "or", "not", "in", "is", "null", "as", "join", "left", "right",
    "inner", "outer", "full", "cross", "on", "using", "group", "by", "order", "having", "limit",
    "offset", "insert", "into", "values", "update", "set", "delete", "create", "alter", "drop",
    "table", "view", "index", "schema", "function", "returns", "language", "begin", "commit",
    "rollback", "with", "recursive", "union", "all", "distinct", "case", "when", "then", "else",
    "end", "exists", "between", "like", "ilike", "true", "false", "default", "primary", "key",
    "references", "foreign", "constraint", "unique", "check", "returning", "do", "if", "replace",
    "explain", "analyze", "asc", "desc", "nulls", "first", "last", "window", "over", "partition",
];

/// Tách văn bản thành token, KHÔNG bỏ khoảng trắng hay comment (tô màu cần cả hai).
///
/// Làm gì: vòng lặp theo byte (SQL chủ yếu ASCII; ký tự UTF-8 nhiều byte chỉ nằm trong
/// tên, chuỗi, comment). Xử lý đủ:
///   - `'…'` với `''` là nháy bên trong; `E'…'` với `\'`;
///   - `$$…$$` và `$tag$…$tag$` (tag là tên, không phải số: `$1` là Param);
///   - `"…"` với `""` bên trong;
///   - `--` tới hết dòng; `/* … */` LỒNG NHAU (Postgres cho phép, C thì không);
///   - số `1`, `1.5`, `.5`, `1e10`, `0x1F` (Postgres 16);
///   - toán tử nhiều ký tự `::`, `<>`, `!=`, `>=`, `||`, `->>`, `#>>`.
///
/// Nhận: văn bản. Trả: Vec<Token>, nối liền nhau phủ toàn bộ văn bản (token sau bắt
/// đầu đúng chỗ token trước kết thúc). Chuỗi chưa đóng → một token Error tới cuối.
///
/// Luồng: mọi phím gõ → lex toàn văn bản (đủ nhanh, chưa cần lex tăng dần).
///
/// Lỗi phải bắt: `$` đứng một mình; `$1$` (không phải tag); `/* /* */` thiếu một đóng;
/// cắt giữa ký tự UTF-8 khi trả vị trí (luôn dừng ở ranh giới ký tự).
///
/// Hiệu năng: 1 MB SQL < 10 ms. bench trong tests/ (cargo test --release -- --ignored).
///
/// Đọc:
///   - Crafting Interpreters (Nystrom; ngoài kho sách), Ch4 “Scanning”, mục The Scanner
///     Class và Longer Lexemes (cần kiểm lại tên mục).
///   - PostgreSQL docs, Ch4 “SQL Syntax”, §4.1.2.4 Dollar-Quoted String Constants và
///     §4.1.5 Comments (cần kiểm lại số mục).
///   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch8 “Common
///     Collections”, §8.2 Storing UTF-8 Encoded Text with Strings → byte và char.
///
/// Câu hỏi (dễ → khó):
///  1. [luồng] Vì sao token giữ vị trí byte thay vì giữ String?
///     Đáp:
///  2. [bug] `select $a$ it's $a$` — có bao nhiêu token String? Lexer ngây thơ coi `'`
///     trong đó là mở chuỗi thì chuyện gì xảy ra với phần sau?
///     Đáp:
///  3. [hiệu năng] Lex lại toàn văn bản mỗi phím gõ: tới bao nhiêu MB thì thấy trễ?
///     Lex tăng dần (chỉ từ dòng bị sửa) khó ở chỗ nào (gợi ý: comment khối mở ở dòng 3)?
///     Đáp:
pub fn lex(src: &str) -> Vec<Token> {
    let _ = src;
    todokit::hollow!() // TODO(Rust)
}

/// Từ khóa hay không, không phân biệt hoa thường. (Viết sẵn.)
pub fn is_keyword(word: &str) -> bool {
    KEYWORDS.iter().any(|k| k.eq_ignore_ascii_case(word))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn kinds(src: &str) -> Vec<(Kind, &str)> {
        lex(src)
            .into_iter()
            .filter(|t| t.kind != Kind::Whitespace)
            .map(|t| (t.kind, &src[t.start..t.end]))
            .collect()
    }

    #[test]
    fn covers_whole_input() {
        todokit::guard("sqlcore::lexer::lex", || {
            let src = "select 'a''b', \"Bảng\" from t -- hết\n/* a /* lồng */ b */ $1";
            let toks = lex(src);
            let mut pos = 0;
            for t in &toks {
                assert_eq!(t.start, pos, "token phải nối liền");
                pos = t.end;
            }
            assert_eq!(pos, src.len());
        });
    }

    #[test]
    fn dollar_quotes_and_params() {
        todokit::guard("sqlcore::lexer::lex", || {
            let k = kinds("select $a$ it's $a$, $$x$$, $1::int");
            assert_eq!(k[1], (Kind::String, "$a$ it's $a$"));
            assert_eq!(k[3], (Kind::String, "$$x$$"));
            assert_eq!(k[5], (Kind::Param, "$1"));
            assert_eq!(k[6], (Kind::Operator, "::"));
        });
    }

    #[test]
    fn nested_comment_and_unclosed() {
        todokit::guard("sqlcore::lexer::lex", || {
            let k = kinds("/* a /* b */ c */ x");
            assert_eq!(k[0].0, Kind::Comment);
            assert_eq!(k[1], (Kind::Ident, "x"));
            let k = kinds("select 'chưa đóng");
            assert_eq!(k.last().unwrap().0, Kind::Error);
        });
    }

    #[test]
    fn keyword_table() {
        assert!(is_keyword("SELECT"));
        assert!(!is_keyword("users"));
    }
}
