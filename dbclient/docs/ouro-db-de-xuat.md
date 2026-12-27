# ĐỀ XUẤT MỚI: ouro-db, database được quản lý trên Ouroboros

> **Đây là đề xuất, chưa phải thiết kế đã chốt.** Không sửa nhánh Ouroboros nào. Mọi thứ
> trong tệp này là ý mới viết ngày 13/12/2026 cho nhánh `khung-datagrip`; nhóm Ouroboros
> đọc, đồng ý thì mới chép sang `ouroboros-SPEC.md`. Phần lấy từ SPEC hiện có được ghi rõ
> “(đã có trong SPEC)”.

## Mục tiêu

Người dùng Ouroboros tạo được một database Postgres trong project của mình bằng một lệnh,
rồi mở nó ngay trong dbc-app (DataGrip clone) để chạy truy vấn. Đây là chỗ hai dự án nói
chuyện với nhau: Ouroboros lo **mặt quản lý** (tạo, cấp user, backup), dbc lo **mặt dùng**
(duyệt schema, chạy SQL, sửa dữ liệu).

## Vị trí

```
 dbc-app (Rust) ── HTTP ──▶ dbc-engine (Go) ──┬── HTTPS ──▶ Gateway ──▶ Database API (mới) ──▶ Compute, Quota, Object
                                              │                     (đã có trong SPEC: Gateway, Compute, Quota, Object)
                                              └── Postgres v3 ──▶ dbc-pool :6432 (C, mới) ──▶ container postgres
```

Hai mặt tách nhau vì Gateway chỉ chở HTTP: nó không chuyển được giao thức Postgres (luồng
byte nhiều lượt, có CancelRequest trên kết nối mới). Mặt dữ liệu vì vậy đi qua dbc-pool, một
bộ định tuyến TCP đọc tên database trong StartupMessage.

## Dịch vụ thứ bảy: Database API (mới)

| Mục | Nội dung |
|---|---|
| Trách nhiệm | Vòng đời database của project: tạo, xóa, cấp user, backup, khôi phục |
| API | `POST /v1/databases`, `GET /v1/databases`, `GET /v1/databases/{id}`, `DELETE /v1/databases/{id}`, `POST /v1/databases/{id}/credentials`, `POST /v1/databases/{id}/backups`, `GET /v1/databases/{id}/backups` |
| Sự kiện phát ra | `DatabaseRequested`, `DatabaseReady`, `DatabaseFailed`, `DatabaseDeleted`, `BackupCompleted` |
| DB riêng | databases, credentials (chỉ hash và thời hạn), backups, outbox |
| Gọi xuống | Compute API (tạo container `postgres:16` có volume), Quota (Reserve dung lượng), Object API (lưu bản backup) |
| Ngôn ngữ | Go, theo quyết định “toàn bộ Go” của lớp dịch vụ (đã có trong SPEC) |

Luật vàng giữ nguyên: Database API không đọc DB của Compute hay Quota, chỉ gọi API và nghe sự
kiện (đã có trong SPEC).

### Hợp đồng HTTP (qua Gateway, token IAM)

`POST /v1/databases` với header `Idempotency-Key`:

```
{"name":"shop","version":"16","size":"small"}
→ 202 {"id":"db_7Kq…","project":"p1","name":"shop","engine":"postgres","version":"16",
       "size":"small","state":"PENDING"}
```

`GET /v1/databases/{id}` khi xong:

```
{"id":"db_7Kq…", … ,"state":"READY","endpoint":"pool.ouro.local:6432","db_name":"p1__shop"}
```

`POST /v1/databases/{id}/credentials`:

```
{"ttl_hours":24} → 201 {"user":"u_p1_shop_3f","password":"<chỉ trả một lần>","expires":"…"}
```

Kiểu Go tương ứng đã có trong `engine/ouro/ouro.go` (Database, CreateRequest, Credentials).

## Tạo database là một Saga

```
1. Database API  lưu PENDING + outbox trong CÙNG một transaction
2. Quota         Reserve(storage_gb, cpu, ram)                 ↺ bù: Release
3. Compute API   tạo container postgres:16 + volume (Runtime:   ↺ bù: DELETE instance, xóa volume
                 Docker hôm nay, ouro-run sau Phase 6)
4. Database API  chờ pg_isready; tạo role chủ, đặt password_encryption = scram-sha-256,
                 tạo database "<project>__<name>"                ↺ bù: không cần (container bị xóa ở bước 3)
5. dbc-pool      ghi tuyến "<project>__<name> <ip> 5432" vào tệp tuyến, gửi SIGHUP
                                                                ↺ bù: xóa dòng, SIGHUP
6. Database API  READY, phát DatabaseReady; Billing đếm GB-giờ
   lỗi hoặc quá hạn (5 phút) ở bước nào → bù ngược → FAILED
```

Mọi consumer idempotent theo `database_id` (đã có trong SPEC cho instance, áp lại ở đây).

## Luồng từ lúc tạo tới lúc chạy truy vấn

