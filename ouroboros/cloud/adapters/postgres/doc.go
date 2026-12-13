// Package postgres sẽ cài các Repo (iam.Repo, compute.Repo, quota.Store,
// billing.Repo, object.Repo, outbox.Store, outbox.Dedup) bằng PostgreSQL.
//
// CHƯA CÓ CODE — cần Quân quyết trước:
//   - Driver: database/sql + github.com/jackc/pgx/v5/stdlib, hay pgx thuần
//     (pgxpool)? Đây sẽ là phụ thuộc ngoài ĐẦU TIÊN của module (hiện chỉ dùng thư
//     viện chuẩn). Chạy `go get github.com/jackc/pgx/v5` khi đã chọn.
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
