# Khóa "Bên dưới lớp vỏ": kỹ thuật backend thực chiến

Mỗi bài học trả lời một câu hỏi thực tế ("vì sao…", "chuyện gì xảy ra khi…") theo khung 6 mục:

1. Vấn đề, kèm animation kể lại cả quá trình
2. Giải pháp ban đầu
3. Giải pháp nâng cao (nếu có)
4. Cơ chế chi tiết
5. Lab: làm ngay trên web khi được, kèm phần làm lại với hệ thống thật
6. Code, rồi Đọc sâu: sách trong `sach/`, mở thẳng PDF trên ổ

**Quy mô:** 17 phần, 128 bài. Mỗi bài có animation kể lại cả quá trình, từ lúc gặp vấn đề tới lúc giải pháp xử lý, và có lab chạy ngay trên web khi làm được.

**Không trùng lặp.** Bài nào đã có trong khóa Hệ phân tán (nhánh `claude/khoa-phan-tan-ch1`) thì dẫn link sang, không dạy lại:

- Raft
- Nhân bản
- Saga cơ bản
- Kafka

Ký hiệu `★` đánh dấu chủ đề của các bài viết lẻ mà người học đã gửi. Khóa viết bài riêng, không chép lại các bài đó.

---

## Phần 1. Từ mã nguồn tới tiến trình (8 bài)
*Đọc sâu: CSAPP ch7 Linking, ch8 Exceptional Control Flow*

1. ★ Static binary: vì sao Go chạy được mà không cần cài runtime
2. Dynamic linking và file `.so`: vì sao "chạy được trên máy tôi" nhưng không chạy trên server
3. ELF bên trong: header, section, symbol, đọc bằng `readelf` và `nm`
4. Cross-compile: một máy build ra binary cho Linux, Windows và ARM
5. CGO và glibc so với musl: vì sao image Alpine đôi khi lỗi lạ
6. Từ `./app` tới tiến trình: `fork`, `exec`, loader, `main` chạy lúc nào
7. Image container tối giản, đi sâu: layer và kích thước image, distroless bên trong có gì, quét lỗ hổng (CVE), gỡ lỗi khi image không có shell (ephemeral container)
8. JIT, AOT và interpreter: Java, .NET Native AOT, Python, Go đứng ở đâu

## Phần 2. Bộ nhớ, CPU và runtime (8 bài)
*Đọc sâu: CSAPP ch6 Memory Hierarchy, ch9 Virtual Memory; Systems Performance ch6–7*

1. Con số độ trễ mọi lập trình viên nên thuộc: L1, RAM, SSD, mạng
2. Cache CPU và false sharing: vì sao thêm luồng lại chậm hơn
3. Stack và heap: escape analysis quyết định biến nằm ở đâu
4. Garbage collector: GC dừng chương trình bao lâu, và vì sao p99 tăng vọt
5. Goroutine, thread và process: scheduler M:N của Go hoạt động thế nào
6. Bộ nhớ ảo: vì sao tiến trình "dùng 10 GB" mà máy vẫn chạy được
7. Memory leak trong ngôn ngữ có GC: goroutine bị treo, slice giữ mảng lớn
8. Profiling: đọc flame graph để tìm chỗ tốn CPU thật

## Phần 3. Hệ điều hành bên dưới ứng dụng (8 bài)
*Đọc sâu: OSTEP; Stevens APUE; Systems Performance ch8–9*

1. System call: ranh giới giữa ứng dụng và kernel, nhìn bằng `strace`
2. File descriptor: vì sao gặp lỗi "too many open files"
3. Page cache: vì sao lần đọc file thứ hai nhanh gấp trăm lần
4. `fsync` và độ bền dữ liệu: ghi xong rồi mà mất điện vẫn mất dữ liệu
5. `epoll` và I/O không chặn: một luồng phục vụ mười nghìn kết nối
6. `io_uring`: thế hệ I/O bất đồng bộ mới của Linux
7. OOM killer: ai giết tiến trình của bạn lúc 3 giờ sáng
8. Container nhìn từ kernel: cgroup giới hạn CPU, vì sao `GOMAXPROCS` sai trong container

## Phần 4. Mạng bên dưới HTTP (9 bài)
*Đọc sâu: Stevens UNP; sách mạng trong kho; CSAPP ch11*

1. Bắt tay TCP, hàng đợi SYN và accept: kernel làm gì trước khi `accept()` trả về
2. TIME_WAIT và hết cổng: vì sao client gọi API dồn dập bị lỗi kết nối
3. Keep-alive và connection pool: chi phí của mỗi kết nối mới
4. HTTP/1.1, HTTP/2, HTTP/3: head-of-line blocking và vì sao QUIC chạy trên UDP
5. Bắt tay TLS: tốn mấy vòng mạng, và session resumption cứu được gì
6. DNS và TTL: vì sao đổi IP rồi mà một nửa người dùng vẫn vào máy cũ
7. Load balancer L4 và L7: Nginx, HAProxy và cloud LB khác nhau ở đâu
8. NAT và conntrack: bảng conntrack đầy là mất gói không rõ lý do
9. Nagle và delayed ACK: vì sao một request nhỏ bị trễ đúng 40 ms

