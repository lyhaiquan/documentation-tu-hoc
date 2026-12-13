//! Sắp xếp phía client trên dữ liệu đã tải (như DataGrip khi kết quả nằm gọn trong
//! các trang đã có; kết quả lớn hơn thì phải thêm ORDER BY và chạy lại).

/// Cách so một cột, chọn theo type_name của cột.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Collate {
    Text,    // so theo byte UTF-8 (KHÔNG giống collation của Postgres; ghi rõ cho người dùng)
    Numeric, // int2/4/8, numeric, float: so theo giá trị số, kể cả "-1.5", "1e3"
    Bool,    // f < t
}

/// Trả hoán vị chỉ số hàng đã sắp. NULL luôn đứng cuối (như NULLS LAST mặc định của
/// ASC trong Postgres), kể cả khi giảm dần thì đứng đầu (NULLS FIRST cho DESC).
///
/// Làm gì: `get(i)` trả ô của hàng i; sort ỔN ĐỊNH (`sort_by`) các chỉ số theo Collate.
/// Numeric: parse f64 không đủ cho numeric 38 chữ số — so dấu, phần nguyên theo độ
/// dài rồi theo chữ số, rồi phần thập phân (tự viết, không cấp phát).
///
/// Nhận: số hàng, hàm lấy ô, Collate, tăng hay giảm. Trả: Vec<usize>.
///
/// Hiệu năng: 1 triệu hàng < 500 ms ở chế độ release.
///
/// Đọc:
///   - PostgreSQL docs, “ORDER BY”, mục NULLS FIRST / NULLS LAST (ngoài kho sách, cần
///     kiểm lại vị trí trong docs).
///   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch13
///     “Iterators and Closures”, mục Capturing References or Moving Ownership.
///
/// Câu hỏi (dễ → khó):
///  1. [bug] So "10" và "9" theo Text cho kết quả gì? Vì sao Numeric phải khác?
///     Đáp:
///  2. [phương pháp] Sắp phía client cho "ă" và "b" khác Postgres với collation vi_VN.
///     Có nên luôn chạy lại bằng ORDER BY? Đánh đổi gì?
///     Đáp:
pub fn sort_indices<'a, F>(nrows: usize, get: F, collate: Collate, desc: bool) -> Vec<usize>
where
    F: Fn(usize) -> Option<&'a str>,
{
    let _ = (nrows, get, collate, desc);
    todokit::hollow!() // TODO(Rust)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn numeric_nulls_stable() {
        todokit::guard("grid::sort::sort_indices", || {
            let v = [Some("10"), None, Some("9"), Some("-1.5"), Some("9"), Some("123456789012345678901234567890")];
            let asc = sort_indices(v.len(), |i| v[i], Collate::Numeric, false);
            assert_eq!(asc, vec![3, 2, 4, 0, 5, 1]);
            let desc = sort_indices(v.len(), |i| v[i], Collate::Numeric, true);
            assert_eq!(desc[0], 1, "DESC: NULL đứng đầu");
            assert_eq!(&desc[1..], &[5, 0, 2, 4, 3]);
        });
    }
}
