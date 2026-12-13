// Package registry là sổ địa chỉ (service registry) của Ouroboros: mỗi bản của
// một service tự ghi "tôi là compute-2, đang nghe ở 10.0.0.7:8080" kèm một lease có
// hạn; Gateway và các service khác hỏi sổ này để biết gửi request tới đâu.
//
// Vì sao cần: trước gói này, Gateway nhận danh sách backend cố định lúc khởi động
// (gateway.Route.Backends). Thêm bản mới, bản chết, bản đổi cổng → phải sửa cấu
// hình rồi khởi động lại Gateway.
//
//	service (Keeper)                 Registry                    Gateway (Watcher)
//	───────────────                  ────────                    ─────────────────
//	Register(ep, ttl=10s) ─────────▶ lease #7, hết hạn t+10s
//	                                 notify("compute") ────────▶ []Endpoint mới
//	Renew(#7) mỗi ttl/3  ──────────▶ dời hạn thêm 10s             syncBackends → BackendSet
//	  … tiến trình chết, thôi Renew …
//	                                 Sweep(now): #7 quá hạn
//	                                 → xóa, notify("compute") ─▶ []Endpoint bớt một
//	Deregister(#7) khi tắt êm ─────▶ xóa ngay, không chờ hết hạn
//
// Hai kiểu đăng ký (Microservices Patterns §3.2.4):
//   - Tự đăng ký (self registration): service chạy Keeper. Gói này làm kiểu này trước.
//   - Bên thứ ba đăng ký (3rd party registration): ctl.NodeAgent thấy container
//     chạy là đăng ký hộ, giống Kubernetes tạo Endpoints từ Pod sẵn sàng.
//
// Hai kiểu tìm (cũng §3.2.4):
//   - Phía server: Gateway giữ danh sách, client chỉ biết địa chỉ Gateway.
//   - Phía client: service A tự Resolve/Watch địa chỉ của service B rồi tự cân bằng
//     tải. Compute gọi Quota sẽ đi đường này khi tách tiến trình.
//
// Bản hiện tại giữ mọi thứ trong bộ nhớ của một tiến trình (chạy trong ouro-ctl).
// Bản khép vòng: ouro-ctl lưu lease vào ouro-store qua Raft (dist/raft) để sổ
// không mất khi ouro-ctl chết, và mở API HTTP cho tiến trình khác gọi (việc sau,
// xem README mục Service discovery).
//
// Hàm viết sẵn: New, AddrsOf, WatchAddrs. Hàm để trống cho Quân: Register, Renew,
// Deregister, Resolve, Watch, Sweep, notifyLocked, Keeper.Run.
//
// Đọc chung cho cả gói:
//   - Microservices Patterns (Richardson), Ch3 “Interprocess communication”,
//     §3.2.4 Using service discovery (các mẫu Self registration tr.82,
//     Client-side discovery tr.83, 3rd party registration và Server-side
//     discovery tr.85) → hai cách đăng ký, hai cách tìm, mỗi cách đổi lại gì.
//   - Kubernetes Up & Running 3e bản Early Release, Ch6 “Service Discovery”
//     (bản in là chương 7), mục What Is Service Discovery? và Advanced Details ›
//     Endpoints → hệ thống tìm dịch vụ tốt phải nhanh, tin được và báo thay
//     đổi sớm; Endpoints liệt kê địa chỉ đang sẵn sàng và cho watch.
//   - Distributed Services with Go (Jeffery), Ch7 “Server-to-Server Service
//     Discovery”, mục Why Use Service Discovery? và Discover Services with Serf
//     → nhúng discovery vào service, phát hiện nút vào ra qua gossip.
//   - DDIA (Kleppmann), Ch6 “Partitioning”, mục Request Routing → ai giữ bảng
//     "khóa nào ở nút nào" (ZooKeeper) và client theo dõi thay đổi ra sao.
package registry