## Phần 5. API và giao tiếp giữa dịch vụ (8 bài)
*Đọc sâu: DDIA ch4; Microservices Patterns ch3*

1. REST, gRPC, GraphQL: chọn theo tiêu chí gì
2. JSON và Protobuf: đóng gói và giải mã tốn bao nhiêu CPU
3. Lỗi N+1 qua mạng và kỹ thuật batching theo danh sách ID
4. Phân trang theo offset và theo cursor: vì sao trang 10.000 rất chậm
5. Idempotency key: bấm "Thanh toán" hai lần mà chỉ trừ tiền một lần
6. Polling, long polling, SSE, WebSocket: đẩy dữ liệu xuống client
7. Phiên bản API: thay đổi mà không làm vỡ client cũ
8. Timeout lan truyền: deadline đi qua chuỗi nhiều dịch vụ

## Phần 6. Database bên trong (9 bài)
*Đọc sâu: DDIA ch3, ch7; sách CSDL trong kho*

1. Index B-tree: vì sao có index mà truy vấn vẫn quét cả bảng
2. Đọc `EXPLAIN`: planner chọn kế hoạch thế nào
3. MVCC: mỗi giao dịch nhìn thấy một ảnh chụp riêng
4. VACUUM và bloat: vì sao bảng 60 GB phình lên 500 GB
5. Mức cô lập và các dị thường: lost update, write skew, gặp trong code thật
6. Khóa và deadlock: đọc `pg_locks` khi hệ thống treo
7. Kích thước connection pool: vì sao pool nhỏ hơn lại nhanh hơn
8. LSM-tree và B-tree: vì sao Cassandra và RocksDB ghi nhanh
9. Độ trễ của read replica: ghi xong, đọc lại không thấy

## Phần 7. Tiến hóa dữ liệu và migration (7 bài)
*Đọc sâu: DDIA ch4 Encoding and Evolution*

1. ★ Migration không downtime: mẫu expand–contract qua 5 bước
2. Hàng đợi khóa: một lệnh `ALTER TABLE` đang chờ khóa làm treo cả bảng, và cách dùng `lock_timeout`
3. Backfill theo lô: cập nhật trăm triệu dòng mà không đè chết database
4. Online schema change: gh-ost và pt-osc làm bảng bóng như thế nào
5. Tương thích xuôi và ngược của schema: Avro, Protobuf, JSON
6. Fix forward thay vì rollback: vì sao không khôi phục từ backup
7. Chuyển dữ liệu giữa hai hệ thống: dual-write, CDC, đối soát

## Phần 8. Cache (7 bài)
*Đọc sâu: DDIA ch5; System Design Interview*

1. Các mẫu cache: cache-aside, read-through, write-through, write-behind
2. Vô hiệu hóa cache: "một trong hai việc khó nhất của khoa học máy tính"
3. Cache stampede: key hết hạn, nghìn request cùng đập vào database
4. Hot key: một key chiếm 50% lưu lượng
5. TTL jitter và XFetch, đi sâu: vì sao phân phối mũ là tối ưu, chọn β theo số đo thật, refresh-ahead, mô phỏng hàng triệu key hết hạn
6. Redis bên trong: một luồng mà vẫn nhanh, persistence, eviction
7. CDN: cache ở biên, purge toàn cầu trong vài giây

## Phần 9. Hàng đợi và xử lý bất đồng bộ (7 bài)
*Đọc sâu: Enterprise Integration Patterns; Designing Event-Driven Systems; Building Event-Driven Microservices*

1. At-least-once và consumer idempotent
2. Outbox: ghi database và gửi tin mà không mất tin
3. Thứ tự tin nhắn: khi nào cần giữ thứ tự, và giữ bằng cách nào
4. Dead letter queue: tin hỏng đi đâu
5. Backpressure: producer nhanh hơn consumer thì chuyện gì xảy ra
6. Kafka và RabbitMQ: log so với hàng đợi
7. Job định kỳ phân tán: cron chạy hai lần trên hai máy

## Phần 10. Đo hiệu năng cho đúng (8 bài)
*Đọc sâu: Systems Performance (Gregg)*

1. ★ Microservice chậm hơn monolith bao nhiêu: đọc một benchmark có kiểm soát
2. p50, p95, p99: vì sao trung bình nói dối
3. Tail latency khuếch đại: gọi 10 dịch vụ thì p99 thành p90
4. Coordinated omission: công cụ tạo tải cũng có thể nói dối
5. Định luật Little và lý thuyết hàng đợi: vì sao dùng CPU 80% là bắt đầu nguy
6. Phương pháp USE và RED: tìm nút cổ chai có hệ thống
7. Benchmark sai cách: warm-up, cache nóng, máy ồn
8. Ước lượng dung lượng: CPU ms/request ra số core, rồi ra tiền

## Phần 11. Độ tin cậy khi chạy thật (9 bài)
*Đọc sâu: DDIA ch8; Release It! nếu có trong kho*

