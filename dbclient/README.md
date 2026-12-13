# dbclient: DataGrip bản nhẹ (khung)

Nhánh `khung-datagrip`. Khung dự án database client cho Postgres, làm theo cách của
Ouroboros: code mỏng, hàm lõi để trống, mỗi hàm có chú thích Làm gì, Nhận/Trả, Luồng,
Lỗi phải bắt, Hiệu năng, sách cần đọc (Đọc:) và câu hỏi từ dễ đến khó kèm chỗ “Đáp:” để
tự trả lời. Test của hàm còn trống báo “CHƯA LÀM” và không làm đỏ nhánh.

Trang tra sách và sơ đồ: `docs/doc-sach.html` (sinh bằng `make docs` trong `engine/`).

## Đọc theo thứ tự

1. `KHAO-SAT.md`: DataGrip, DBeaver, CloudBeaver, giao thức Postgres, có nguồn từng ý.
2. `KE-HOACH.md`: kiến trúc, lõi L1–L14, làm sau S1–S10, không làm, chia việc, lộ trình 16
   tuần, điểm cần quyết.
3. `api/HOP-DONG.md`: hợp đồng Rust ↔ Go (HTTP/JSON, SSE, lô DBCB). Mẫu ở `api/fixtures/`.
4. `docs/so-do-trang-thai.md`, `docs/so-do-luong.md`, `docs/csdl.md`.
5. `docs/ouro-db-de-xuat.md`: **ĐỀ XUẤT MỚI** nối với Ouroboros, chưa chốt.

## Cấu trúc

```
dbclient/
  engine/   Go (Quân)    dbc-engine: pgwire, driver, catalog, session, edit, store, export, api, ouro
  app/      Rust (bạn)   crates/todokit, sqlcore, grid, proto (+ FakeEngine); ui/ (egui, ngoài workspace)
  pool/     C (Quân)     dbc-pool: epoll, đọc StartupMessage, định tuyến theo tên database (làm sau)
  api/      chung        HOP-DONG.md, fixtures/ (JSON sự kiện, batch-2x2.bin)
  docs/     chung        sơ đồ, CSDL, đề xuất ouro-db, doc-sach.html
```

## Build và test

| Phần | Lệnh | Ghi chú |
|---|---|---|
| engine | `cd engine && make` | build, vet, test (Go 1.22+). `make grade`, `make todo-list`, `make test-strict` (DBC_STRICT=1) |
| app | `cd app && make` | `cargo check` và `cargo test` cho workspace, không cần mạng (không có crate ngoài). `make grade` |
| app/ui | `cd app/ui && cargo run` | cần tải eframe 0.29 từ crates.io, **chưa check** |
| pool | `cd pool && make && make test` | `make asan` chạy test dưới ASan/UBSan, `make todo` |
| docs | `cd engine && make docs` | sinh lại trang tra sách từ dòng Đọc: ở Go, Rust, C và docs/*.md |

Quy ước hàm còn trống: Go `todo.ErrNotImplemented // TODO(Quân)`, Rust
`todokit::hollow!() // TODO(Rust)`, C `return DBC_ENOTIMPL; /* TODO(Quân) */`.

## Tiến độ dựng khung (13/12/2026)

- [x] Khảo sát và kế hoạch
- [x] engine (Go): 87 hàm còn trống, 46 trong số đó đã có test đo
- [x] app (Rust): 17 hàm còn trống, 21 test đang báo CHƯA LÀM
- [x] pool (C): 11 hàm còn trống, 5 test CHƯA LÀM
- [x] Hợp đồng API, đề xuất ouro-db
- [x] Sơ đồ trạng thái, luồng, CSDL, trang tra sách

Kiểm lần cuối: `go build`, `go vet`, `go test` qua hết; `cargo check --offline` không cảnh
báo, `cargo test --offline` đạt; `make && make test` ở pool đạt (gcc, `-Wall -Wextra
-Wconversion` không cảnh báo).

## Tự đánh giá

### Ổn

- **Hợp đồng chạy được ở cả hai phía ngay từ đầu.** Fixtures dùng chung; test Go đọc
  JSON sự kiện với DisallowUnknownFields (đạt), test Rust kiểm `batch-2x2.bin` khớp đặc tả
  (đạt). Lệch là đỏ.
- **Mỗi bên làm được một mình.** Rust có FakeEngine, Go test bằng httptest, C test thuần.
- **Phạm vi vừa hai người.** Một driver Postgres làm kỹ thay vì nhiều driver; phần khó
  nhưng đáng học (giao thức, introspection, parser chịu lỗi, lưới ảo) nằm trong lõi.
- **Ý mượn có nguồn.** Ba mức introspection, làm mới từng mảnh, tx thủ công, xem trước DML
  đều trích tài liệu DataGrip; không chép code DBeaver.
- **Nối Ouroboros không đụng nhánh nào của Ouroboros.** Mọi thứ ghi là đề xuất.

### Chưa ổn hoặc rủi ro

- **`app/ui` chưa từng biên dịch** vì cần tải eframe. Lần đầu build có thể lệch API
  eframe 0.29.
- **Parser SQL chịu lỗi tự viết là phần khó nhất phía Rust.** Nếu trễ, thu gọn gợi ý xuống
  từ khóa và tên bảng trước.
- **Tự viết pgwire thêm khoảng 4 tuần** so với pgx (điểm cần quyết số 1).
- **TLS chưa có** ở engine lẫn dbc-pool; ouro-db để `ssl_mode=prefer`. Không nên dùng với
  dữ liệu thật qua mạng tới khi có S8.
- **Kết quả theo trang dùng portal trong giao dịch READ ONLY**, nên câu chạy lâu giữ
  snapshot (VACUUM chờ). Cần hạn thời gian và cảnh báo trên ui.
- **DBCB giới hạn u32** (4 GiB mỗi cột mỗi trang) và chỉ chở text; đủ cho lưới, không đủ
  nếu sau cần kiểu nhị phân.
- **Số chương và mục sách** đã kiểm với mục lục ở nhiều chỗ; chỗ chưa chắc ghi “cần kiểm
  lại”. Docs Postgres đổi số chương theo phiên bản.
- **ouro-db là việc thêm vào BTL Ouroboros**, chỉ là đề xuất; nhóm Ouroboros phải đồng ý.
- **Sơ đồ Mermaid** chỉ vẽ khi trình duyệt tải được mermaid từ CDN; không mạng thì hiện mã.
- **Ngưỡng hiệu năng** trong HOP-DONG.md là mục tiêu ban đầu, chưa đo.
