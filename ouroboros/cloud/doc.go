// Package cloud là ouro-cloud: lớp dịch vụ cho thuê (BTL HK2 2026–2027 cho ba môn
// INT1427, INT1448, INT1416). Thiết kế: mục "Lớp dịch vụ — ouro-cloud" trong
// ouroboros-SPEC.md và Phần VII của ouroboros-KIEN-TRUC.md.
//
//	Người dùng ──▶ gateway ──▶ iam · compute · object · quota · billing
//	                           mỗi service: DB riêng, gọi nhau qua API / sự kiện
//	                                   │
//	                 contracts (interface do mình định nghĩa)
//	                 Runtime · BlobBackend · EventBus · Repo của từng service
//	                                   │
//	        hôm nay: fakes/ (bộ nhớ), adapters/ (Docker, file, PostgreSQL, Kafka)
//	        sau Phase 7: run/, store/, dist/, ctl/ của chính Ouroboros
//
// Thư mục:
//
//	contracts/   interface và kiểu sự kiện dùng chung (hợp đồng giữa các service)
//	fakes/       bản giả trong bộ nhớ cho test — viết sẵn, có chèn lỗi
//	httpx/       tiện ích JSON/HTTP nhỏ — viết sẵn
//	resilience/  circuit breaker, retry có backoff
//	gateway/ iam/ compute/ object/ quota/ billing/   sáu service
//	adapters/    nối interface với Docker, file local, PostgreSQL
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//
//  1. [luồng] Đi theo request "thuê container" (KIEN-TRUC Phần VII): liệt kê mọi
//     lần gọi mạng, cái nào đồng bộ, cái nào qua sự kiện.
//     Đáp:
//  2. [luồng] Vì sao trả 202 Accepted thay vì chờ container chạy rồi trả 201?
//     Đáp:
//  3. [bug] Ghi DB xong rồi mới Publish sự kiện; tiến trình chết giữa hai bước. Sự
//     kiện mất → Billing không bao giờ tính tiền. Outbox giải quyết thế nào?
//     Đáp:
//  4. [bug] Sự kiện InstanceStarted tới Billing hai lần. Hóa đơn có nhân đôi không?
//     Bạn chống ở đâu (idempotent consumer)?
//     Đáp:
//  5. [phương pháp] "Service không đọc DB của service khác" — kiểm bằng cấu hình
//     mạng (SPEC), cụ thể là gì trong Docker Compose (network riêng cho từng cặp
//     service–DB)?
//     Đáp:
//  6. [phương pháp] Chia 6 service cho các thành viên nhóm: ranh giới nào ít phải
//     phối hợp nhất? (Microservices Patterns Ch2: decompose by business capability)
//     Đáp:
package cloud
