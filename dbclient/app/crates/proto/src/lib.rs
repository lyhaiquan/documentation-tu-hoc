//! proto: kiểu của hợp đồng API giữa dbc-app và dbc-engine (dbclient/api/HOP-DONG.md),
//! giao diện `Engine` mà ui gọi, bộ đọc khung SSE, và `fake::FakeEngine` để làm ui
//! trước khi engine Go xong.
//!
//! Crate này cố ý không phụ thuộc thư viện ngoài để `cargo check` chạy không cần mạng.
//! Bước đầu tiên của bạn khi nối engine thật: thêm `serde`, `serde_json` (đọc JSON) và
//! một HTTP client chặn như `ureq` vào crate `http` riêng, cài `Engine` bằng HTTP. Kiểu
//! ở đây đặt tên trường đúng như JSON để `#[derive(Deserialize)]` là xong.
//!
//! Luồng:
//!
//! ```text
//! ui ─▶ Engine::open_session ─▶ run(statements) ─▶ events() lặp: Event::Columns, Page{n}…
//!                                              └▶ page(run, stmt, n) ─▶ bytes DBCB ─▶ grid::Batch
//! ```
//!
//! CÂU HỎI CẤP MODULE:
//!  1. [phương pháp] Vì sao ui gọi qua trait `Engine` chứ không gọi thẳng HTTP? Kể hai
//!     lợi ích khi làm việc nhóm hai người.
//!     Đáp:
//!  2. [luồng] ui của egui vẽ 60 khung hình/giây trên một luồng. Gọi HTTP chặn ở đâu
//!     để không đứng hình (gợi ý: luồng nền + channel, ui đọc channel mỗi khung)?
//!     Đáp:
//!
//! Đọc:
//!   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch16
//!     “Fearless Concurrency”, §16.2 Using Message Passing to Transfer Data Between
//!     Threads → luồng nền và mpsc.
//!   - The Rust Programming Language (Klabnik, Nichols; ngoài kho sách), Ch17 (Ch18 ở
//!     bản cũ) “Object-Oriented Programming Features”, mục trait objects (cần kiểm lại
//!     số chương).
//!   - High Performance Browser Networking (Grigorik), Ch16 “Server-Sent Events”, mục
//!     Event Stream Protocol.

pub mod fake;
pub mod sse;

/// Lỗi chung khi gọi engine. `Db` mang SQLSTATE để ui hiện đúng câu.
#[derive(Debug, Clone, PartialEq)]
pub enum Error {
    Unauthorized,
    NotFound(String),
    Busy,
    Db(DbError),
    Io(String),
    Other(String),
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct DbError {
    pub severity: String,
    pub code: String,
    pub message: String,
    pub detail: String,
    pub hint: String,
    /// Vị trí ký tự (đếm từ 1) trong câu; ui đổi sang byte để gạch chân.
    pub position: u32,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct Connection {
    pub id: String,
    pub name: String,
    pub driver: String,
    pub host: String,
    pub port: u16,
    pub database: String,
    pub user: String,
    pub has_password: bool,
    pub color: String,
    pub read_only: bool,
    pub source: String, // "local" | "ouro-db"
}

/// Thân POST /v1/connections. `password: None` = giữ mật khẩu cũ.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct ConnectionIn {
    pub id: String,
    pub name: String,
    pub driver: String,
    pub host: String,
    pub port: u16,
    pub database: String,
    pub user: String,
    pub password: Option<String>,
    pub read_only: bool,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct SessionOut {
    pub session_id: String,
    pub server_version: String,
    pub tx_mode: String,
    pub state: String,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct Column {
    pub name: String,
    pub type_oid: u32,
    pub type_name: String,
    pub table_oid: u32,
    pub table_col: i16,
    pub size: i16,
}

/// Sự kiện của một lần chạy (SSE). Tên biến thể = trường "type" của JSON.
#[derive(Debug, Clone, PartialEq)]
pub enum Event {
    Started { seq: i64, stmt: u32, sql: String },
    Columns { seq: i64, stmt: u32, columns: Vec<Column> },
    Page { seq: i64, stmt: u32, page: u32, page_rows: u32 },
    Notice { seq: i64, severity: String, message: String },
    Done { seq: i64, stmt: u32, tag: String, rows: i64, elapsed_ms: i64 },
    Error { seq: i64, stmt: u32, error: Error },
    CatalogChanged { seq: i64, objects: Vec<ObjRef> },
    Finished { seq: i64, tx_status: char },
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct ObjRef {
    pub schema: String,
    pub name: String,
    pub kind: String,
    pub drop: bool,
}

/// Catalog rút gọn ui cần (cây explorer, gợi ý). Đủ trường ở engine/catalog/model.go.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct Catalog {
    pub database: String,
    pub schemas: Vec<Schema>,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct Schema {
    pub name: String,
    pub tables: Vec<Table>,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct Table {
    pub name: String,
    pub kind: String,
    pub columns: Vec<CatalogColumn>,
    pub primary_key: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct CatalogColumn {
    pub name: String,
    pub r#type: String,
    pub not_null: bool,
}

/// Một thay đổi chờ trên lưới, gửi tới /edits/preview và /edits/apply.
#[derive(Debug, Clone, PartialEq)]
pub enum Change {
    Update { schema: String, table: String, key: Vec<(String, Option<String>)>, old: Vec<(String, Option<String>)>, new: Vec<(String, Option<String>)> },
    Insert { schema: String, table: String, new: Vec<(String, Option<String>)> },
    Delete { schema: String, table: String, key: Vec<(String, Option<String>)> },
}

/// Giao diện ui dùng để nói chuyện với engine. Mỗi phương thức ứng với một đường dẫn
/// trong HOP-DONG.md. Mọi phương thức CHẶN; ui gọi chúng trên luồng nền.
pub trait Engine: Send + Sync {
    fn connections(&self) -> Result<Vec<Connection>, Error>;
    fn save_connection(&self, c: ConnectionIn) -> Result<Connection, Error>;
    fn open_session(&self, connection_id: &str) -> Result<SessionOut, Error>;
    fn close_session(&self, session_id: &str) -> Result<(), Error>;
    fn catalog(&self, session_id: &str) -> Result<Option<Catalog>, Error>;
    /// Trả run_id.
    fn run(&self, session_id: &str, statements: Vec<String>, page_size: u32) -> Result<String, Error>;
    /// Sự kiện có seq > after; chặn tới khi có ít nhất một sự kiện hoặc run kết thúc.
    fn events(&self, run_id: &str, after: i64) -> Result<Vec<Event>, Error>;
    /// Lô DBCB của trang n của câu stmt.
    fn page(&self, run_id: &str, stmt: u32, n: u32) -> Result<Vec<u8>, Error>;
    fn cancel(&self, run_id: &str) -> Result<(), Error>;
    fn tx(&self, session_id: &str, action: &str, mode: Option<&str>) -> Result<(), Error>;
    fn preview_edits(&self, session_id: &str, changes: &[Change]) -> Result<Vec<String>, Error>;
    fn apply_edits(&self, session_id: &str, changes: &[Change]) -> Result<Vec<i64>, Error>;
}
