//! Thay đổi chờ: sửa ô, thêm hàng, xóa hàng; Submit hoặc Revert như DataGrip.

use proto::Change;
use std::collections::BTreeMap;

/// Định danh một hàng: giá trị khóa chính theo thứ tự cột khóa.
pub type RowKey = Vec<Option<String>>;

#[derive(Debug, Clone, PartialEq, Default)]
pub struct Pending {
    pub schema: String,
    pub table: String,
    pub key_columns: Vec<String>,
    /// Hàng đã có bị sửa: khóa → (cột → (giá trị cũ, giá trị mới)).
    pub updates: BTreeMap<RowKey, BTreeMap<String, (Option<String>, Option<String>)>>,
    pub inserts: Vec<BTreeMap<String, Option<String>>>,
    pub deletes: Vec<RowKey>,
}

impl Pending {
    /// Ghi nhận sửa một ô.
    ///
    /// Làm gì: lần sửa đầu giữ `old`; sửa lần nữa chỉ đổi `new`; sửa về đúng `old` thì
    /// bỏ ô khỏi danh sách (hàng hết ô thì bỏ hàng). Hàng đã nằm trong `deletes` → bỏ
    /// qua (ui đã gạch hàng).
    ///
    /// Luồng: ui sửa ô ─▶ set ─▶ ô tô màu "đã sửa" ─▶ Submit ─▶ changes ─▶ engine.
    ///
    /// Lỗi phải bắt: bảng không có khóa chính (key_columns rỗng) → ui không cho sửa;
    /// hàm này trả false.
    ///
    /// Đọc:
    ///   - DataGrip Help, Edit data (KHAO-SAT G5) → Submit, Revert, xem trước DML.
    ///   - Designing Data-Intensive Applications (Kleppmann), Ch7, mục Preventing Lost
    ///     Updates › Compare-and-set → vì sao giữ giá trị cũ.
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [luồng] Vì sao sửa về giá trị cũ thì phải xóa khỏi danh sách chứ không gửi
    ///     UPDATE "đổi a thành a"?
    ///     Đáp:
    pub fn set(&mut self, key: RowKey, column: &str, old: Option<String>, new: Option<String>) -> bool {
        let _ = (key, column, old, new);
        todokit::hollow!() // TODO(Rust)
    }

    /// Đánh dấu xóa một hàng; nếu hàng đang có sửa thì bỏ các sửa đó.
    pub fn delete(&mut self, key: RowKey) {
        let _ = key;
        todokit::hollow!() // TODO(Rust)
    }

    /// Đổi thành danh sách proto::Change theo thứ tự: delete, update, insert.
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [bug] Xóa hàng có khóa 5 rồi thêm hàng mới khóa 5. Thứ tự insert trước
    ///     delete thì chuyện gì xảy ra?
    ///     Đáp:
    pub fn changes(&self) -> Vec<Change> {
        todokit::hollow!() // TODO(Rust)
    }

    /// Revert: bỏ hết. (Viết sẵn.)
    pub fn clear(&mut self) {
        self.updates.clear();
        self.inserts.clear();
        self.deletes.clear();
    }

    pub fn is_empty(&self) -> bool {
        self.updates.is_empty() && self.inserts.is_empty() && self.deletes.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn p() -> Pending {
        Pending { schema: "public".into(), table: "users".into(), key_columns: vec!["id".into()], ..Default::default() }
    }
    fn k(s: &str) -> RowKey {
        vec![Some(s.into())]
    }

    #[test]
    fn edit_back_to_old_cancels() {
        todokit::guard("grid::pending::Pending::set", || {
            let mut x = p();
            assert!(x.set(k("1"), "name", Some("An".into()), Some("Ân".into())));
            x.set(k("1"), "name", Some("Ân".into()), Some("An".into()));
            assert!(x.is_empty());
            let mut y = Pending { key_columns: vec![], ..p() };
            assert!(!y.set(k("1"), "name", None, None));
        });
    }

    #[test]
    fn order_delete_update_insert() {
        todokit::guard("grid::pending::Pending::changes", || {
            let mut x = p();
            x.inserts.push(BTreeMap::from([("id".to_string(), Some("5".to_string()))]));
            x.set(k("2"), "name", None, Some("B".into()));
            x.delete(k("5"));
            let c = x.changes();
            assert!(matches!(c[0], Change::Delete { .. }));
            assert!(matches!(c[1], Change::Update { .. }));
            assert!(matches!(c[2], Change::Insert { .. }));
        });
    }
}
