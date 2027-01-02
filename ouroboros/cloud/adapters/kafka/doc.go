// Package kafka sẽ cài contracts.EventBus bằng Kafka.
//
// ĐÃ CHỐT (13/12/2026): Kafka một node (chế độ KRaft, không cần ZooKeeper), cần
// khoảng 1 GB RAM trở lên. Máy yếu thì đổi sang NATS JetStream: chỉ phải viết
// adapter khác, service không đổi vì chỉ thấy contracts.EventBus.
//
// CHƯA CÓ CODE. Còn để Quân quyết khi viết:
//   - Thư viện client: github.com/segmentio/kafka-go (Go thuần) hay
//     github.com/twmb/franz-go (nhanh, đủ tính năng)? Tránh thư viện cần cgo.
//   - Mỗi topic bao nhiêu partition? Khóa partition = Event.AggregateID để giữ thứ
//     tự theo instance.
//   - Commit offset sau khi xử lý xong (at-least-once) — khớp với outbox.Idempotent.
//
// Đọc:
//   - Kafka TDG 2e, Ch3 “Kafka Producers” (toàn chương) → khóa phân vùng, acks,
//     retries.
//   - Kafka TDG 2e, Ch4 “Kafka Consumers”, mục Commits and Offsets → commit
//     offset trước hay sau xử lý quyết định mất hay lặp.
//   - Kafka TDG 2e, Ch7 “Reliable Data Delivery” (toàn chương) → acks,
//     min.insync.replicas, ít nhất một lần.
//   - Kafka TDG 2e, Ch8 “Exactly-Once Semantics”, mục Idempotent Producer →
//     producer ID và số thứ tự để broker bỏ bản lặp.
//   - Kafka TDG 2e, Ch8, mục Transactions và Transactional IDs and Fencing →
//     ghi nhiều partition và commit offset nguyên tử.
//
// Câu hỏi:
//  1. [luồng] Một InstanceStarted đi từ outbox của Compute tới Billing qua những
//     chỗ nào trong Kafka (producer, partition, consumer group, offset)?
//     Đáp:
//  2. [bug] Consumer xử lý xong nhưng chết trước khi commit offset → chuyện gì xảy
//     ra, và phần nào của khung đã lo ca này?
//     Đáp:
//  3. [phương pháp] Muốn test adapter với Kafka thật trong CI: chạy Kafka bằng
//     docker-compose trước `go test`, hay dùng testcontainers-go?
//     Đáp:
package kafka
