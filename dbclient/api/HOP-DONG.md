# Hợp đồng API giữa dbc-app (Rust) và dbc-engine (Go), phiên bản 1

Tệp này là nguồn duy nhất cho mọi thứ đi qua ranh giới Rust ↔ Go. Phía Go cài trong
`engine/api/` (types.go, server.go, batch.go, sse.go), phía Rust cài trong
`app/crates/proto/` (lib.rs, sse.rs) và `app/crates/grid/` (decode.rs). Mẫu dữ liệu dùng chung ở
`api/fixtures/`; cả hai bên đọc cùng các tệp đó trong test.

**Quy tắc đổi:** đổi hợp đồng thì sửa tệp này, `types.go`, `proto/src/lib.rs` và
fixtures trong CÙNG một commit. Thêm trường tùy chọn thì không tăng phiên bản; đổi nghĩa,
xóa trường hay đổi định dạng lô thì tăng `api` (header và route `/v2`).

## 1. Khởi động và xác thực

1. App chạy `dbc-engine -addr 127.0.0.1:0 -data <thư mục dữ liệu>` như tiến trình con.
2. Engine in đúng MỘT dòng JSON ra stdout rồi mới nhận kết nối:
   `{"addr":"127.0.0.1:47800","token":"<32 byte hex>","api":"1"}`.
   App đọc dòng này; `api` khác "1" thì báo lỗi phiên bản và dừng.
3. Mọi request (trừ `GET /v1/health`) mang `Authorization: Bearer <token>`.
   Riêng `GET /v1/runs/{rid}/events` nhận thêm `?token=` vì EventSource không đặt header được.
4. Engine từ chối request có header `Host` khác `127.0.0.1:<port>` hoặc `localhost:<port>`
   (chống DNS rebinding từ trình duyệt). So token bằng so sánh thời gian hằng.
5. App chết thì stdin của engine đóng; engine thấy EOF trên stdin thì tắt êm. (Đề xuất,
   chưa có trong main.go: cần kiểm lại khi viết.)

Đọc: High Performance Browser Networking (Grigorik), Ch15 “XMLHttpRequest”, mục
Cross-Origin Resource Sharing (CORS), để hiểu vì sao trang web lạ vẫn gửi được request tới
127.0.0.1. The Linux Programming Interface (Kerrisk), Ch24 “Process Creation” và
Ch44 “Pipes and FIFOs” cho tiến trình con và ống stdout.

## 2. Bảng route

| Phương thức và đường dẫn | Thân vào | Trả | Ghi chú |
|---|---|---|---|
| `GET /v1/health` | | `Health{api, engine, drivers}` | không cần token |
| `GET /v1/connections` | | `[]Connection` | không bao giờ trả mật khẩu; `source` là local hoặc ouro-db |
| `POST /v1/connections` | `ConnectionIn` | `Connection` | `id` rỗng là tạo mới; mật khẩu mã hóa AES-GCM |
| `DELETE /v1/connections/{id}` | | 204 | 409 nếu còn session mở |
| `POST /v1/connections/test` | `ConnectionIn` | `{server_version, elapsed_ms}` | hạn 10 giây |
| `POST /v1/sessions` | `SessionIn{connection_id}` | `SessionOut{session_id, server_version, tx_mode, state}` | mở kết nối Postgres |
| `DELETE /v1/sessions/{sid}` | | 204 | rollback nếu đang trong tx |
| `GET /v1/sessions/{sid}/catalog` | | `Catalog` (JSON) | từ cache nếu fingerprint khớp |
| `POST /v1/sessions/{sid}/catalog/refresh` | `{objects?: []ObjRef}` | `Catalog` | rỗng là làm mới hết theo mức tự chọn |
| `POST /v1/sessions/{sid}/runs` | `RunIn` | `RunOut{run_id}` | 409 `busy` nếu session đang chạy |
| `POST /v1/sessions/{sid}/tx` | `TxIn{action, mode?}` | `{tx_status}` | commit, rollback, mode auto/manual |
| `POST /v1/sessions/{sid}/edits/preview` | `{changes: []Change}` | `{statements: []Stmt}` | chỉ sinh SQL, không chạy |
| `POST /v1/sessions/{sid}/edits/apply` | `{changes: []Change}` | `{applied, conflicts: []int}` | conflict là thay đổi lỗi vì giá trị cũ đã khác |
| `GET /v1/runs/{rid}/events` | | SSE | xem mục 3 |
| `GET /v1/runs/{rid}/pages/{n}?stmt=i` | | `application/x-dbcb` | xem mục 4 |
| `POST /v1/runs/{rid}/cancel` | | 202 | gửi CancelRequest trên kết nối mới |
| `POST /v1/runs/{rid}/export` | `{stmt, format: csv|json, path}` | `{rows, bytes}` | chạy lại câu, ghi thẳng ra tệp |
| `GET /v1/history?q=&limit=` | | `[]HistoryOut` | mới nhất trước |
| `GET /v1/snippets` | | `[]Snippet` | |
| `POST /v1/snippets` | `Snippet` | `Snippet` | |
| `POST /v1/ouro/login` | `{gateway, user, password}` | `{project_ids}` | **ĐỀ XUẤT MỚI**, xem `docs/ouro-db-de-xuat.md` |
| `GET /v1/ouro/databases` | | `[]Database` | **ĐỀ XUẤT MỚI** |
| `POST /v1/ouro/databases` | `CreateRequest` | `Database` (202) | **ĐỀ XUẤT MỚI**, engine theo dõi tới READY rồi tạo hồ sơ kết nối |

