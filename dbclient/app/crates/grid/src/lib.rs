//! grid: lưới kết quả như DataGrip: giải mã lô DBCB không copy, cuộn ảo hàng triệu
//! dòng, sắp xếp phía client, thay đổi chờ (sửa ô, thêm, xóa dòng) trước khi Submit.
//!
//! Luồng:
//!
//! ```text
//! proto::Engine::page ─▶ bytes DBCB ─▶ Batch::decode (mượn bytes, không copy)
//!   ─▶ Viewport::visible (chỉ hàng đang hiện) ─▶ ui vẽ ô bằng Batch::cell
//! người dùng sửa ô ─▶ Pending::set ─▶ Pending::changes ─▶ proto::Change ─▶ preview ─▶ apply
//! ```
//!
//! CÂU HỎI CẤP MODULE:
//!  1. [hiệu năng] Vì sao lô theo CỘT hợp với lưới (đo độ rộng cột, sắp theo cột)?
//!     Khi nào theo HÀNG lại hợp hơn?
//!     Đáp:
//!  2. [phương pháp] `Batch<'a>` mượn `&'a [u8]`. Ai giữ bytes sống, và vì sao borrow
//!     checker giúp tránh lỗi "lưới đọc trang đã bị bỏ"?
//!     Đáp:
//!
//! Đọc:
//!   - Designing Data-Intensive Applications (Kleppmann), Ch3 “Storage and Retrieval”,
//!     mục Column-Oriented Storage.
//!   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch10 “Generic
//!     Types, Traits, and Lifetimes”, §10.3 Validating References with Lifetimes.
//!   - Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron), Ch6 “The
//!     Memory Hierarchy”, §6.2 Locality → duyệt một cột liền mạch.

pub mod decode;
pub mod pending;
pub mod sort;
pub mod view;

pub use decode::Batch;