1. Timeout: mọi lệnh gọi mạng đều cần timeout, đặt bao nhiêu
2. Retry storm: exponential backoff, jitter, retry budget
3. Circuit breaker: ngừng gọi dịch vụ đang chết
4. Bulkhead: cô lập tài nguyên để một lỗi không lan ra cả hệ thống
5. Load shedding: từ chối bớt để sống sót
6. Graceful shutdown: tắt pod mà không làm rơi request
7. Health check: liveness và readiness khác nhau, và health check sai có thể giết cả cụm
8. Connection storm: nghìn client kết nối lại cùng lúc
9. Lỗi dây chuyền: một dịch vụ chậm kéo sập mười dịch vụ khác

## Phần 12. Triển khai và vận hành (8 bài)
*Đọc sâu: Cloud Native DevOps with Kubernetes*

1. Rolling update, blue-green, canary: V1 và V2 chạy song song
2. Feature flag: tách deploy khỏi release
3. Cấu hình và secret: không để trong image, không để trong git
4. Resource request và limit trong K8s: CPU throttling âm thầm làm tăng p99
5. Autoscaling: vì sao tải tăng vọt thì autoscale luôn đến muộn
6. Migration trong pipeline: chạy trước, chạy sau hay chạy song song với deploy
7. Build có thể tái lập: cache layer Docker, khóa phiên bản dependency
8. Phát hành hàng chục lần mỗi ngày: điều kiện kỹ thuật và văn hóa

## Phần 13. Quan sát hệ thống (6 bài)
*Đọc sâu: Systems Performance; Cloud Native DevOps ch15–16*

1. Log, metric, trace: mỗi loại trả lời câu hỏi nào
2. Log có cấu trúc và correlation ID
3. Distributed tracing: context đi qua HTTP và hàng đợi thế nào
4. Cardinality: vì sao thêm nhãn `user_id` làm cháy hóa đơn monitoring
5. SLO và error budget: đo "đủ tốt" bằng số
6. Cảnh báo theo triệu chứng thay vì nguyên nhân: bớt bị gọi dậy lúc nửa đêm

## Phần 14. Kiến trúc và đánh đổi (8 bài)
*Đọc sâu: Microservices Patterns ch1–2, ch13; DDIA ch12*

1. ★ Monolith, modular monolith hay microservice: chi phí tính bằng CPU và bằng con người
2. Distributed monolith: tách dịch vụ mà vẫn phải deploy cùng nhau
3. Sở hữu dữ liệu: thay câu JOIN bằng lời gọi API và cái giá phải trả
4. Định luật Conway: cấu trúc đội quyết định kiến trúc
5. Hướng sự kiện hay gọi đồng bộ: chọn theo tiêu chí nào
6. Strangler fig: tách monolith từng mảnh khi hệ thống vẫn đang chạy
7. Blast radius: cô lập lỗi là thiết kế, không phải tự nhiên mà có
8. Đọc một hệ thống thật: Discord lưu hàng nghìn tỉ tin nhắn

## Phần 15. Bảo mật thực chiến (7 bài)
*Đọc sâu: sách bảo mật mạng trong kho*

1. Lưu mật khẩu: bcrypt và argon2, vì sao không dùng SHA-256
2. Session và JWT: thu hồi token và những cái bẫy hay gặp
3. OAuth 2.0 và OIDC: luồng authorization code + PKCE
4. TLS và mTLS: chứng chỉ, chuỗi tin cậy, cert hết hạn làm sập dịch vụ
5. SQL injection, SSRF, IDOR: ba lỗi backend hay mắc nhất
6. Rate limiting: token bucket, sliding window, rate limit phân tán
7. Lộ secret: key trong git, trong log, trong image; phát hiện và xoay vòng

## Phần 16. Backend cho ứng dụng AI (5 bài)

1. Gọi API LLM: streaming, timeout, retry, chi phí theo token
2. Rate limit và hàng đợi cho LLM: phục vụ nhiều người dùng với hạn mức có hạn
3. Cache cho LLM: prompt caching và semantic cache
4. Tìm kiếm vector: embedding, ANN index, kết hợp với tìm kiếm từ khóa
5. MCP: để AI agent gọi công cụ backend một cách an toàn

## Phần 17. Mổ xẻ sự cố thật (6 bài)
*Mỗi bài đọc một postmortem công khai và chỉ ra nó nối với bài nào trong khóa*

1. Migration chờ autovacuum, ghi dồn sau hàng đợi khóa, autoscale làm cạn connection (Photoroom)
2. Connection storm làm cache node lên 100% CPU (Uber/Valkey)
3. Pool cạn vì truy vấn chậm không bị hủy (Mux)
4. Purge cache toàn cầu trong vài giây (Cloudflare)
5. Retry không có jitter làm sập hệ thanh toán sau khi vừa hồi phục
6. Bài tổng kết: tự viết postmortem cho một sự cố trong lab

---

**Thứ tự học gợi ý.** Phần 1–4 là nền tảng hệ thống, nên học trước. Phần 5–9 là dữ liệu và giao tiếp. Phần 10–13 là chạy thật trong production. Phần 14–17 là kiến trúc và tổng hợp.

Có thể đan xen theo tuần học của giáo án.
