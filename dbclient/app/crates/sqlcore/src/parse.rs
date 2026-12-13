//! Parser chịu lỗi: không dựng cây cú pháp đầy đủ của SQL, chỉ đủ cho gợi ý và cảnh
//! báo: câu loại gì, các bảng ở FROM/JOIN kèm bí danh, CTE, mệnh đề con trỏ đang ở.

/// Loại câu.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StmtKind {
    Select,
    Insert,
    Update,
    Delete,
    Ddl,
    Other,
}

/// Mệnh đề tại một vị trí, để biết nên gợi ý gì.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Clause {
    SelectList, // sau SELECT: gợi ý cột, hàm
    From,       // sau FROM / JOIN: gợi ý bảng
    On,         // sau ON: gợi ý điều kiện nối theo khóa ngoại
    Where,      // WHERE, HAVING, AND/OR: gợi ý cột
    Set,        // UPDATE … SET: gợi ý cột của bảng đang sửa
    Other,
}

/// Một bảng xuất hiện trong câu.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TableRef {
    pub schema: Option<String>,
    pub name: String,
    pub alias: Option<String>,
    /// Là tên CTE (WITH x AS …) chứ không phải bảng thật.
    pub cte: bool,
}

/// Kết quả phân tích một câu.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Parsed {
    pub kind: StmtKind,
    pub tables: Vec<TableRef>,
    /// UPDATE/DELETE có WHERE không (cho lint).
    pub has_where: bool,
    /// Các khoảng [start, end) byte và mệnh đề tương ứng, theo thứ tự.
    pub clauses: Vec<(usize, usize, Clause)>,
}

/// Phân tích một câu (đã tách) theo kiểu đệ quy xuống, chịu lỗi.
///
/// Làm gì: dùng token (bỏ khoảng trắng, comment). Nhận diện từ khóa đầu → kind. Duyệt
/// tìm FROM, JOIN, UPDATE, INSERT INTO, DELETE FROM → đọc tên (có thể `schema.bảng`,
/// có nháy) và bí danh (`AS x` hoặc `x` ngay sau, miễn không phải từ khóa). Gặp `(`
/// thì vào truy vấn con: các bảng trong truy vấn con KHÔNG thuộc phạm vi ngoài (trừ
/// LATERAL, việc làm sau). WITH x AS (…) → TableRef{cte:true}. Gặp lỗi (thiếu tên,
/// ngoặc không cân) → bỏ qua tới từ khóa mệnh đề tiếp theo (panic mode) và đi tiếp.
///
/// Nhận: văn bản câu. Trả: Parsed (luôn có, kể cả câu dở).
///
/// Luồng: complete::suggest và lint::check gọi parse trên câu tại con trỏ.
///
/// Lỗi phải bắt: `select * from` (thiếu bảng: tables rỗng, mệnh đề From tới cuối);
/// `from a, b c, "S"."T" as t`; tên trùng từ khóa có nháy (`"user"`); ngoặc thừa.
///
/// Hiệu năng: câu 500 dòng < 1 ms. Không cấp phát String cho mỗi token, chỉ cho tên
/// bảng/bí danh trả ra.
///
/// Đọc:
///   - Crafting Interpreters (Nystrom; ngoài kho sách), Ch6 “Parsing Expressions”, mục
///     Recursive Descent Parsing và Syntax Errors (cần kiểm lại số mục).
///   - Crafting Interpreters (Nystrom; ngoài kho sách), Ch11 “Resolving and Binding” →
///     phạm vi tên lồng nhau, giống truy vấn con.
///   - PostgreSQL 14 Internals (Rogov), Ch16 “Query Execution Stages”, §16.2 Simple
///     Query Protocol › Parsing → parser thật của Postgres làm gì (để so).
///
/// Câu hỏi (dễ → khó):
///  1. [luồng] Trong `select u. from users u join orders o on …`, con trỏ sau `u.` cần
///     biết `u` là bảng nào. Parser phải chịu được điều gì để trả lời?
///     Đáp:
///  2. [bug] `select * from a where x in (select y from b)`. Gợi ý ở WHERE ngoài có nên
///     hiện cột của b không? Parser của bạn trả gì?
///     Đáp:
///  3. [phương pháp] Viết parser đầy đủ theo ngữ pháp Postgres (gram.y hơn 18 nghìn
///     dòng) hay parser "đủ dùng" như đây? DataGrip chọn gì và trả giá thế nào?
///     Đáp:
pub fn parse(src: &str) -> Parsed {
    let _ = src;
    todokit::hollow!() // TODO(Rust)
}

/// Mệnh đề tại vị trí `pos` (byte trong câu). (Viết sẵn trên kết quả của parse.)
pub fn clause_at(p: &Parsed, pos: usize) -> Clause {
    p.clauses
        .iter()
        .rev()
        .find(|(s, e, _)| *s <= pos && pos <= *e)
        .map(|c| c.2)
        .unwrap_or(Clause::Other)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn t(name: &str, alias: Option<&str>) -> TableRef {
        TableRef { schema: None, name: name.into(), alias: alias.map(Into::into), cte: false }
    }

    #[test]
    fn from_and_join() {
        todokit::guard("sqlcore::parse::parse", || {
            let p = parse("select * from users u join app.orders as o on o.uid = u.id where 1=1");
            assert_eq!(p.kind, StmtKind::Select);
            assert_eq!(p.tables[0], t("users", Some("u")));
            assert_eq!(p.tables[1], TableRef { schema: Some("app".into()), name: "orders".into(), alias: Some("o".into()), cte: false });
            assert!(p.has_where);
        });
    }

    #[test]
    fn incomplete_and_subquery() {
        todokit::guard("sqlcore::parse::parse", || {
            let src = "select * from ";
            let p = parse(src);
            assert!(p.tables.is_empty());
            assert_eq!(clause_at(&p, src.len()), Clause::From);
            let p = parse("select * from a where x in (select y from b)");
            assert_eq!(p.tables, vec![t("a", None)], "bảng của truy vấn con không thuộc phạm vi ngoài");
        });
    }

    #[test]
    fn update_without_where_and_cte() {
        todokit::guard("sqlcore::parse::parse", || {
            let p = parse("update users set name = 'x'");
            assert_eq!(p.kind, StmtKind::Update);
            assert!(!p.has_where);
            let p = parse("with x as (select 1) select * from x");
            assert!(p.tables.iter().any(|t| t.name == "x" && t.cte));
        });
    }
}
