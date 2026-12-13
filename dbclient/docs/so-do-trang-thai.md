# Sơ đồ trạng thái

Ba máy trạng thái chính. Tên trạng thái trùng hằng trong code: `session.State`
(engine/session/session.go), `ouro.DBState` (engine/ouro/ouro.go), sự kiện SSE
(api/HOP-DONG.md mục 3). Đổi sơ đồ thì đổi code, và ngược lại.

## 1. Session (một kết nối Postgres, một console)

```mermaid
stateDiagram-v2
    [*] --> opening: POST /v1/sessions
    opening --> idle: startup + SCRAM ok, ReadyForQuery 'I'
    opening --> closed: lỗi mạng hoặc xác thực
    idle --> running: Run
    running --> idle: xong, tx_mode auto
    running --> in_tx: xong, tx_mode manual (BEGIN ngầm)
    running --> cancelling: Cancel
    cancelling --> idle: nhận 57014, auto
    cancelling --> in_tx: nhận 57014, manual (tx vẫn mở? cần kiểm)
    in_tx --> running: Run
    in_tx --> idle: Commit hoặc Rollback
    running --> tx_failed: lỗi trong tx, ReadyForQuery 'E'
    tx_failed --> idle: Rollback
    idle --> closed: Close hoặc quá idle
    in_tx --> closed: Close (rollback trước)
    closed --> [*]
```

- `running` từ chối Run thứ hai bằng `busy` (409). DataGrip cũng một console một phiên.
- `in_tx` quá lâu giữ snapshot, làm VACUUM không dọn được: ui nên hiện cảnh báo sau 5 phút.
- Cancel trong tx thủ công: Postgres hủy câu, tx chuyển sang trạng thái lỗi ('E'), nên thực
  tế đi tới `tx_failed`. Cạnh `cancelling → in_tx` ở trên cần kiểm lại khi viết.

Câu hỏi (dễ → khó):

1. [luồng] ReadyForQuery mang một byte trạng thái I, T, E. Ánh xạ từng byte sang trạng thái
   Session nào?
   Đáp:
2. [bug] Mạng rớt khi đang `running`. Session đi về đâu, và app thấy sự kiện gì?
   Đáp:
3. [thiết kế] Có nên thêm trạng thái `reconnecting` tự nối lại? Rủi ro gì nếu đang `in_tx`?
   Đáp:

## 2. Một lần chạy (run) theo sự kiện SSE

```mermaid
stateDiagram-v2
    [*] --> started: mỗi câu
    started --> columns: câu trả dòng
    started --> done: câu không trả dòng (DDL, UPDATE)
    columns --> page
    page --> page: còn dòng, Execute(maxRows)
    page --> done: CommandComplete
    started --> error
    page --> error
    done --> started: câu tiếp theo
    done --> finished: hết câu
    error --> started: continue_on_error
    error --> finished
    finished --> [*]
```

Câu hỏi (dễ → khó):

1. [luồng] Câu `SELECT` trả 0 dòng có sự kiện `page` không? Lưới cần gì để vẽ tiêu đề cột?
   Đáp:
2. [phương pháp] Vì sao `notice` không có trong sơ đồ? (gợi ý: có thể tới bất kỳ lúc nào)
   Đáp:

## 3. Database trên ouro-db (ĐỀ XUẤT MỚI)

Xem `ouro-db-de-xuat.md`, mục Trạng thái của một database. Tóm tắt:
PENDING → PROVISIONING → READY → DELETING, nhánh lỗi tới FAILED sau khi Saga bù.

## 4. Một kết nối trong dbc-pool

```mermaid
stateDiagram-v2
    [*] --> READ_FIRST: accept
    READ_FIRST --> READ_FIRST: SSLRequest, trả 'N'
    READ_FIRST --> CLOSED: CancelRequest đã chuyển tiếp
    READ_FIRST --> CLOSED: không có tuyến, ErrorResponse 3D000
    READ_FIRST --> CONNECTING: có tuyến, connect không chặn
    CONNECTING --> RELAY: SO_ERROR = 0, gửi lại StartupMessage
    CONNECTING --> CLOSED: nối hỏng hoặc quá hạn
    RELAY --> CLOSED: EOF hoặc lỗi ở một phía
    CLOSED --> [*]
```

Đọc:
- The Linux Programming Interface (Kerrisk), Ch63 “Alternative I/O Models”, §63.4 The epoll API.
- PostgreSQL 14 Internals (Rogov), Ch2 “Isolation”.
