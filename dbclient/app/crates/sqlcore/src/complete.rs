//! Gợi ý code (completion).

use crate::Catalog;

/// Một gợi ý.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Item {
    pub label: String,  // hiện trong danh sách
    pub insert: String, // chèn vào (có thể có nháy kép nếu tên cần)
    pub kind: ItemKind,
    pub detail: String, // "users.id", "public", "khóa ngoại tới orders"…
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ItemKind {
    Keyword,
    Table,
    Column,
    Join,
}

/// Gợi ý tại vị trí con trỏ.
///
/// Làm gì: `split::at_cursor` → `parse` câu đó → `clause_at`:
///   - From: bảng của catalog (schema mặc định trước, rồi schema khác có tiền tố);
///   - SelectList, Where, Set: cột của các bảng trong câu; có `x.` trước con trỏ thì
///     chỉ cột của bảng có tên hoặc bí danh x;
///   - On: điều kiện nối theo khóa ngoại giữa bảng vừa JOIN và các bảng trước
///     (`o.user_id = u.id`), như DataGrip;
///   - còn lại: từ khóa.
///
/// Lọc theo tiền tố đang gõ (không phân biệt hoa thường), rồi xếp: khớp đầu trước,
/// tên ngắn trước. Tên cần nháy (có chữ hoa, dấu, khoảng trắng, trùng từ khóa) thì
/// insert có nháy kép.
///
/// Nhận: văn bản, con trỏ (byte), catalog. Trả: tối đa 100 Item.
///
/// Hiệu năng: catalog 5000 bảng × 20 cột, mỗi phím < 5 ms (ui gọi trên luồng giao diện).
///
/// Đọc:
///   - DataGrip Help, Code completion (KHAO-SAT G3). (ngoài kho sách)
///   - PostgreSQL docs, Ch4 “SQL Syntax”, §4.1.1 Identifiers and Key Words → khi nào
///     tên cần nháy kép.
///   - Designing Data-Intensive Applications (Kleppmann), Ch3 “Storage and Retrieval”,
///     mục Full-text search and fuzzy indexes → tìm theo tiền tố, mờ (cần kiểm lại tên mục).
///
/// Câu hỏi (dễ → khó):
///  1. [luồng] Bảng `Users` (có chữ hoa) phải chèn thành gì? Vì sao chèn `Users` không
///     nháy là sai?
///     Đáp:
///  2. [hiệu năng] Duyệt 100 nghìn cột mỗi phím. Có nên dựng chỉ mục tiền tố (trie hoặc
///     mảng đã sắp) khi catalog đổi? Đo trước rồi quyết.
///     Đáp:
pub fn suggest(src: &str, cursor: usize, cat: &Catalog) -> Vec<Item> {
    let _ = (src, cursor, cat);
    todokit::hollow!() // TODO(Rust)
}

/// Tên có cần nháy kép không. (Viết sẵn, dùng chung với lint và ui.)
pub fn needs_quote(name: &str) -> bool {
    let mut chars = name.chars();
    let ok_first = matches!(chars.next(), Some(c) if c.is_ascii_lowercase() || c == '_');
    !ok_first
        || !name.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_' || c == '$')
        || crate::lexer::is_keyword(name)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::Table;

    fn cat() -> Catalog {
        Catalog {
            default_schema: "public".into(),
            tables: vec![
                Table { schema: "public".into(), name: "users".into(), columns: vec!["id".into(), "name".into()], foreign_keys: vec![] },
                Table {
                    schema: "public".into(),
                    name: "orders".into(),
                    columns: vec!["id".into(), "user_id".into(), "total".into()],
                    foreign_keys: vec![(vec!["user_id".into()], "public.users".into(), vec!["id".into()])],
                },
                Table { schema: "public".into(), name: "Users2".into(), columns: vec![], foreign_keys: vec![] },
            ],
        }
    }

    fn labels(src: &str) -> Vec<String> {
        suggest(src, src.len(), &cat()).into_iter().map(|i| i.label).collect()
    }

    #[test]
    fn tables_after_from() {
        todokit::guard("sqlcore::complete::suggest", || {
            let l = labels("select * from us");
            assert_eq!(l[0], "users");
            let items = suggest("select * from Us", 16, &cat());
            assert!(items.iter().any(|i| i.insert == "\"Users2\""));
        });
    }

    #[test]
    fn columns_by_alias_and_join() {
        todokit::guard("sqlcore::complete::suggest", || {
            assert_eq!(labels("select o. from orders o"), Vec::<String>::new(), "con trỏ ở cuối, không phải sau o.");
            let src = "select o. from orders o";
            let l: Vec<_> = suggest(src, 9, &cat()).into_iter().map(|i| i.label).collect();
            assert_eq!(l, vec!["id", "total", "user_id"]);
            let l = labels("select * from users u join orders o on ");
            assert!(l.iter().any(|s| s == "o.user_id = u.id"));
        });
    }

    #[test]
    fn quoting() {
        assert!(!needs_quote("users"));
        assert!(needs_quote("Users"));
        assert!(needs_quote("user name"));
        assert!(needs_quote("select"));
        assert!(needs_quote("bảng"));
    }
}
