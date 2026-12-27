// Package postgres sẽ cài các Repo (iam.Repo, compute.Repo, quota.Store,
// billing.Repo, object.Repo, outbox.Store, outbox.Dedup) bằng PostgreSQL.
//
// ĐÃ CHỐT (13/12/2026): PostgreSQL với driver pgx (github.com/jackc/pgx/v5). Chưa
// thêm vào go.mod: Quân chạy `go get github.com/jackc/pgx/v5` khi bắt đầu viết
// package này. Đây sẽ là phụ thuộc ngoài đầu tiên của module.
//
// CHƯA CÓ CODE. Còn để Quân quyết khi viết:
//   - Dùng pgx qua database/sql (pgx/v5/stdlib) hay pgx thuần (pgxpool)?
//   - Migration: tệp .sql đánh số trong migrations/ chạy bằng tay, hay công cụ
//     (golang-migrate, goose)?
//   - Mỗi service một database (SPEC: DB per service) — trong docker-compose là
//     một Postgres nhiều database, hay mỗi service một container Postgres?
//
// Gợi ý thứ tự viết: compute.Repo.InTx (BEGIN/COMMIT/ROLLBACK + outbox) trước, vì
// mọi service khác chép mẫu này.
//
// Đọc:
//   - PostgreSQL 14 Internals (Rogov), Ch2 “Isolation”, §2.3 Isolation Levels
//     in PostgreSQL → Read Committed, Repeatable Read, Serializable trong PG.
//   - PostgreSQL 14 Internals (Rogov), Ch13 “Row-Level Locks”, §13.2 Row-Level
//     Locking Modes → SELECT ... FOR UPDATE khóa dòng.
//   - DDIA (Kleppmann), Ch7 “Transactions”, mục Weak Isolation Levels ›
//     Preventing Lost Updates → compare-and-set, khóa tường minh, cập nhật
//     nguyên tử.
//   - DDIA (Kleppmann), Ch7, mục Weak Isolation Levels › Write Skew and
//     Phantoms → hai giao dịch cùng đọc rồi cùng ghi, ví dụ bác sĩ trực ca.
//
// Câu hỏi:
//  1. [phương pháp] Test Repo thật bằng gì: Postgres trong docker-compose khởi động
//     trước `go test`, hay testcontainers-go? Cái nào chạy được trong CI GitHub?
//     Đáp:
package postgres
