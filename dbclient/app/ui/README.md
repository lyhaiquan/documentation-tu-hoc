# dbc-app/ui

Giao diện egui. Nằm ngoài workspace `dbclient/app` vì cần tải `eframe` từ crates.io.

- Máy dựng khung không tải thư viện nên tệp này **chưa qua `cargo check`**. Lần đầu
  bạn chạy `cargo run` ở đây (cần mạng), sửa phiên bản eframe nếu API khác (khung viết
  theo eframe 0.29: `run_native` nhận closure trả `Ok(Box<dyn App>)`).
- Bản đầu nói chuyện với `proto::fake::FakeEngine`, không cần engine Go.
- Hàm còn trống: `worker`, `App::update`, đánh dấu `// TODO(Rust)`.
