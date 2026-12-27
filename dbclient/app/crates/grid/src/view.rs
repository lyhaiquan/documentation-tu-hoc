//! Cuộn ảo: chỉ vẽ các hàng đang hiện, dù kết quả có hàng triệu dòng.

/// Kích thước và vị trí cuộn của lưới, tính bằng điểm ảnh.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Viewport {
    pub scroll_y: f32,
    pub height: f32,
    pub row_height: f32,
    pub total_rows: usize,
    /// Vẽ thêm vài hàng trên dưới để cuộn không chớp.
    pub overscan: usize,
}

impl Viewport {
    /// Các hàng cần vẽ: [first, last) và độ lệch y của hàng first.
    ///
    /// Làm gì: first = floor(scroll_y / row_height) − overscan (không âm); last =
    /// ceil((scroll_y + height) / row_height) + overscan (không quá total_rows). Kẹp
    /// scroll_y vào [0, max]. row_height ≤ 0 → trả rỗng.
    ///
    /// Nhận: self. Trả: (first, last, y_offset_of_first).
    ///
    /// Luồng: mỗi khung hình ui gọi visible → biết cần những trang DBCB nào (hàng/
    /// page_size) → trang nào chưa có thì xin engine trên luồng nền.
    ///
    /// Lỗi phải bắt: f32 mất chính xác khi total_rows × row_height > 2^24 (≈ 16 triệu
    /// điểm ảnh, tức ~700 nghìn hàng cao 24px). Ghi rõ cách bạn xử lý.
    ///
    /// Đọc:
    ///   - egui docs, ScrollArea::show_rows (ngoài kho sách) → egui đã có cuộn ảo theo
    ///     hàng; đọc để biết khi nào tự viết, khi nào dùng sẵn.
    ///   - Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron), Ch2,
    ///     §2.4 Floating Point → vì sao f32 lệch ở số lớn.
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [bug] 10 triệu hàng × 24 px với f32: cuộn tới cuối thấy gì? Đề xuất sửa (gợi
    ///     ý: f64, hoặc cuộn theo chỉ số hàng thay vì điểm ảnh).
    ///     Đáp:
    pub fn visible(&self) -> (usize, usize, f32) {
        todokit::hollow!() // TODO(Rust)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ranges() {
        todokit::guard("grid::view::Viewport::visible", || {
            let v = Viewport { scroll_y: 0.0, height: 100.0, row_height: 20.0, total_rows: 1000, overscan: 2 };
            assert_eq!(v.visible(), (0, 7, 0.0));
            let v = Viewport { scroll_y: 1000.0, ..v };
            assert_eq!(v.visible(), (48, 57, 960.0));
            let v = Viewport { scroll_y: 1e9, ..v };
            assert_eq!(v.visible().1, 1000);
            let v = Viewport { total_rows: 0, ..v };
            assert_eq!((v.visible().0, v.visible().1), (0, 0));
        });
    }
}
