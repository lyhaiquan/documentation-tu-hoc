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
// Đọc: Kafka: The Definitive Guide 2e Ch3 (producer: khóa và partition), Ch4
// (consumer group, commit offset), Ch7 (reliable data delivery), Ch8 (exactly-once).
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