Mọi lỗi trả thân `Error{code, message, db?}` với mã HTTP:

| code | HTTP | Khi nào |
|---|---|---|
| `bad_request` | 400 | JSON hỏng, thiếu trường, giá trị ngoài miền |
| `unauthorized` | 401 | thiếu hoặc sai token |
| `not_found` | 404 | id không có; trang chưa tới |
| `busy` | 409 | session đang chạy câu khác; xóa kết nối còn session |
| `gone` | 410 | trang đã bị bỏ vì vượt `maxPages` (20) |
| `db_error` | 422 | Postgres trả ErrorResponse; `db` có SQLSTATE, vị trí, detail, hint |
| `not_implemented` | 501 | hàm còn trống trong khung (sẽ biến mất khi làm xong) |
| `internal` | 500 | còn lại; luôn kèm request id trong log |

## 3. Sự kiện SSE

`GET /v1/runs/{rid}/events` trả `text/event-stream`. Mỗi sự kiện:

```
id: 3
event: page
data: {"seq":3,"type":"page","stmt":0,"page":0,"page_rows":2}

```

- `seq` tăng dần từ 1 trong một lần chạy và trùng `id:`. Mất kết nối thì app nối lại với
  `Last-Event-ID: <seq cuối đã nhận>` (hoặc `?last=`); engine phát lại từ `seq+1`. Engine
  giữ toàn bộ sự kiện của run tới 5 phút sau `finished`.
- Mỗi 15 giây không có sự kiện thì engine gửi dòng chú thích `: ping` để giữ kết nối.
- Thứ tự cho mỗi câu `stmt`: `started` → (`columns` → `page`*)? → `notice`* → (`done` | `error`)
  → tiếp câu sau. Cuối cùng luôn có một `finished{tx_status}`.
- `catalog_changed{objects}` có thể đến sau `done` của một câu DDL; app gọi
  `catalog/refresh` với đúng các đối tượng đó.
- `error` dừng cả run, trừ khi `continue_on_error` = true.

| type | Trường dùng | Mẫu |
|---|---|---|
| `started` | `stmt`, `sql` | `fixtures/event-started.json` |
| `columns` | `columns[]{name, type_oid, type_name, table_oid, table_col, size}` | `fixtures/event-columns.json` |
| `page` | `page`, `page_rows` | `fixtures/event-page.json` |
| `notice` | `notice{severity, message, …}` | `fixtures/event-notice.json` |
| `done` | `tag`, `rows`, `elapsed_ms` | `fixtures/event-done.json` |
| `error` | `error{code, message, db}` | `fixtures/event-error.json` |
| `catalog_changed` | `objects[]` | `fixtures/event-catalog-changed.json` |
| `finished` | `tx_status` I, T hoặc E | `fixtures/event-finished.json` |

