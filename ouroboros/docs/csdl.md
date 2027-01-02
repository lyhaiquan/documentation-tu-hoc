# Thiết kế CSDL cho lớp dịch vụ

Mỗi service một database PostgreSQL riêng (SPEC: "service không đọc DB của service
khác"). Vì vậy **khóa ngoại chỉ có trong cùng một service**. Ví dụ `instances.project_id`
trỏ tới project của IAM nhưng KHÔNG có khóa ngoại: Compute chỉ biết `project_id`
qua Principal mà Gateway gắn vào, hoặc qua sự kiện `ProjectCreated`.

Cột lấy theo struct và interface trong khung (`cloud/*/…go`). Thứ mình thêm (chỉ
mục, ràng buộc, bảng phụ) có giải thích "vì sao"; thứ khung chưa có ghi rõ
**(đề xuất mới)**. Đây là bản tham khảo để Quân viết migration, không phải code
đã chạy: Quân sửa thoải mái.

Quy ước chung:

- ID là `text` vì khung dùng `string`. Có thể đổi sang `uuid` (đề xuất mới) nếu
  Quân sinh ID bằng UUID v7, để chỉ mục nhỏ hơn và có thứ tự theo thời gian.
- Thời gian là `timestamptz`, lưu UTC; đổi sang Asia/Ho_Chi_Minh chỉ khi hiển thị
  hoặc khi cắt kỳ hóa đơn.
- Tiền là `bigint` VND, không dùng số thực (comment của `billing.Price`).

Bảng `outbox` và `processed_events` giống nhau ở mọi service nên vẽ một lần ở
mục cuối.

## 1. IAM

Code: `cloud/iam/iam.go` (`User`, `Project`, `Membership`, `APIKey`, `Repo`).

```mermaid
erDiagram
    users ||--o{ projects : "sở hữu (owner_id)"
    users ||--o{ memberships : "là thành viên"
    projects ||--o{ memberships : "có thành viên"
    projects ||--o{ api_keys : "có khóa"

    users {
        text id PK
        text email UK "lưu dạng chữ thường"
        bytea password_hash "argon2id, không bao giờ lưu mật khẩu gốc"
        timestamptz created_at
    }
    projects {
        text id PK
        text name
        text owner_id FK
        timestamptz created_at
    }
    memberships {
        text project_id PK, FK
        text user_id PK, FK
        text role "admin hoặc member"
    }
    api_keys {
        text id PK
        text project_id FK
        bytea hash "chỉ lưu băm của khóa"
        text prefix "vài ký tự đầu để nhận ra khóa"
        boolean revoked
        timestamptz created_at
    }
```

```sql
CREATE TABLE users (
    id            text PRIMARY KEY,
    email         text NOT NULL,
    password_hash bytea NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
);
-- Email trùng phải ra ErrConflict (comment Repo.CreateUser). Đặt UNIQUE trên
-- lower(email) để "A@b.c" và "a@b.c" không thành hai tài khoản.
CREATE UNIQUE INDEX users_email_lower ON users (lower(email));

CREATE TABLE projects (
    id         text PRIMARY KEY,
    name       text NOT NULL,
    owner_id   text NOT NULL REFERENCES users(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE memberships (
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id    text NOT NULL REFERENCES users(id),
    role       text NOT NULL CHECK (role IN ('admin', 'member')),
    PRIMARY KEY (project_id, user_id)
);
-- PK phục vụ Repo.Membership(projectID, userID). Chỉ mục này cho câu hỏi ngược
-- "user này ở những project nào" (đề xuất mới, khung chưa có hàm đó).
CREATE INDEX memberships_user ON memberships (user_id);

CREATE TABLE api_keys (
    id         text PRIMARY KEY,           -- KeyByID: tra thẳng bằng PK
    project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    hash       bytea NOT NULL,
    prefix     text NOT NULL,
    revoked    boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX api_keys_project ON api_keys (project_id);
```

Vì sao như vậy:

- `CreateProject(p, owner)` ghi `projects` và `memberships` của chủ trong CÙNG một
  transaction, cùng dòng outbox `ProjectCreated`.
- Khóa API dạng `<id>.<bí mật>`: tra hàng bằng `id` (PK), rồi so băm của phần bí
  mật bằng so sánh thời gian hằng. Không cần chỉ mục trên `hash`.
- `RevokeKey` chỉ đặt `revoked = true` và phát `KeyRevoked`, không xóa hàng, để
  còn tra lại lịch sử.

Câu hỏi:

1. [luồng] Vì sao không đặt UNIQUE trên `email` thô mà trên `lower(email)`? Còn
   cách nào khác (gợi ý: kiểu `citext`)?
   Đáp:
2. [bug] Xóa một user đang là `owner_id` của project thì sao? Chọn `ON DELETE`
   nào cho `projects.owner_id`, và vì sao không chọn CASCADE?
   Đáp:

## 2. Compute

Code: `cloud/compute/compute.go` (`Instance`, `Tx`: Insert, Get, Update, List,
Emit), `cloud/compute/state.go`.

```mermaid
erDiagram
    instances {
        text id PK
        text project_id "không có FK: project nằm ở IAM"
        text image
        numeric cpu "lớn hơn 0"
        bigint memory_mb
        text state "PENDING RUNNING STOPPING STOPPED FAILED"
        inet ip "có khi RUNNING"
        text reason "lý do FAILED"
        bigint version "khóa lạc quan"
        timestamptz created_at
        timestamptz updated_at
    }
```

```sql
CREATE TABLE instances (
    id         text PRIMARY KEY,
    project_id text NOT NULL,
    image      text NOT NULL CHECK (image <> ''),
    cpu        numeric(6,3) NOT NULL CHECK (cpu > 0),
    memory_mb  bigint NOT NULL CHECK (memory_mb > 0),
    state      text NOT NULL CHECK (state IN
               ('PENDING', 'RUNNING', 'STOPPING', 'STOPPED', 'FAILED')),
    ip         inet,
    reason     text NOT NULL DEFAULT '',
    version    bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    -- RUNNING thì phải có IP (đề xuất mới, chặn lỗi quên ghi IP ở bước 4 Saga)
    CHECK (state <> 'RUNNING' OR ip IS NOT NULL)
);
-- Tx.List(projectID): luôn lọc theo project, sắp theo thời gian tạo.
CREATE INDEX instances_project_created ON instances (project_id, created_at DESC);
-- Chỉ mục một phần cho việc quét instance kẹt ở PENDING hoặc STOPPING quá lâu
-- (đề xuất mới: tác vụ dọn Saga treo). Nhỏ vì đa số hàng đã ở trạng thái cuối.
CREATE INDEX instances_stuck ON instances (updated_at)
    WHERE state IN ('PENDING', 'STOPPING');
```

`Tx.Update` dùng khóa lạc quan:

```sql
UPDATE instances
SET state = $2, ip = $3, reason = $4, version = version + 1, updated_at = now()
WHERE id = $1 AND version = $5;
-- 0 hàng bị đổi → trả ErrConflict (có người đổi trước mình)
```

Câu hỏi:

1. [luồng] Bảng chỉ có CHECK cho tập trạng thái, không chặn được bước chuyển
   sai (STOPPED về RUNNING). Bước chuyển được kiểm ở đâu? Có nên kiểm thêm trong
   câu UPDATE (`WHERE state = <from>`) không?
   Đáp:
2. [bug] CPU lưu `numeric` nhưng Go dùng `float64`. Ví dụ 0.1 + 0.2 khi Quota cộng
   dồn có thể ra gì? Lưu "millicpu" kiểu `bigint` (đề xuất mới) giải quyết thế nào?
   Đáp:

## 3. Quota

Code: `cloud/quota/quota.go` (`Limits`, `Usage = Limits`, `Store`, `Tx`:
Usage FOR UPDATE, Reservation, SaveReservation, DeleteReservation, AddUsage),
`contracts.Reservation`.

```mermaid
erDiagram
    limits ||--|| usage : "cùng project_id"
    limits ||--o{ reservations : "giữ chỗ trong hạn mức"

    limits {
        text project_id PK
        numeric cpu
        bigint memory_mb
        int instances
        bigint storage_mb
    }
    usage {
        text project_id PK, FK
        numeric cpu "tổng đang giữ"
        bigint memory_mb
        int instances
        bigint storage_mb
    }
    reservations {
        text id PK "instance ID hoặc object ID"
        text project_id FK
        numeric cpu
        bigint memory_mb
        int instances
        bigint storage_mb
        timestamptz created_at
    }
```

```sql
CREATE TABLE limits (
    project_id text PRIMARY KEY,
    cpu        numeric(8,3) NOT NULL CHECK (cpu >= 0),
    memory_mb  bigint NOT NULL CHECK (memory_mb >= 0),
    instances  int    NOT NULL CHECK (instances >= 0),
    storage_mb bigint NOT NULL CHECK (storage_mb >= 0)
);

CREATE TABLE usage (
    project_id text PRIMARY KEY REFERENCES limits(project_id),
    cpu        numeric(8,3) NOT NULL DEFAULT 0 CHECK (cpu >= 0),
    memory_mb  bigint NOT NULL DEFAULT 0 CHECK (memory_mb >= 0),
    instances  int    NOT NULL DEFAULT 0 CHECK (instances >= 0),
    storage_mb bigint NOT NULL DEFAULT 0 CHECK (storage_mb >= 0)
);

CREATE TABLE reservations (
    id         text PRIMARY KEY,   -- Reserve hai lần cùng ID = một lần (idempotent)
    project_id text NOT NULL REFERENCES limits(project_id),
    cpu        numeric(8,3) NOT NULL DEFAULT 0,
    memory_mb  bigint NOT NULL DEFAULT 0,
    instances  int    NOT NULL DEFAULT 0,
    storage_mb bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reservations_project ON reservations (project_id);
```

Vì sao như vậy:

- `usage` tách khỏi `limits` để `SELECT … FOR UPDATE` chỉ khóa hàng usage của MỘT
  project: hai `Reserve` cùng project phải xếp hàng, khác project thì chạy song song.
  Đây là cách chặn write skew mà comment của `Reserve` nhắc.
- `reservations.id` là PK: `Reserve` thấy đã có hàng thì trả nil, không cộng lần hai.
  `Release` xóa hàng rồi trừ usage; không có hàng thì trả nil.
- CHECK `>= 0` trên `usage` là lưới an toàn cuối: Release lặp mà lỡ trừ hai lần
  thì transaction lỗi thay vì usage âm.
- Hạn mức mặc định cho project mới lấy từ đâu (nghe `ProjectCreated` rồi chèn
  `limits` và `usage`?) khung chưa có: (đề xuất mới).

Câu hỏi:

1. [luồng] Có thể bỏ bảng `usage` và tính bằng `SUM` trên `reservations` mỗi lần
   Reserve không? Khi đó khóa cái gì để chặn hai Reserve đồng thời?
   Đáp:
2. [phương pháp] Ở mức cô lập SERIALIZABLE thì có cần `FOR UPDATE` nữa không?
   Đổi lại phải xử lý lỗi gì (mã 40001)?
   Đáp:

## 4. Billing

Code: `cloud/billing/billing.go` (`UsageRecord`, `Invoice`, `Line`, `Repo`:
OpenRecord, CloseRecord, Records, SaveInvoice). `Rates` là cấu hình của service,
không nằm trong DB.

```mermaid
erDiagram
    invoices ||--|{ invoice_lines : "gồm các dòng"

    usage_records {
        bigint id PK "đề xuất mới, khung chưa có ID"
        text project_id
        text resource_id "instance ID hoặc object ID"
        text kind "instance hoặc object"
        numeric cpu
        bigint memory_mb
        bigint size_bytes
        timestamptz start_at "thời điểm xảy ra, không phải lúc nhận"
        timestamptz end_at "NULL khi còn chạy"
    }
    invoices {
        text id PK
        text project_id
        text period "ví dụ 2026-12"
        bigint total_vnd
        timestamptz issued_at
    }
    invoice_lines {
        text invoice_id PK, FK
        int line_no PK
        text description
        text quantity "chỉ để hiển thị"
        bigint vnd
    }
```

```sql
CREATE TABLE usage_records (
    id          bigserial PRIMARY KEY,
    project_id  text NOT NULL,
    resource_id text NOT NULL,
    kind        text NOT NULL CHECK (kind IN ('instance', 'object')),
    cpu         numeric(6,3) NOT NULL DEFAULT 0,
    memory_mb   bigint NOT NULL DEFAULT 0,
    size_bytes  bigint NOT NULL DEFAULT 0,
    start_at    timestamptz NOT NULL,
    end_at      timestamptz,
    CHECK (end_at IS NULL OR end_at >= start_at)
);
-- Mỗi tài nguyên chỉ có MỘT bản ghi đang mở. CloseRecord(resourceID) tìm đúng
-- hàng này; OpenRecord lặp sẽ vấp UNIQUE thay vì mở hai bản ghi.
CREATE UNIQUE INDEX usage_open_one ON usage_records (resource_id)
    WHERE end_at IS NULL;
-- Records(project, from, to): lấy bản ghi giao với [from, to).
CREATE INDEX usage_project_start ON usage_records (project_id, start_at);

CREATE TABLE invoices (
    id         text PRIMARY KEY,
    project_id text NOT NULL,
    period     text NOT NULL CHECK (period ~ '^[0-9]{4}-[0-9]{2}$'),
    total_vnd  bigint NOT NULL CHECK (total_vnd >= 0),
    issued_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (project_id, period)   -- IssueInvoice chạy lại không ra hóa đơn thứ hai
);

CREATE TABLE invoice_lines (
    invoice_id  text NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    line_no     int  NOT NULL,
    description text NOT NULL,
    quantity    text NOT NULL,
    vnd         bigint NOT NULL,
    PRIMARY KEY (invoice_id, line_no)
);
```

Câu hỏi:

1. [bug] `InstanceStopped` tới trước `InstanceStarted` (lệch thứ tự). Với chỉ mục
   `usage_open_one`, `CloseRecord` không tìm thấy hàng mở thì nên làm gì?
   Đáp:
2. [luồng] Câu truy vấn của `Records(project, from, to)` viết thế nào để lấy cả
   bản ghi bắt đầu trước `from` mà vẫn còn chạy? Chỉ mục `(project_id, start_at)`
   giúp được tới đâu?
   Đáp:

## 5. Object (metadata)

Code: `cloud/object/object.go` (`Meta`, `Repo`: Put, Get, Delete). Byte của object
nằm ở `BlobBackend`, không nằm trong DB.

```mermaid
erDiagram
    objects {
        text project_id PK
        text bucket PK
        text key PK
        text blob_key UK "khóa thật trong BlobBackend"
        bigint size_bytes
        text sha256 "64 ký tự hex"
        text content_type
        timestamptz created_at
    }
    blob_gc {
        text blob_key PK "đề xuất mới"
        timestamptz delete_after
    }
```

```sql
CREATE TABLE objects (
    project_id   text NOT NULL,
    bucket       text NOT NULL CHECK (bucket ~ '^[a-z0-9][a-z0-9.-]{2,62}$'),
    key          text COLLATE "C" NOT NULL CHECK (key <> '' AND key NOT LIKE '%..%'),
    blob_key     text NOT NULL UNIQUE,
    size_bytes   bigint NOT NULL CHECK (size_bytes >= 0),
    sha256       text NOT NULL CHECK (length(sha256) = 64),
    content_type text NOT NULL DEFAULT 'application/octet-stream',
    created_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (project_id, bucket, key)
);

-- (đề xuất mới) Hàng đợi dọn blob mồ côi: blob cũ sau khi ghi đè, hoặc blob đã
-- ghi mà Repo.Put lỗi. Một tác vụ nền xóa blob khi quá delete_after.
CREATE TABLE blob_gc (
    blob_key     text PRIMARY KEY,
    delete_after timestamptz NOT NULL
);
```

Vì sao như vậy:

- PK `(project_id, bucket, key)` là đúng câu hỏi của `Repo.Get`, và vì cột đầu
  là project nên dữ liệu các tenant không lẫn vào nhau.
- `key COLLATE "C"` để so sánh theo byte: liệt kê theo tiền tố (`key >= 'a/' AND
  key < 'a0'`) dùng được PK. Collation theo ngôn ngữ sẽ làm sai thứ tự đó.
- `blob_key` UNIQUE và luôn MỚI mỗi lần PUT: hai PUT cùng khóa không ghi đè lên
  cùng một tệp; ai commit meta sau thì thắng.
- Bucket chưa phải một bảng vì khung chưa có API tạo bucket. Nếu thêm (đề xuất
  mới) thì `objects.(project_id, bucket)` là FK tới `buckets`.

Câu hỏi:

1. [bug] Ghi đè khóa `k`: meta mới commit, xóa blob cũ thất bại. Bảng `blob_gc`
   giúp gì, và nên chèn hàng vào nó ở transaction nào?
   Đáp:
2. [luồng] Vì sao CHECK trong DB vẫn cần dù `PutObject` đã kiểm tên khóa trước?
   Đáp:

## 6. Outbox và khử trùng (mọi service có phát hoặc nghe sự kiện)

Code: `contracts.Event`, `cloud/outbox/outbox.go` (`Store`: Pending, MarkSent;
`Dedup`: Seen, Mark). Service có `outbox`: IAM, Compute, Object, Quota, Billing.
Service có `processed_events`: những nơi nghe sự kiện, ít nhất Compute (Saga) và
Billing.

```mermaid
erDiagram
    outbox {
        bigint seq PK "thứ tự ghi, relay gửi theo seq"
        text id UK "Event.ID, duy nhất toàn cục"
        text topic "ví dụ compute.instance"
        text type "ví dụ InstanceStarted"
        text aggregate_id "khóa partition"
        timestamptz occurred_at
        bytea payload
        timestamptz sent_at "NULL là chưa gửi"
    }
    processed_events {
        text consumer_group PK
        text event_id PK
        timestamptz processed_at
    }
```

```sql
CREATE TABLE outbox (
    seq          bigserial PRIMARY KEY,
    id           text NOT NULL UNIQUE,
    topic        text NOT NULL,
    type         text NOT NULL,
    aggregate_id text NOT NULL,
    occurred_at  timestamptz NOT NULL,
    payload      bytea NOT NULL,
    sent_at      timestamptz
);
-- Pending(limit): chỉ mục một phần, chỉ chứa hàng chưa gửi nên luôn nhỏ.
CREATE INDEX outbox_pending ON outbox (seq) WHERE sent_at IS NULL;

-- Relay khi chạy nhiều bản:
--   SELECT * FROM outbox WHERE sent_at IS NULL
--   ORDER BY seq LIMIT $1 FOR UPDATE SKIP LOCKED;

CREATE TABLE processed_events (
    consumer_group text NOT NULL,
    event_id       text NOT NULL,
    processed_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (consumer_group, event_id)
);
```

Vì sao như vậy:

- `seq` tăng dần cho thứ tự ghi trong một DB, thứ mà `Event.ID` (chuỗi ngẫu nhiên)
  không cho. Relay gửi theo `seq` để giữ thứ tự theo `aggregate_id`.
- `processed_events` có PK `(group, event_id)`: `Mark` lần hai vấp PK, nên dù hai
  consumer cùng xử lý một sự kiện thì chỉ một transaction commit được.
- `Mark` phải chung transaction với thay đổi nghiệp vụ (comment của `Dedup`).
  Vì vậy bảng này nằm trong DB của service nghe sự kiện, không nằm ở chỗ chung.

Câu hỏi:

1. [bug] `bigserial` cấp `seq` lúc INSERT, nhưng transaction có `seq` nhỏ hơn có
   thể commit SAU. Relay đọc lúc đó có thể bỏ sót hàng nào? Cách khắc phục?
   Đáp:
2. [phương pháp] Khi nào xóa được một hàng `processed_events`? Liên hệ với thời
   gian Kafka giữ log (retention).
   Đáp:
