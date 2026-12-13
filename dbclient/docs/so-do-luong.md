# Sơ đồ luồng

## 1. Ctrl+Enter tới khi lưới hiện dữ liệu

```mermaid
sequenceDiagram
    participant U as Người dùng
    participant UI as dbc-app ui (Rust)
    participant SQ as sqlcore (Rust)
    participant E as dbc-engine api (Go)
    participant S as session (Go)
    participant PG as Postgres
    U->>UI: Ctrl+Enter
    UI->>SQ: split::at_cursor(text, caret)
    SQ-->>UI: câu tại con trỏ
    UI->>E: POST /v1/sessions/{sid}/runs
    E->>S: Run(req, sink) trong goroutine
    E-->>UI: run_id
    UI->>E: GET /v1/runs/{rid}/events (SSE)
    S->>PG: Parse, Bind, Describe, Execute(500), Sync
    PG-->>S: RowDescription, DataRow ×500, PortalSuspended
    S-->>E: sink.Columns, sink.Page
    E-->>UI: event columns, event page{0}
    UI->>E: GET /v1/runs/{rid}/pages/0
    E-->>UI: DBCB (theo cột)
    UI->>UI: grid::Batch::decode, vẽ ô đang thấy
    U->>UI: cuộn xuống cuối
    UI->>E: (engine đã tự lấy trang 1 khi app đọc trang 0)
    S->>PG: Execute(500)
    PG-->>S: DataRow…, CommandComplete
    E-->>UI: page{1}, done, finished
```

Điểm hiệu năng: trang đầu hiện trước khi câu chạy xong. Engine lấy trước một trang, nên
cuộn không phải chờ mạng tới Postgres.

Câu hỏi (dễ → khó):

1. [luồng] Vì sao app phải mở SSE ngay sau khi nhận run_id, không đợi?
   Đáp:
2. [bug] Người dùng bấm Cancel đúng lúc engine nhận CommandComplete. Postgres nhận
   CancelRequest khi không có câu nào chạy. Có hại không?
   Đáp:
3. [phương pháp] Đo “Ctrl+Enter tới trang đầu” thế nào cho đúng? Bắt đầu và kết thúc đồng hồ ở đâu?
   Đáp:

## 2. Sửa ô trên lưới rồi Submit

```mermaid
sequenceDiagram
    participant UI as dbc-app ui
    participant G as grid::pending
    participant E as dbc-engine
    participant ED as edit
    participant PG as Postgres
    UI->>G: set(row, col, giá trị mới)
    UI->>E: POST …/edits/preview {changes}
    E->>ED: Plan(changes)
    ED-->>E: UPDATE … WHERE pk=$ AND cột IS NOT DISTINCT FROM $cũ
    E-->>UI: statements (hiện cho người dùng xem)
    UI->>E: POST …/edits/apply
    E->>PG: BEGIN (nếu auto), các UPDATE, COMMIT
    PG-->>E: UPDATE 0 ở dòng 3 (ai đó đã sửa)
    E-->>UI: applied, conflicts [3]
    UI->>G: giữ dòng 3 tô đỏ, xóa các dòng đã áp
```

## 3. Từ lúc tạo database trên Ouroboros tới lúc chạy truy vấn (ĐỀ XUẤT MỚI)

```mermaid
sequenceDiagram
    participant UI as dbc-app
    participant E as dbc-engine (ouro)
    participant GW as Gateway
    participant DB as Database API (mới)
    participant C as Compute API
    participant P as dbc-pool (mới)
    participant PG as postgres container
    UI->>E: POST /v1/ouro/login
    E->>GW: POST /v1/login (IAM)
    GW-->>E: token
    UI->>E: POST /v1/ouro/databases {name: shop}
    E->>GW: POST /v1/databases + Idempotency-Key
    GW->>DB: chuyển tiếp
    DB-->>E: 202 PENDING
    DB->>C: POST /v1/instances (postgres:16 + volume)
    C-->>DB: RUNNING, IP
    DB->>PG: tạo role và database p1__shop
    DB->>P: ghi tuyến p1__shop, SIGHUP
    loop WaitReady, backoff + jitter
        E->>GW: GET /v1/databases/{id}
    end
    GW-->>E: READY, endpoint pool:6432
    E->>GW: POST /v1/databases/{id}/credentials
    GW-->>E: user, password (một lần)
    E->>E: lưu hồ sơ source=ouro-db, mật khẩu AES-GCM
    UI->>E: POST /v1/sessions
    E->>P: StartupMessage database=p1__shop
    P->>PG: nối và chuyển tiếp
    PG-->>E: SCRAM-SHA-256 (đi xuyên qua pool)
    E-->>UI: session_id, rồi chạy truy vấn như luồng 1
```

Câu hỏi (dễ → khó):

1. [luồng] Vì sao engine gửi `Idempotency-Key` khi tạo database?
   Đáp:
2. [bug] WaitReady không có jitter, 100 app cùng chờ. Gateway thấy gì?
   Đáp:

Đọc:
- PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.2.3 Extended Query (Execute với
  giới hạn dòng, PortalSuspended).
- Microservices Patterns (Richardson), Ch4 “Managing transactions with sagas”.