Đọc: High Performance Browser Networking (Grigorik), Ch16 “Server-Sent Events (SSE)”, mục
Event Stream Protocol (định dạng `id:`, `event:`, `data:`, `retry:`). Designing Data-Intensive Applications (Kleppmann), Ch11 “Stream Processing”
cho ý tưởng phát lại theo offset.

## 4. Lô DBCB v1

`GET /v1/runs/{rid}/pages/{n}?stmt=i` trả `Content-Type: application/x-dbcb`. Lô theo cột,
mọi giá trị là text như Postgres trả ở định dạng text. Mọi số nguyên little-endian.

```
magic   4 byte  "DBCB"
version u8      1
flags   u8      0 (dành riêng, bên đọc bỏ qua bit lạ)
pad     u16     0
ncols   u32
nrows   u32
mỗi cột, theo thứ tự cột trong sự kiện columns:
  nullmap  ceil(nrows/8) byte; bit i (bit thấp trước) = 1 là dòng i NULL
  offsets  (nrows+1) × u32; offsets[0] = 0; ô i = data[offsets[i] : offsets[i+1]]
  datalen  u32 = offsets[nrows]
  data     datalen byte (UTF-8 hoặc bytea dạng hex \x…)
```

- Ô NULL có độ dài 0 và bit NULL = 1; chuỗi rỗng có độ dài 0 và bit = 0.
- Bên đọc phải kiểm: magic, version, `offsets` không giảm, `offsets[nrows] == datalen`,
  tổng kích thước khớp độ dài thân. Sai thì báo lỗi, không đọc quá biên.
- Giới hạn: một cột của một trang tối đa 4 GiB (u32). Trang mặc định 500 dòng, tối đa 10 000.
- Mẫu: `fixtures/batch-2x2.bin`, 54 byte, cột `id` (1, 2) và `name` ("An", NULL).
- Vì sao không dùng Arrow IPC: Arrow đúng hơn về kiểu nhưng cần thư viện lớn ở cả hai
  phía; DBCB đủ cho lưới chỉ hiển thị text. Nếu sau cần, chuyển sang Arrow và tăng `api`.

Đọc: Designing Data-Intensive Applications (Kleppmann), Ch3 “Storage and Retrieval”, mục
Column-Oriented Storage. Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron),
Ch2 “Representing and Manipulating Information”, §2.1.3 Addressing and Byte Ordering.

## 5. Ngưỡng hiệu năng (để test và benchmark)

| Việc | Ngưỡng |
|---|---|
| Ctrl+Enter tới khi trang đầu (500 dòng) hiện trên lưới, localhost | dưới 150 ms |
| Mã hóa một trang 500 dòng × 20 cột (EncodeBatch) | dưới 2 ms |
| Giải mã cùng trang (Batch::decode) | dưới 1 ms, không cấp phát theo từng ô |
| Bộ nhớ engine cho một run giữ 20 trang | dưới 50 MiB với ô trung bình 100 byte |
| Cancel tới khi nhận `error` 57014 | dưới 500 ms |

Các ngưỡng này là mục tiêu ban đầu, cần đo lại khi có bản chạy được.

## Câu hỏi (dễ → khó)

1. [luồng] Vì sao engine in addr và token ra stdout thay vì app chọn cổng cố định?
   Đáp:
2. [bug] App nhận `page` seq 7 rồi mất mạng, nối lại với Last-Event-ID 7. Engine đã bỏ
   trang đó vì vượt maxPages. App phải làm gì khi GET trang trả 410?
   Đáp:
3. [phương pháp] Lưới chỉ cần ô đang thấy. Vì sao vẫn chọn lô theo cột thay vì theo hàng?
   (gợi ý: sắp xếp và đo độ rộng cột)
   Đáp:
4. [thiết kế] Nếu sau này app chạy trên máy khác engine (engine trên server), phần nào
   của hợp đồng phải đổi? (gợi ý: TLS, token, Host)
   Đáp:
