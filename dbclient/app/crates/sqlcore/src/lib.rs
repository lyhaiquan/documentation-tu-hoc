//! sqlcore: hiểu SQL (phương ngữ Postgres) ở phía app, không cần kết nối: tách câu,
//! tô màu, phân tích chịu lỗi, phạm vi tên, gợi ý code, cảnh báo.
//!
//! Đây là phần "trí tuệ" của editor mà DataGrip nổi tiếng (KHAO-SAT G3, G4), và là
//! phần lớn nhất của bạn viết Rust. Không phụ thuộc thư viện ngoài, không I/O.
//!
//! Luồng:
//!
//! ```text
//! gõ phím ─▶ lexer::lex (toàn văn bản, < 1 ms với 10 nghìn dòng)
//!         ├▶ highlight::spans ─▶ ui tô màu
//!         ├▶ split::statements ─▶ câu tại con trỏ ─▶ Ctrl+Enter gửi engine
//!         └▶ parse::parse(câu) ─▶ scope::resolve(ast, catalog) ─▶ complete::suggest
//!                                                             └▶ lint::check ─▶ gạch chân
//! ```
//!
//! CÂU HỎI CẤP MODULE:
//!  1. [phương pháp] Vì sao tách câu ở app (Rust) chứ không gửi cả văn bản cho
//!     engine? (gợi ý: Ctrl+Enter chạy câu tại con trỏ; engine không biết con trỏ)
//!     Đáp:
//!  2. [phương pháp] Vì sao parser phải "chịu lỗi" (vẫn ra cây khi câu đang gõ dở),
//!     khác parser của Postgres (gặp lỗi là dừng)?
//!     Đáp:
//!
//! Đọc:
//!   - Crafting Interpreters (Nystrom; ngoài kho sách), Ch4 “Scanning” → lexer viết tay.
//!   - Crafting Interpreters (Nystrom; ngoài kho sách), Ch6 “Parsing Expressions”, mục
//!     Syntax errors › Panic mode error recovery → đồng bộ lại sau lỗi (cần kiểm lại số mục).
//!   - PostgreSQL docs, Ch4 “SQL Syntax”, §4.1 Lexical Structure → token của Postgres.

pub mod complete;
pub mod highlight;
pub mod lexer;
pub mod lint;
pub mod parse;
pub mod split;

/// Catalog tối giản mà sqlcore cần để gợi ý và cảnh báo. App đổi từ `proto::Catalog`
/// sang kiểu này, để sqlcore không phụ thuộc hợp đồng API.
#[derive(Debug, Clone, Default)]
pub struct Catalog {
    pub default_schema: String,
    pub tables: Vec<Table>,
}

#[derive(Debug, Clone, Default)]
pub struct Table {
    pub schema: String,
    pub name: String,
    pub columns: Vec<String>,
    /// Khóa ngoại: (các cột của bảng này, schema.bảng đích, các cột đích). Dùng gợi ý JOIN.
    pub foreign_keys: Vec<(Vec<String>, String, Vec<String>)>,
}
