# Thiết kế CSDL

dbc-engine lưu dữ liệu cục bộ của người dùng trong thư mục `-data` (mặc định
`~/.local/share/dbc`). Bản đầu dùng tệp (JSON và JSONL) qua interface `store.Store`; nếu
nhóm chọn SQLite (điểm cần quyết số 3 trong KE-HOACH) thì đổi phần cài, giữ interface. Lược
đồ dưới đây viết theo SQL để hai cách lưu cùng một mô hình.

## Sơ đồ quan hệ

```mermaid
erDiagram
    CONNECTIONS ||--o{ HISTORY : "chạy trên"
    CONNECTIONS ||--o| CATALOG_CACHE : "có cache"
    OURO_ACCOUNTS ||--o{ CONNECTIONS : "sinh ra (source = ouro-db)"
    CONNECTIONS {
        text id PK
        text name
        text driver
        text host
        int port
        text database
        text user
        blob sealed_password
        text ssl_mode
        text color
        bool read_only
        text source
        text ouro_db_id
        timestamp created_at
    }
    HISTORY {
        int id PK
        text profile_id FK
        text sql
        timestamp started_at
        int duration_ms
        int rows
        text error
    }
    SNIPPETS {
        text id PK
        text name
        text body
    }
    CATALOG_CACHE {
        text profile_id PK
        text fingerprint
        blob catalog_gz
        timestamp saved_at
    }
    OURO_ACCOUNTS {
        text id PK
        text gateway
        text user
        text project
    }
```

## Bảng và cách lưu ở bản tệp

| Bảng | Tệp | Kiểu Go | Ghi |
|---|---|---|---|
| connections | `profiles.json` | `store.Profile` | ghi nguyên tử: tệp tạm, fsync, rename |
| history | `history.jsonl` | `store.HistoryEntry` | chỉ thêm; dòng cuối hỏng thì cắt |
| snippets | `snippets.json` | `store.Snippet` | ghi nguyên tử |
| catalog_cache | `cache/<profile_id>.json.gz` | `catalog.Catalog` | hỏng thì xóa, dựng lại |
| ouro_accounts | `ouro.json` (**ĐỀ XUẤT MỚI**) | chưa có | token IAM KHÔNG lưu, chỉ giữ trong bộ nhớ |
| khóa mã hóa | `key` (0600) | `store.LoadOrCreateKey` | 32 byte; mất khóa thì mất mọi mật khẩu đã lưu |

`ouro_db_id` trong connections là cột đề xuất mới, để biết hồ sơ nào cần xin lại mật khẩu
khi hết hạn. `store.Profile` hiện chưa có trường này.

## Lược đồ SQL (nếu chọn SQLite)

```sql
CREATE TABLE connections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  driver TEXT NOT NULL DEFAULT 'postgres',
  host TEXT NOT NULL, port INTEGER NOT NULL CHECK (port BETWEEN 1 AND 65535),
  database TEXT NOT NULL, "user" TEXT NOT NULL,
  sealed_password BLOB,              -- AES-GCM, aad = id
  ssl_mode TEXT, color TEXT,
  read_only INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'local' CHECK (source IN ('local','ouro-db')),
  ouro_db_id TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE history (
  id INTEGER PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  sql TEXT NOT NULL, started_at TEXT NOT NULL,
  duration_ms INTEGER, rows INTEGER, error TEXT
);
CREATE INDEX history_profile_time ON history(profile_id, started_at DESC);
CREATE VIRTUAL TABLE history_fts USING fts5(sql, content='history', content_rowid='id');
CREATE TABLE snippets (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE, body TEXT NOT NULL);
CREATE TABLE catalog_cache (
  profile_id TEXT PRIMARY KEY REFERENCES connections(id) ON DELETE CASCADE,
  fingerprint TEXT NOT NULL, catalog_gz BLOB NOT NULL, saved_at TEXT NOT NULL
);
```

Bên Ouroboros, bảng của Database API (đề xuất) nằm trong DB riêng của service đó, không
phải ở đây: `databases(id, project, name, version, size, state, endpoint, db_name, error,
created_at)`, `credentials(id, database_id, user, expires_at)` (không lưu mật khẩu),
`backups(id, database_id, object_key, size, created_at)`, `outbox(...)`.

Câu hỏi (dễ → khó):

1. [luồng] Vì sao history là JSONL chỉ thêm, còn profiles là một tệp JSON ghi đè nguyên tử?
   Đáp:
2. [bug] Tắt máy giữa lúc ghi `profiles.json.tmp`. Sau khi bật lại, người dùng có mất kết
   nối nào không? Nếu bỏ bước fsync trước rename thì sao?
   Đáp:
3. [phương pháp] Tìm trong 100 nghìn dòng lịch sử: quét JSONL mất bao lâu, FTS5 mất bao lâu?
   Đo rồi mới chọn (điểm cần quyết số 3).
   Đáp:
4. [thiết kế] Có nên lưu kết quả truy vấn vào lịch sử như DataGrip không? Rủi ro gì với dữ
   liệu nhạy cảm?
   Đáp:

Đọc:
- Database Internals (Petrov), Ch1 “Introduction and Overview”, mục Buffering,
  Immutability, and Ordering.
- Designing Data-Intensive Applications (Kleppmann), Ch3 “Storage and Retrieval”, mục Data
  Structures That Power Your Database (log chỉ thêm).
- The Linux Programming Interface (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel Buffering of File I/O (fsync).
