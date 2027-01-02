//! Giải mã lô DBCB v1 (đặc tả ở dbclient/api/HOP-DONG.md, mục DBCB).

/// Lỗi giải mã.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum DecodeError {
    BadMagic,
    BadVersion(u8),
    Truncated { at: usize },
    BadOffsets { col: usize },
    NotUtf8 { col: usize, row: usize },
}

/// Một cột đã giải mã: các lát cắt MƯỢN từ bytes gốc.
#[derive(Debug, Clone, Copy)]
pub struct ColumnView<'a> {
    pub nullmap: &'a [u8],
    /// (nrows+1) số u32 little-endian, chưa đổi thành Vec để khỏi copy.
    pub offsets: &'a [u8],
    pub data: &'a [u8],
}

/// Một lô đã giải mã. Không sở hữu dữ liệu.
#[derive(Debug, Clone)]
pub struct Batch<'a> {
    pub ncols: usize,
    pub nrows: usize,
    pub cols: Vec<ColumnView<'a>>,
}

impl<'a> Batch<'a> {
    /// Giải mã header và chia bytes thành các cột.
    ///
    /// Làm gì: kiểm magic "DBCB", version 1; đọc ncols, nrows; với mỗi cột cắt nullmap
    /// (ceil(nrows/8) byte), offsets ((nrows+1)×4 byte), datalen (u32), data. Kiểm:
    /// offsets[0] = 0, không giảm, offsets[nrows] = datalen; hết bytes đúng lúc hết cột
    /// cuối. KHÔNG kiểm UTF-8 ở đây (để `cell` kiểm lười, chỉ ô được vẽ).
    ///
    /// Nhận: `&'a [u8]`. Trả: `Batch<'a>`.
    ///
    /// Lỗi phải bắt: bytes cụt ở bất cứ đâu → Truncated{at}; offsets giảm → BadOffsets;
    /// ncols × nrows lớn bất thường mà bytes nhỏ → phải báo lỗi TRƯỚC khi cấp phát Vec
    /// theo ncols (chống engine hỏng làm app hết bộ nhớ).
    ///
    /// Hiệu năng: O(ncols + nrows) khi kiểm offsets; 500 × 20 < 50 µs; một lần cấp phát
    /// (Vec cols).
    ///
    /// Đọc:
    ///   - Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron), Ch2
    ///     “Representing and Manipulating Information”, §2.1.3 Addressing and Byte
    ///     Ordering → u32::from_le_bytes.
    ///   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch4
    ///     “Understanding Ownership”, §4.3 The Slice Type.
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [luồng] Vì sao bộ giải mã phải kiểm offsets kể cả khi engine là "của mình"?
    ///     Đáp:
    ///  2. [bug] ncols = 4 tỉ trong header hỏng, bytes chỉ 20 byte. `Vec::with_capacity(ncols)`
    ///     làm gì? Sửa thế nào?
    ///     Đáp:
    pub fn decode(bytes: &'a [u8]) -> Result<Batch<'a>, DecodeError> {
        let _ = bytes;
        todokit::hollow!() // TODO(Rust)
    }

    /// Ô (hàng, cột): None nếu NULL, Some(chuỗi) nếu có (chuỗi rỗng khác NULL).
    ///
    /// Làm gì: đọc bit nullmap; đọc offsets[row], offsets[row+1]; cắt data; kiểm UTF-8
    /// bằng `std::str::from_utf8` (lỗi → NotUtf8).
    ///
    /// Hiệu năng: O(1) + O(độ dài ô) cho kiểm UTF-8; gọi hàng nghìn lần mỗi khung hình.
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [hiệu năng] Kiểm UTF-8 mỗi khung hình cho cùng một ô là lãng phí. Có nên kiểm
    ///     một lần cả cột lúc decode? Đổi lại mất gì?
    ///     Đáp:
    pub fn cell(&self, row: usize, col: usize) -> Result<Option<&'a str>, DecodeError> {
        let _ = (row, col);
        todokit::hollow!() // TODO(Rust)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const FIXTURE: &[u8] = include_bytes!("../../../../api/fixtures/batch-2x2.bin");

    #[test]
    fn decode_shared_fixture() {
        todokit::guard("grid::decode::Batch::decode", || {
            let b = Batch::decode(FIXTURE).unwrap();
            assert_eq!((b.ncols, b.nrows), (2, 2));
            assert_eq!(b.cell(0, 1).unwrap(), Some("An"));
            assert_eq!(b.cell(1, 1).unwrap(), None);
            assert_eq!(b.cell(1, 0).unwrap(), Some("2"));
        });
    }

    #[test]
    fn rejects_corrupt() {
        todokit::guard("grid::decode::Batch::decode", || {
            assert_eq!(Batch::decode(b"XXXX").unwrap_err(), DecodeError::BadMagic);
            for cut in [5, 16, 20, FIXTURE.len() - 1] {
                assert!(matches!(Batch::decode(&FIXTURE[..cut]), Err(DecodeError::Truncated { .. })), "cắt ở {cut}");
            }
            let mut huge = FIXTURE.to_vec();
            huge[8..12].copy_from_slice(&u32::MAX.to_le_bytes());
            assert!(Batch::decode(&huge).is_err());
        });
    }

    #[test]
    fn roundtrip_with_fake_encoder() {
        todokit::guard("grid::decode::Batch::decode", || {
            let rows: Vec<Vec<Option<String>>> = (0..1000).map(|i| vec![Some(i.to_string()), if i % 3 == 0 { None } else { Some(String::new()) }]).collect();
            let bytes = proto::fake::encode_batch(&rows, 2);
            let b = Batch::decode(&bytes).unwrap();
            assert_eq!(b.cell(999, 0).unwrap(), Some("999"));
            assert_eq!(b.cell(3, 1).unwrap(), None);
            assert_eq!(b.cell(4, 1).unwrap(), Some(""));
        });
    }
}
