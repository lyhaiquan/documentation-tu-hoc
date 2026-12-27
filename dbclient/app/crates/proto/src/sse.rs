//! Bộ đọc khung Server-Sent Events, tách khỏi HTTP để test được bằng chuỗi.

/// Một khung SSE đã ghép xong.
#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct Frame {
    pub id: Option<String>,
    pub event: Option<String>,
    pub data: String,
}

/// Bộ đọc tăng dần: đẩy byte vào theo từng mẩu nhận từ mạng, lấy ra các khung đủ.
#[derive(Debug, Default)]
pub struct Parser {
    buf: Vec<u8>,
    cur: Frame,
    has_data: bool,
}

impl Parser {
    pub fn new() -> Self {
        Self::default()
    }

    /// Nạp thêm byte, trả các khung đã hoàn chỉnh.
    ///
    /// Làm gì: theo đặc tả Event Stream: tách dòng ở `\n`, `\r\n` hoặc `\r`; dòng rỗng
    /// kết thúc một khung (chỉ phát nếu có ít nhất một dòng data); dòng bắt đầu bằng
    /// `:` là chú thích (ping) → bỏ; `field: value` (bỏ MỘT khoảng trắng sau dấu `:`);
    /// nhiều dòng `data:` nối bằng `\n`. Mẩu byte có thể cắt giữa dòng, giữa ký tự UTF-8.
    ///
    /// Nhận: mẩu byte. Trả: Vec<Frame>.
    ///
    /// Lỗi phải bắt: `\r` ở cuối mẩu này, `\n` ở đầu mẩu sau (là MỘT xuống dòng); byte
    /// không phải UTF-8 trong một dòng → thay bằng U+FFFD, không panic.
    ///
    /// Hiệu năng: không quét lại từ đầu buf mỗi lần nạp (giữ vị trí đã quét).
    ///
    /// Đọc:
    ///   - High Performance Browser Networking (Grigorik), Ch16 “Server-Sent Events”,
    ///     mục Event Stream Protocol.
    ///   - WHATWG HTML Standard, §9.2 Server-sent events, mục Parsing an event stream
    ///     (ngoài kho sách, cần kiểm lại số mục).
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [luồng] Vì sao cần giữ `id` của khung cuối cùng nhận được?
    ///     Đáp:
    ///  2. [bug] Mẩu 1 kết thúc bằng `\r`, mẩu 2 bắt đầu bằng `\n`. Bộ đọc ngây thơ đếm
    ///     mấy dòng? Hậu quả với khung đang ghép?
    ///     Đáp:
    pub fn push(&mut self, chunk: &[u8]) -> Vec<Frame> {
        let _ = (chunk, &mut self.buf, &mut self.cur, self.has_data);
        todokit::hollow!() // TODO(Rust)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn frames_across_chunks() {
        todokit::guard("proto::sse::Parser::push", || {
            let mut p = Parser::new();
            let mut got = p.push(b": ping\n\nid: 7\nevent: do");
            assert!(got.is_empty());
            got = p.push(b"ne\ndata: {\"a\":1}\r");
            assert!(got.is_empty());
            got = p.push(b"\n\r\ndata: x\ndata: y\n\n");
            assert_eq!(got.len(), 2);
            assert_eq!(got[0], Frame { id: Some("7".into()), event: Some("done".into()), data: "{\"a\":1}".into() });
            assert_eq!(got[1].data, "x\ny");
        });
    }
}
