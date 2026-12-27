# Kế hoạch dbclient: DataGrip bản nhẹ

Dựa trên `KHAO-SAT.md`. Nhóm hai người: **Quân viết Go và C**, **bạn của Quân viết
Rust**. Quy mô thoải mái nhưng phải xong được phần lõi trong khoảng 16 tuần.

## 1. Kiến trúc chọn

Lõi tách khỏi giao diện, giống DBeaver tách plugin model khỏi plugin UI và
CloudBeaver chạy lõi trên server [KHAO-SAT §2, §3].

```
┌──────────────────────── máy người dùng ────────────────────────┐
│                                                                 │
│  dbc-app (Rust, egui)                                           │
│   ├─ sqlcore: tách câu, tô màu, phân tích chịu lỗi, gợi ý, lint │
│   ├─ grid: giải mã lô nhị phân, lưới ảo, sắp xếp, sửa ô         │
│   └─ proto: kiểu của hợp đồng API, client HTTP + SSE            │
│          │  HTTP/JSON + SSE, lô kết quả nhị phân DBCB           │
│          ▼  (127.0.0.1, token cục bộ)                           │
│  dbc-engine (Go)                                                │
│   ├─ api: server HTTP, SSE, mã hóa DBCB                         │
│   ├─ session: phiên, giao dịch, chạy truy vấn, chia trang, hủy  │
│   ├─ pgwire: client giao thức Postgres tự viết (SCRAM, portal)  │
│   ├─ catalog: introspection 3 mức, cache đĩa, làm mới từng mảnh │
│   ├─ edit: thay đổi chờ → UPDATE/INSERT/DELETE theo khóa chính  │
│   ├─ store: hồ sơ kết nối, lịch sử, snippet, bí mật mã hóa      │
│   ├─ export: CSV, JSON                                          │
│   └─ ouro: client Ouroboros (IAM, ouro-db qua Gateway)          │
│          │  giao thức Postgres (TCP, TLS khi có)                │
└──────────┼──────────────────────────────────────────────────────┘
           ▼
   PostgreSQL bất kỳ  ──hoặc──  Ouroboros: dbc-pool (C, epoll) → container Postgres
```

Lý do chọn tách hai tiến trình:

1. **Ranh giới ngôn ngữ trùng ranh giới tiến trình.** Không cần FFI giữa Rust và Go
   (cgo chậm khi gọi nhiều lần, LGO2 Ch16 "Cgo Is for Integration, Not
   Performance"). Hai người làm song song, chỉ cần giữ hợp đồng `api/HOP-DONG.md`.
2. **Một lõi, nhiều client.** Cùng engine phục vụ app desktop, trang web sau này và
   console của Ouroboros, đúng cách CloudBeaver dùng lại lõi DBeaver.
3. **Engine chạy gần CSDL được.** Trong Ouroboros, engine chạy cạnh database, app chỉ
   nhận từng trang kết quả qua mạng.

Cái giá: thêm một bước mạng và một lần mã hóa. Bù lại bằng lô nhị phân theo cột
(DBCB) và chạy qua localhost. Có ngưỡng đo trong `HOP-DONG.md`.

## 2. Phần lõi, phần làm sau, phần không làm

### Lõi (bắt buộc, khoảng 16 tuần)

| # | Tính năng | Ai | Vì sao lõi |
|---|---|---|---|
| L1 | Hồ sơ kết nối Postgres, mật khẩu cất mã hóa, thử kết nối | Go + Rust (form) | Không có thì không dùng được |
| L2 | Client giao thức Postgres tự viết: startup, SCRAM-SHA-256, simple query, extended query, chia trang bằng portal, hủy truy vấn | Go | Lõi kỹ thuật, đúng hướng infrastructure |
| L3 | Phiên và giao dịch: auto-commit hoặc thủ công, commit, rollback, giới hạn thời gian | Go | DataGrip có Manual transaction mode [G3] |
| L4 | Chạy truy vấn, trả trang 500 dòng qua SSE, nhiều result set, lỗi có vị trí | Go + Rust | Việc chính của công cụ |
| L5 | Introspection mức 1 và 2: schema, bảng, view, cột, khóa, chỉ mục, khóa ngoại, hàm; cache đĩa; làm mới từng mảnh sau DDL | Go | Nền cho cây và gợi ý [G2, G7] |
| L6 | Cây đối tượng (explorer) | Rust | |
| L7 | Soạn SQL: tô màu, tách câu (kể cả `$$`), chạy câu tại con trỏ | Rust | |
| L8 | Gợi ý: từ khóa, bảng, cột, alias, theo phạm vi câu | Rust | Kiểu semantic của DBeaver [D2] |
| L9 | Lưới kết quả ảo hóa (cuộn mượt 1 triệu dòng), sắp xếp, sao chép | Rust | |
| L10 | Sửa dữ liệu bảng có khóa chính: ô chờ, xem trước DML, Submit trong giao dịch, Revert | Rust (ghi thay đổi) + Go (sinh và chạy DML) | Giống data editor DataGrip [G3] |
| L11 | Cảnh báo UPDATE hoặc DELETE không có WHERE trước khi chạy | Rust | Rẻ, tránh tai nạn |
| L12 | Lịch sử truy vấn và snippet | Go + Rust | DataGrip có Local History [G1] |
| L13 | Xuất CSV, JSON | Go | |
| L14 | Tạo database trên Ouroboros và kết nối vào | Go | Phần nối hai dự án, xem `docs/ouro-db-de-xuat.md` |

### Làm sau (khi lõi chạy ổn)

| # | Tính năng | Ai | Vì sao để sau |
|---|---|---|---|
| S1 | **dbc-pool**: connection pooler bằng C (epoll), gộp kết nối theo giao dịch, định tuyến theo tên database | Quân (C) | Dùng làm cổng vào ouro-db. Lớn, cần ouro-db có trước |
| S2 | Explain plan dạng cây từ `EXPLAIN (FORMAT JSON)`, flame graph | Go (lấy) + Rust (vẽ) | DataGrip có [G5]; cần lưới và cây chạy trước |
| S3 | ER diagram từ khóa ngoại đã nạp | Rust | Chỉ là cách vẽ khác của dữ liệu L5 |
| S4 | So sánh schema và sinh script migration | Go | Đẹp cho CV; DBeaver chỉ để ở bản trả phí [D3] |
| S5 | Introspection mức 3 (mã nguồn hàm, view), DDL viewer | Go | |
| S6 | Nhập CSV bằng `COPY FROM STDIN` | Go | Cần thêm luồng COPY của giao thức |
| S7 | Driver thứ hai (MySQL) để chứng minh interface `driver` | Go | Kiểm thiết kế, không cần cho demo |
| S8 | SSH tunnel, TLS client certificate | Go | |
| S9 | Định dạng SQL (formatter) | Rust | |
| S10 | API gRPC thay HTTP/JSON | Cả hai | Giống Ouroboros: JSON trước, gRPC sau |

### Không làm (và lý do)

- **Hàng trăm driver, NoSQL**: DBeaver cần 130+ plugin và JDBC cho việc này [D1].
  Hai người không theo nổi; một driver làm kỹ có giá trị học hơn.
- **AI viết SQL**: không dạy gì về hệ thống, và cả hai công cụ đã có [G1, D1].
- **Tích hợp Git, refactor đổi tên xuyên CSDL, debugger PL/pgSQL, visual query builder,
  dashboard, xem dữ liệu bản đồ**: nhiều công, ít liên quan tới hướng infrastructure.
- **Hệ plugin kiểu OSGi**: chỉ cần interface Go rõ ràng.
- **Chia sẻ nhóm, SSO**: để Ouroboros IAM lo nếu cần.

## 3. Chia việc

| Phần | Người | Ngôn ngữ | Lý do |
|---|---|---|---|
| `sqlcore` (lexer, tách câu, parser chịu lỗi, phạm vi tên, gợi ý, lint, tô màu) | Bạn | Rust | Chạy mỗi lần gõ phím, cần nhanh và không dừng GC. Enum và pattern matching của Rust hợp với cây cú pháp |
| `grid` (giải mã DBCB, lưới ảo, sắp xếp, thay đổi chờ) | Bạn | Rust | Hàng triệu ô, cần bố trí bộ nhớ theo cột, không cấp phát mỗi khung hình |
| `app` (desktop egui: explorer, editor, lưới, form) | Bạn | Rust | Giao diện là của client; một ngôn ngữ cho cả app |
| `proto` (kiểu hợp đồng phía Rust, client HTTP và SSE) | Bạn | Rust | |
| `engine` (api, session, pgwire, catalog, edit, store, export, ouro) | Quân | Go | Phần dịch vụ, mạng và đồng thời, giống ouro-cloud Quân đang viết; goroutine cho mỗi phiên |
| `pool` (dbc-pool) | Quân | C | epoll, quản lý bộ đệm tay, đúng kế hoạch ouro-net bằng C của Ouroboros |
| `api/HOP-DONG.md` và `api/fixtures/` | Cả hai | | Viết chung tuần đầu, đổi gì phải cùng duyệt |
| ouro-db (phía Ouroboros) | Quân | Go | Nằm trong ouro-cloud |

Tải việc tương đối cân: phía Rust có parser và giao diện (nhiều code), phía Quân có
giao thức, introspection và pooler (nhiều chi tiết hệ thống). Số hàm lõi để trống
lúc dựng khung: xem `make todo` ở `engine/`, `make grade` ở `app/`, `make todo` ở `pool/`.

Cách làm việc chung:

- Mỗi bên chạy được một mình: phía Rust có `proto::fake` (engine giả trả dữ liệu từ
  `api/fixtures/`), phía Go test bằng `httptest`.
- Thay đổi hợp đồng: sửa `api/HOP-DONG.md` và fixtures trong cùng một PR, test hai
  bên cùng đọc fixtures nên lệch là đỏ.

## 4. Lộ trình 16 tuần

| Tuần | Quân (Go, C) | Bạn (Rust) | Mốc chung |
|---|---|---|---|
| 1 | Viết chung hợp đồng API, fixtures | Như bên trái | Hai bên đọc được fixtures |
| 2–5 | pgwire: khung tin nhắn, startup, SCRAM, simple query; store hồ sơ kết nối | lexer, tách câu, tô màu; app khung, form kết nối, chạy với engine giả | Kết nối được Postgres thật, chạy `SELECT 1` từ app |
| 6–9 | extended query, chia trang portal, hủy, phiên, giao dịch, SSE, DBCB | giải mã DBCB, lưới ảo, sắp xếp, sao chép | Chạy truy vấn 1 triệu dòng, cuộn mượt, hủy được |
| 10–13 | introspection mức 1 và 2, cache đĩa, làm mới từng mảnh | parser chịu lỗi, phạm vi tên, gợi ý, cây explorer | Gõ `SELECT a. ` gợi ý đúng cột |
| 14–16 | edit → DML, lịch sử, xuất; client ouro | thay đổi chờ, xem trước DML, cảnh báo thiếu WHERE | Demo: tạo DB trên Ouroboros, sửa dữ liệu, xuất CSV |
| sau | dbc-pool (C), ouro-db, explain, ER, so sánh schema | explain dạng cây, ER, formatter | |

## 5. Điểm Quân cần quyết

1. **Tự viết client giao thức Postgres hay dùng pgx.** Khung chọn tự viết (đúng mục
   tiêu học) nhưng đặt sau interface `driver.Conn`, nên đổi sang pgx chỉ là thêm một
   adapter. Tự viết thêm khoảng 4 tuần.
2. **Giao diện egui hay Tauri.** Khung chọn egui: Rust thuần, lưới ảo dễ làm hiệu năng
   cao. Tauri đẹp hơn và dùng được HTML, nhưng lưới lớn phải làm bằng JavaScript.
   Nên để bạn Rust quyết.
3. **Lưu cục bộ bằng tệp JSON Lines hay SQLite.** Khung dùng interface `store.Store`
   và một bản tệp đơn giản để build không cần tải gì; thiết kế bảng trong
   `docs/csdl.md` viết cho SQLite. Khi lịch sử lớn (tìm kiếm, lọc) thì nên chuyển SQLite.
4. **dbc-pool (C) có vào lõi không.** Khung để ở phần làm sau, nối với ouro-db.
5. **Tên dự án.** Khung tạm gọi `dbclient`, chương trình `dbc-engine`, `dbc-app`, `dbc-pool`.
6. **Giấy phép**: dự án làm chung với nhóm khác, nên chốt giấy phép trước khi đẩy code
   ra repo riêng.
