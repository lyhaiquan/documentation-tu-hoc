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
// Đọc: PostgreSQL 14 Internals Part I (MVCC, isolation), Part III (locks);
// hướng dẫn database/sql trên go.dev/doc/database; DDIA Ch7.
//
// Câu hỏi:
//  1. [phương pháp] Test Repo thật bằng gì: Postgres trong docker-compose khởi động
//     trước `go test`, hay testcontainers-go? Cái nào chạy được trong CI GitHub?
//     Đáp:
package postgres
