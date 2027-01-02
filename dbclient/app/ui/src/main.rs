//! dbc-app: cửa sổ desktop (egui/eframe). Bố cục giống DataGrip ở mức tối thiểu:
//!
//! ```text
//! ┌ Kết nối / cây catalog ┐┌ Editor SQL (tab console) ──────────────────────┐
//! │ ▸ Local (giả)         ││ select * from users u join orders o on …        │
//! │   ▸ public            │├ Lưới kết quả (cuộn ảo) ── [Submit] [Revert] ────┤
//! │     ▸ users           ││ id │ name                                       │
//! └───────────────────────┘└ Trạng thái: Auto · 1234 dòng · 7 ms ───────────┘
//! ```
//!
//! Luồng: ui KHÔNG gọi engine trên luồng giao diện. `Worker` (luồng nền) nhận lệnh
//! qua mpsc, gọi `proto::Engine`, gửi kết quả về; mỗi khung hình `update` đọc hết kênh.
//! Bản đầu dùng `proto::fake::FakeEngine`; khi engine Go xong thì thay bằng client
//! HTTP (crate mới, có serde + ureq), không đổi gì ở đây.
//!
//! CÂU HỎI CẤP MODULE:
//!  1. [luồng] egui là "immediate mode": mỗi khung vẽ lại từ trạng thái. Trạng thái của
//!     lưới (trang nào đã tải, ô nào đang sửa) nằm ở đâu?
//!     Đáp:
//!  2. [phương pháp] Vì sao chọn egui thay vì Tauri (web view) cho bản đầu? Đây là
//!     điểm cần chốt trong KE-HOACH.md, ghi lựa chọn của nhóm vào đây.
//!     Đáp:
//!
//! Đọc:
//!   - egui/eframe docs và ví dụ (ngoài kho sách) → App::update, ScrollArea::show_rows,
//!     TextEdit với layouter để tô màu.
//!   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch16
//!     “Fearless Concurrency”, §16.2 Using Message Passing.

use std::sync::mpsc::{Receiver, Sender};

use proto::{Engine, Event};

/// Lệnh từ ui tới luồng nền.
enum Cmd {
    OpenSession(String),
    Run { session: String, statements: Vec<String> },
    FetchPage { run: String, stmt: u32, n: u32 },
    Cancel(String),
}

/// Kết quả từ luồng nền về ui.
enum Msg {
    Session(Result<proto::SessionOut, proto::Error>),
    Catalog(Option<proto::Catalog>),
    RunStarted(String),
    Events(Vec<Event>),
    Page { stmt: u32, n: u32, bytes: Vec<u8> },
    Failed(proto::Error),
}

/// Vòng lặp của luồng nền.
///
/// Làm gì: nhận Cmd; với Run: gọi engine.run rồi lặp engine.events(after) tới khi gặp
/// Finished, gửi Msg::Events từng đợt và gọi `ctx.request_repaint()` để ui vẽ lại. Lệnh
/// Cancel phải được xử lý TRONG lúc đang lặp events (gợi ý: luồng riêng cho mỗi run,
/// hoặc try_recv giữa các lần hỏi).
///
/// Đọc:
///   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch16, §16.2
///     Using Message Passing to Transfer Data Between Threads.
///
/// Câu hỏi (dễ → khó):
///  1. [bug] Luồng nền đang chặn trong events() thì lệnh Cancel nằm trong kênh không ai
///     đọc. Người dùng bấm Hủy mà không có gì xảy ra. Sửa thế nào?
///     Đáp:
fn worker(engine: Box<dyn Engine>, rx: Receiver<Cmd>, tx: Sender<Msg>, ctx: eframe::egui::Context) {
    let _ = (engine, rx, tx, ctx);
    todokit::hollow!() // TODO(Rust)
}

struct App {
    cmd: Sender<Cmd>,
    msg: Receiver<Msg>,
    sql: String,
    session: Option<String>,
    catalog: Option<proto::Catalog>,
    pages: Vec<Vec<u8>>,
    pending: grid::pending::Pending,
}

impl eframe::App for App {
    /// Vẽ một khung hình.
    ///
    /// Làm gì: (1) đọc hết `self.msg` cập nhật trạng thái; (2) panel trái: cây catalog;
    /// (3) editor: TextEdit với layouter tô màu bằng sqlcore::highlight, gạch chân
    /// sqlcore::lint, popup gợi ý sqlcore::complete khi Ctrl+Space; (4) Ctrl+Enter:
    /// sqlcore::split::at_cursor → nếu lint có "no-where" thì hộp thoại xác nhận →
    /// Cmd::Run; (5) lưới: grid::view + grid::Batch::cell, ô sửa được khi bảng có khóa
    /// chính; (6) thanh trạng thái: tx mode, số dòng, thời gian.
    ///
    /// Hiệu năng: khung hình < 8 ms với 1 triệu dòng đã tải (chỉ vẽ hàng đang hiện).
    ///
    /// Câu hỏi (dễ → khó):
    ///  1. [hiệu năng] Gọi sqlcore::lint mỗi khung hình (60 lần/giây) có cần không?
    ///     Đề xuất: chỉ khi văn bản đổi, và lùi 150 ms sau phím cuối (debounce).
    ///     Đáp:
    fn update(&mut self, ctx: &eframe::egui::Context, _frame: &mut eframe::Frame) {
        let _ = (ctx, &self.cmd, &self.msg, &self.sql, &self.session, &self.catalog, &self.pages, &self.pending);
        todokit::hollow!() // TODO(Rust)
    }
}

fn main() -> eframe::Result<()> {
    let (cmd_tx, cmd_rx) = std::sync::mpsc::channel();
    let (msg_tx, msg_rx) = std::sync::mpsc::channel();
    eframe::run_native(
        "dbclient",
        eframe::NativeOptions::default(),
        Box::new(move |cc| {
            let ctx = cc.egui_ctx.clone();
            std::thread::spawn(move || worker(Box::new(proto::fake::FakeEngine::new()), cmd_rx, msg_tx, ctx));
            Ok(Box::new(App { cmd: cmd_tx, msg: msg_rx, sql: String::new(), session: None, catalog: None, pages: vec![], pending: Default::default() }))
        }),
    )
}