```
dbc-app      dbc-engine            Gateway / Database API              dbc-pool        postgres
  │ Ouro login  │                          │                                │               │
  │────────────▶│ POST /v1/login (IAM) ───▶│ token                          │               │
  │ Tạo DB      │                          │                                │               │
  │────────────▶│ POST /v1/databases ─────▶│ 202 PENDING (Saga chạy)        │               │
  │             │ GET …/{id} (backoff) ───▶│ PROVISIONING … READY           │               │
  │             │ POST …/credentials ─────▶│ user + password (một lần)      │               │
  │             │ lưu hồ sơ kết nối source=ouro-db, mật khẩu mã hóa         │               │
  │ Mở phiên    │                          │                                │               │
  │────────────▶│ Startup(database=p1__shop) ──────────────────────────────▶│ tra tuyến ───▶│
  │             │◀────────────── SCRAM-SHA-256 đi thẳng tới postgres ───────────────────────│
  │ Ctrl+Enter  │ Parse/Bind/Execute(500) ──────────────────────────────────────────────────▶│
  │◀── SSE + DBCB ─────────────│                                                             │
```

## Backup

`POST /v1/databases/{id}/backups` chạy một container ngắn `pg_dump -Fc` nối vào database,
đẩy kết quả lên Object API ở `buckets/_backups/objects/<db_id>/<thời điểm>.dump`, phát
`BackupCompleted`. Khôi phục là tạo database mới từ bản dump (không ghi đè). Lịch backup tự
động: làm sau.

## Trạng thái của một database

```mermaid
stateDiagram-v2
    [*] --> PENDING: POST /v1/databases
    PENDING --> PROVISIONING: Quota.Reserve ok
    PENDING --> FAILED: quota hết
    PROVISIONING --> READY: container sẵn sàng, role tạo xong, tuyến đã ghi
    PROVISIONING --> FAILED: lỗi hoặc quá 5 phút (đã bù)
    READY --> DELETING: DELETE /v1/databases/{id}
    FAILED --> DELETING: người dùng dọn
    DELETING --> [*]: container, volume, tuyến đã xóa; quota trả
```

## Phần nào của ai

| Phần | Người | Ngôn ngữ | Nơi |
|---|---|---|---|
| Database API | nhóm Ouroboros (gợi ý: Quân) | Go | nhánh Ouroboros, nếu được đồng ý |
| Client ouro trong engine | Quân | Go | `engine/ouro/` (khung đã có) |
| dbc-pool | Quân | C | `pool/` (khung đã có) |
| Màn hình “Ouroboros” trong app | bạn | Rust | `app/ui/` |

## Rủi ro và điểm cần quyết

- **TLS chưa có.** Mật khẩu SCRAM không lộ, nhưng dữ liệu truy vấn đi rõ. `ToConfig` để
  `ssl_mode=prefer` tới khi dbc-pool hỗ trợ TLS (S8 trong KE-HOACH). Cần quyết: dbc-pool
  tự kết thúc TLS hay chuyển thẳng (SNI) tới postgres.
- **Database API là việc thêm vào phạm vi BTL Ouroboros.** Nếu nhóm không nhận, ouro-db
  có thể chạy riêng như một service ngoài, vẫn gọi Compute qua Gateway.
- **Tên `<project>__<name>`** giới hạn 63 byte (NAMEDATALEN của Postgres). Cần kiểm độ dài
  khi tạo.
- **Một container mỗi database** tốn RAM (khoảng 30 MB mỗi postgres rảnh, cần đo lại). Phương
  án khác: một cụm postgres dùng chung, mỗi project một database. Rẻ hơn nhưng cách ly yếu hơn.

## Câu hỏi (dễ → khó)

1. [luồng] Vì sao engine phải lưu mật khẩu do `/credentials` trả về ngay, không gọi lại sau?
   Đáp:
2. [bug] Bước 5 (ghi tuyến) thành công nhưng Database API chết trước khi ghi READY. Lần thử
   lại của Saga làm gì để không ghi tuyến hai lần?
   Đáp:
3. [phương pháp] So sánh “một container mỗi database” với “một cụm dùng chung” theo ba tiêu
   chí: cách ly, chi phí, độ khó backup.
   Đáp:
4. [thiết kế] Vì sao không cho Gateway chở luôn giao thức Postgres? Nếu bắt buộc một cửa
   vào duy nhất thì đổi gì? (gợi ý: TCP proxy theo SNI)
   Đáp:

Đọc:
- Microservices Patterns (Richardson), Ch4 “Managing transactions with sagas”.
- Microservices Patterns (Richardson), Ch4, §4.2.2 Orchestration-based sagas (Database API
  điều phối, không dùng choreography).
- Designing Data-Intensive Applications (Kleppmann), Ch11 “Stream Processing”, mục
  Processing Streams (phần chịu lỗi, idempotence) và Ch12, mục Aiming for Correctness.
- PostgreSQL docs, Ch21 “Client Authentication”, mục SCRAM-SHA-256 (số chương cần kiểm lại
  theo phiên bản).
