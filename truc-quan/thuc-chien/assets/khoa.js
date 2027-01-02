/* Sinh tự động bởi lap-khoa.py từ DAN-KHOA.md: đừng sửa tay. */
window.KHOA = [
 {
  "no": 1,
  "title": "Từ mã nguồn tới tiến trình",
  "read": "CSAPP ch7 Linking, ch8 Exceptional Control Flow",
  "lessons": [
   {
    "id": "1.1",
    "title": "Static binary: vì sao Go chạy được mà không cần cài runtime",
    "star": true,
    "slug": "1-1-static-binary.html",
    "lab": true
   },
   {
    "id": "1.2",
    "title": "Dynamic linking và file `.so`: vì sao \"chạy được trên máy tôi\" nhưng không chạy trên server",
    "star": false,
    "slug": "1-2-dynamic-linking.html",
    "lab": true
   },
   {
    "id": "1.3",
    "title": "ELF bên trong: header, section, symbol, đọc bằng `readelf` và `nm`",
    "star": false,
    "slug": "1-3-elf-ben-trong.html",
    "lab": true
   },
   {
    "id": "1.4",
    "title": "Cross-compile: một máy build ra binary cho Linux, Windows và ARM",
    "star": false,
    "slug": "1-4-cross-compile.html",
    "lab": true
   },
   {
    "id": "1.5",
    "title": "CGO và glibc so với musl: vì sao image Alpine đôi khi lỗi lạ",
    "star": false,
    "slug": "1-5-glibc-musl.html",
    "lab": true
   },
   {
    "id": "1.6",
    "title": "Từ `./app` tới tiến trình: `fork`, `exec`, loader, `main` chạy lúc nào",
    "star": false,
    "slug": "1-6-fork-exec.html",
    "lab": true
   },
   {
    "id": "1.7",
    "title": "Image container tối giản, đi sâu: layer và kích thước image, distroless bên trong có gì, quét lỗ hổng (CVE), gỡ lỗi khi image không có shell (ephemeral container)",
    "star": false,
    "slug": "1-7-image-toi-gian.html",
    "lab": true
   },
   {
    "id": "1.8",
    "title": "JIT, AOT và interpreter: Java, .NET Native AOT, Python, Go đứng ở đâu",
    "star": false,
    "slug": "1-8-jit-aot.html",
    "lab": true
   }
  ]
 },
 {
  "no": 2,
  "title": "Bộ nhớ, CPU và runtime",
  "read": "CSAPP ch6 Memory Hierarchy, ch9 Virtual Memory; Systems Performance ch6–7",
  "lessons": [
   {
    "id": "2.1",
    "title": "Con số độ trễ mọi lập trình viên nên thuộc: L1, RAM, SSD, mạng",
    "star": false,
    "slug": "2-1-con-so-do-tre.html",
    "lab": true
   },
   {
    "id": "2.2",
    "title": "Cache CPU và false sharing: vì sao thêm luồng lại chậm hơn",
    "star": false,
    "slug": "2-2-cache-false-sharing.html",
    "lab": true
   },
   {
    "id": "2.3",
    "title": "Stack và heap: escape analysis quyết định biến nằm ở đâu",
    "star": false,
    "slug": "2-3-stack-heap-escape.html",
    "lab": true
   },
   {
    "id": "2.4",
    "title": "Garbage collector: GC dừng chương trình bao lâu, và vì sao p99 tăng vọt",
    "star": false,
    "slug": "2-4-garbage-collector.html",
    "lab": true
   },
   {
    "id": "2.5",
    "title": "Goroutine, thread và process: scheduler M:N của Go hoạt động thế nào",
    "star": false,
    "slug": "2-5-goroutine-scheduler.html",
    "lab": true
   },
   {
    "id": "2.6",
    "title": "Bộ nhớ ảo: vì sao tiến trình \"dùng 10 GB\" mà máy vẫn chạy được",
    "star": false,
    "slug": "2-6-bo-nho-ao.html",
    "lab": true
   },
   {
    "id": "2.7",
    "title": "Memory leak trong ngôn ngữ có GC: goroutine bị treo, slice giữ mảng lớn",
    "star": false,
    "slug": "2-7-memory-leak.html",
    "lab": true
   },
   {
    "id": "2.8",
    "title": "Profiling: đọc flame graph để tìm chỗ tốn CPU thật",
    "star": false,
    "slug": "2-8-profiling-flame-graph.html",
    "lab": true
   }
  ]
 },
 {
  "no": 3,
  "title": "Hệ điều hành bên dưới ứng dụng",
  "read": "OSTEP; Stevens APUE; Systems Performance ch8–9",
  "lessons": [
   {
    "id": "3.1",
    "title": "System call: ranh giới giữa ứng dụng và kernel, nhìn bằng `strace`",
    "star": false,
    "slug": "3-1-system-call.html",
    "lab": true
   },
   {
    "id": "3.2",
    "title": "File descriptor: vì sao gặp lỗi \"too many open files\"",
    "star": false,
    "slug": "3-2-file-descriptor.html",
    "lab": true
   },
   {
    "id": "3.3",
    "title": "Page cache: vì sao lần đọc file thứ hai nhanh gấp trăm lần",
    "star": false,
    "slug": "3-3-page-cache.html",
    "lab": true
   },
   {
    "id": "3.4",
    "title": "`fsync` và độ bền dữ liệu: ghi xong rồi mà mất điện vẫn mất dữ liệu",
    "star": false,
    "slug": "3-4-fsync.html",
    "lab": true
   },
   {
    "id": "3.5",
    "title": "`epoll` và I/O không chặn: một luồng phục vụ mười nghìn kết nối",
    "star": false,
    "slug": "3-5-epoll.html",
    "lab": true
   },
   {
    "id": "3.6",
    "title": "`io_uring`: thế hệ I/O bất đồng bộ mới của Linux",
    "star": false,
    "slug": "3-6-io-uring.html",
    "lab": true
   },
   {
    "id": "3.7",
    "title": "OOM killer: ai giết tiến trình của bạn lúc 3 giờ sáng",
    "star": false,
    "slug": "3-7-oom-killer.html",
    "lab": true
   },
   {
    "id": "3.8",
    "title": "Container nhìn từ kernel: cgroup giới hạn CPU, vì sao `GOMAXPROCS` sai trong container",
    "star": false,
    "slug": "3-8-cgroup-gomaxprocs.html",
    "lab": true
   }
  ]
 },
 {
  "no": 4,
  "title": "Mạng bên dưới HTTP",
  "read": "Stevens UNP; sách mạng trong kho; CSAPP ch11",
  "lessons": [
   {
    "id": "4.1",
    "title": "Bắt tay TCP, hàng đợi SYN và accept: kernel làm gì trước khi `accept()` trả về",
    "star": false,
    "slug": "4-1-tcp-handshake-backlog.html",
    "lab": true
   },
   {
    "id": "4.2",
    "title": "TIME_WAIT và hết cổng: vì sao client gọi API dồn dập bị lỗi kết nối",
    "star": false,
    "slug": "4-2-time-wait-het-cong.html",
    "lab": true
   },
   {
    "id": "4.3",
    "title": "Keep-alive và connection pool: chi phí của mỗi kết nối mới",
    "star": false,
    "slug": "4-3-keep-alive-pool.html",
    "lab": true
   },
   {
    "id": "4.4",
    "title": "HTTP/1.1, HTTP/2, HTTP/3: head-of-line blocking và vì sao QUIC chạy trên UDP",
    "star": false,
    "slug": "4-4-http2-http3-hol.html",
    "lab": true
   },
   {
    "id": "4.5",
    "title": "Bắt tay TLS: tốn mấy vòng mạng, và session resumption cứu được gì",
    "star": false,
    "slug": "4-5-tls-handshake.html",
    "lab": true
   },
   {
    "id": "4.6",
    "title": "DNS và TTL: vì sao đổi IP rồi mà một nửa người dùng vẫn vào máy cũ",
    "star": false,
    "slug": "4-6-dns-ttl.html",
    "lab": true
   },
   {
    "id": "4.7",
    "title": "Load balancer L4 và L7: Nginx, HAProxy và cloud LB khác nhau ở đâu",
    "star": false,
    "slug": "4-7-load-balancer-l4-l7.html",
    "lab": true
   },
   {
    "id": "4.8",
    "title": "NAT và conntrack: bảng conntrack đầy là mất gói không rõ lý do",
    "star": false,
    "slug": "4-8-nat-conntrack.html",
    "lab": true
   },
   {
    "id": "4.9",
    "title": "Nagle và delayed ACK: vì sao một request nhỏ bị trễ đúng 40 ms",
    "star": false,
    "slug": "4-9-nagle-delayed-ack.html",
    "lab": true
   }
  ]
 },
 {
  "no": 5,
  "title": "API và giao tiếp giữa dịch vụ",
  "read": "DDIA ch4; Microservices Patterns ch3",
  "lessons": [
   {
    "id": "5.1",
    "title": "REST, gRPC, GraphQL: chọn theo tiêu chí gì",
    "star": false,
    "slug": "5-1-rest-grpc-graphql.html",
    "lab": true
   },
   {
    "id": "5.2",
    "title": "JSON và Protobuf: đóng gói và giải mã tốn bao nhiêu CPU",
    "star": false,
    "slug": "5-2-json-protobuf.html",
    "lab": true
   },
   {
    "id": "5.3",
    "title": "Lỗi N+1 qua mạng và kỹ thuật batching theo danh sách ID",
    "star": false,
    "slug": "5-3-n-cong-1-batching.html",
    "lab": true
   },
   {
    "id": "5.4",
    "title": "Phân trang theo offset và theo cursor: vì sao trang 10.000 rất chậm",
    "star": false,
    "slug": "5-4-phan-trang-cursor.html",
    "lab": true
   },
   {
    "id": "5.5",
    "title": "Idempotency key: bấm \"Thanh toán\" hai lần mà chỉ trừ tiền một lần",
    "star": false,
    "slug": "5-5-idempotency-key.html",
    "lab": true
   },
   {
    "id": "5.6",
    "title": "Polling, long polling, SSE, WebSocket: đẩy dữ liệu xuống client",
    "star": false,
    "slug": "5-6-polling-sse-websocket.html",
    "lab": true
   },
   {
    "id": "5.7",
    "title": "Phiên bản API: thay đổi mà không làm vỡ client cũ",
    "star": false,
    "slug": "5-7-phien-ban-api.html",
    "lab": true
   },
   {
    "id": "5.8",
    "title": "Timeout lan truyền: deadline đi qua chuỗi nhiều dịch vụ",
    "star": false,
    "slug": "5-8-deadline-lan-truyen.html",
    "lab": true
   }
  ]
 },
 {
  "no": 6,
  "title": "Database bên trong",
  "read": "DDIA ch3, ch7; sách CSDL trong kho",
  "lessons": [
   {
    "id": "6.1",
    "title": "Index B-tree: vì sao có index mà truy vấn vẫn quét cả bảng",
    "star": false,
    "slug": "6-1-index-b-tree.html",
    "lab": true
   },
   {
    "id": "6.2",
    "title": "Đọc `EXPLAIN`: planner chọn kế hoạch thế nào",
    "star": false,
    "slug": "6-2-explain-planner.html",
    "lab": true
   },
   {
    "id": "6.3",
    "title": "MVCC: mỗi giao dịch nhìn thấy một ảnh chụp riêng",
    "star": false,
    "slug": "6-3-mvcc-snapshot.html",
    "lab": true
   },
   {
    "id": "6.4",
    "title": "VACUUM và bloat: vì sao bảng 60 GB phình lên 500 GB",
    "star": false,
    "slug": "6-4-vacuum-bloat.html",
    "lab": true
   },
   {
    "id": "6.5",
    "title": "Mức cô lập và các dị thường: lost update, write skew, gặp trong code thật",
    "star": false,
    "slug": "6-5-muc-co-lap.html",
    "lab": true
   },
   {
    "id": "6.6",
    "title": "Khóa và deadlock: đọc `pg_locks` khi hệ thống treo",
    "star": false,
    "slug": "6-6-khoa-deadlock.html",
    "lab": true
   },
   {
    "id": "6.7",
    "title": "Kích thước connection pool: vì sao pool nhỏ hơn lại nhanh hơn",
    "star": false,
    "slug": "6-7-connection-pool-size.html",
    "lab": true
   },
   {
    "id": "6.8",
    "title": "LSM-tree và B-tree: vì sao Cassandra và RocksDB ghi nhanh",
    "star": false,
    "slug": "6-8-lsm-tree.html",
    "lab": true
   },
   {
    "id": "6.9",
    "title": "Độ trễ của read replica: ghi xong, đọc lại không thấy",
    "star": false,
    "slug": "6-9-replica-lag.html",
    "lab": true
   }
  ]
 },
 {
  "no": 7,
  "title": "Tiến hóa dữ liệu và migration",
  "read": "DDIA ch4 Encoding and Evolution",
  "lessons": [
   {
    "id": "7.1",
    "title": "Migration không downtime: mẫu expand–contract qua 5 bước",
    "star": true,
    "slug": "7-1-expand-contract.html",
    "lab": true
   },
   {
    "id": "7.2",
    "title": "Hàng đợi khóa: một lệnh `ALTER TABLE` đang chờ khóa làm treo cả bảng, và cách dùng `lock_timeout`",
    "star": false,
    "slug": "7-2-alter-table-lock.html",
    "lab": true
   },
   {
    "id": "7.3",
    "title": "Backfill theo lô: cập nhật trăm triệu dòng mà không đè chết database",
    "star": false,
    "slug": "7-3-backfill-theo-lo.html",
    "lab": true
   },
   {
    "id": "7.4",
    "title": "Online schema change: gh-ost và pt-osc làm bảng bóng như thế nào",
    "star": false,
    "slug": "7-4-online-schema-change.html",
    "lab": true
   },
   {
    "id": "7.5",
    "title": "Tương thích xuôi và ngược của schema: Avro, Protobuf, JSON",
    "star": false,
    "slug": "7-5-tuong-thich-schema.html",
    "lab": true
   },
   {
    "id": "7.6",
    "title": "Fix forward thay vì rollback: vì sao không khôi phục từ backup",
    "star": false,
    "slug": "7-6-fix-forward.html",
    "lab": true
   },
   {
    "id": "7.7",
    "title": "Chuyển dữ liệu giữa hai hệ thống: dual-write, CDC, đối soát",
    "star": false,
    "slug": "7-7-dual-write-cdc.html",
    "lab": true
   }
  ]
 },
 {
  "no": 8,
  "title": "Cache",
  "read": "DDIA ch5; System Design Interview",
  "lessons": [
   {
    "id": "8.1",
    "title": "Các mẫu cache: cache-aside, read-through, write-through, write-behind",
    "star": false,
    "slug": "8-1-cac-mau-cache.html",
    "lab": true
   },
   {
    "id": "8.2",
    "title": "Vô hiệu hóa cache: \"một trong hai việc khó nhất của khoa học máy tính\"",
    "star": false,
    "slug": "8-2-vo-hieu-hoa-cache.html",
    "lab": true
   },
   {
    "id": "8.3",
    "title": "Cache stampede: key hết hạn, nghìn request cùng đập vào database",
    "star": false,
    "slug": "8-3-cache-stampede.html",
    "lab": true
   },
   {
    "id": "8.4",
    "title": "Hot key: một key chiếm 50% lưu lượng",
    "star": false,
    "slug": "8-4-hot-key.html",
    "lab": true
   },
   {
    "id": "8.5",
    "title": "TTL jitter và XFetch, đi sâu: vì sao phân phối mũ là tối ưu, chọn β theo số đo thật, refresh-ahead, mô phỏng hàng triệu key hết hạn",
    "star": false,
    "slug": "8-5-ttl-jitter-xfetch.html",
    "lab": true
   },
   {
    "id": "8.6",
    "title": "Redis bên trong: một luồng mà vẫn nhanh, persistence, eviction",
    "star": false,
    "slug": "8-6-redis-ben-trong.html",
    "lab": true
   },
   {
    "id": "8.7",
    "title": "CDN: cache ở biên, purge toàn cầu trong vài giây",
    "star": false,
    "slug": "8-7-cdn.html",
    "lab": true
   }
  ]
 },
 {
  "no": 9,
  "title": "Hàng đợi và xử lý bất đồng bộ",
  "read": "Enterprise Integration Patterns; Designing Event-Driven Systems; Building Event-Driven Microservices",
  "lessons": [
   {
    "id": "9.1",
    "title": "At-least-once và consumer idempotent",
    "star": false,
    "slug": "9-1-at-least-once.html",
    "lab": true
   },
   {
    "id": "9.2",
    "title": "Outbox: ghi database và gửi tin mà không mất tin",
    "star": false,
    "slug": "9-2-outbox.html",
    "lab": true
   },
   {
    "id": "9.3",
    "title": "Thứ tự tin nhắn: khi nào cần giữ thứ tự, và giữ bằng cách nào",
    "star": false,
    "slug": "9-3-thu-tu-tin-nhan.html",
    "lab": true
   },
   {
    "id": "9.4",
    "title": "Dead letter queue: tin hỏng đi đâu",
    "star": false,
    "slug": "9-4-dead-letter-queue.html",
    "lab": true
   },
   {
    "id": "9.5",
    "title": "Backpressure: producer nhanh hơn consumer thì chuyện gì xảy ra",
    "star": false,
    "slug": "9-5-backpressure.html",
    "lab": true
   },
   {
    "id": "9.6",
    "title": "Kafka và RabbitMQ: log so với hàng đợi",
    "star": false,
    "slug": "9-6-kafka-rabbitmq.html",
    "lab": true
   },
   {
    "id": "9.7",
    "title": "Job định kỳ phân tán: cron chạy hai lần trên hai máy",
    "star": false,
    "slug": "9-7-job-dinh-ky.html",
    "lab": true
   }
  ]
 },
 {
  "no": 10,
  "title": "Đo hiệu năng cho đúng",
  "read": "Systems Performance (Gregg)",
  "lessons": [
   {
    "id": "10.1",
    "title": "Microservice chậm hơn monolith bao nhiêu: đọc một benchmark có kiểm soát",
    "star": true,
    "slug": "10-1-microservice-monolith.html",
    "lab": true
   },
   {
    "id": "10.2",
    "title": "p50, p95, p99: vì sao trung bình nói dối",
    "star": false,
    "slug": "10-2-percentile.html",
    "lab": true
   },
   {
    "id": "10.3",
    "title": "Tail latency khuếch đại: gọi 10 dịch vụ thì p99 thành p90",
    "star": false,
    "slug": "10-3-tail-latency.html",
    "lab": true
   },
   {
    "id": "10.4",
    "title": "Coordinated omission: công cụ tạo tải cũng có thể nói dối",
    "star": false,
    "slug": "10-4-coordinated-omission.html",
    "lab": true
   },
   {
    "id": "10.5",
    "title": "Định luật Little và lý thuyết hàng đợi: vì sao dùng CPU 80% là bắt đầu nguy",
    "star": false,
    "slug": "10-5-little-hang-doi.html",
    "lab": true
   },
   {
    "id": "10.6",
    "title": "Phương pháp USE và RED: tìm nút cổ chai có hệ thống",
    "star": false,
    "slug": "10-6-use-red.html",
    "lab": true
   },
   {
    "id": "10.7",
    "title": "Benchmark sai cách: warm-up, cache nóng, máy ồn",
    "star": false,
    "slug": "10-7-benchmark-sai-cach.html",
    "lab": true
   },
   {
    "id": "10.8",
    "title": "Ước lượng dung lượng: CPU ms/request ra số core, rồi ra tiền",
    "star": false,
    "slug": "10-8-uoc-luong-dung-luong.html",
    "lab": true
   }
  ]
 },
 {
  "no": 11,
  "title": "Độ tin cậy khi chạy thật",
  "read": "DDIA ch8; Release It! nếu có trong kho",
  "lessons": [
   {
    "id": "11.1",
    "title": "Timeout: mọi lệnh gọi mạng đều cần timeout, đặt bao nhiêu",
    "star": false,
    "slug": "11-1-timeout.html",
    "lab": true
   },
   {
    "id": "11.2",
    "title": "Retry storm: exponential backoff, jitter, retry budget",
    "star": false,
    "slug": "11-2-retry-storm.html",
    "lab": true
   },
   {
    "id": "11.3",
    "title": "Circuit breaker: ngừng gọi dịch vụ đang chết",
    "star": false,
    "slug": "11-3-circuit-breaker.html",
    "lab": true
   },
   {
    "id": "11.4",
    "title": "Bulkhead: cô lập tài nguyên để một lỗi không lan ra cả hệ thống",
    "star": false,
    "slug": "11-4-bulkhead.html",
    "lab": true
   },
   {
    "id": "11.5",
    "title": "Load shedding: từ chối bớt để sống sót",
    "star": false,
    "slug": "11-5-load-shedding.html",
    "lab": true
   },
   {
    "id": "11.6",
    "title": "Graceful shutdown: tắt pod mà không làm rơi request",
    "star": false,
    "slug": "11-6-graceful-shutdown.html",
    "lab": true
   },
   {
    "id": "11.7",
    "title": "Health check: liveness và readiness khác nhau, và health check sai có thể giết cả cụm",
    "star": false,
    "slug": "11-7-health-check.html",
    "lab": true
   },
   {
    "id": "11.8",
    "title": "Connection storm: nghìn client kết nối lại cùng lúc",
    "star": false,
    "slug": "11-8-connection-storm.html",
    "lab": true
   },
   {
    "id": "11.9",
    "title": "Lỗi dây chuyền: một dịch vụ chậm kéo sập mười dịch vụ khác",
    "star": false,
    "slug": "11-9-loi-day-chuyen.html",
    "lab": true
   }
  ]
 },
 {
  "no": 12,
  "title": "Triển khai và vận hành",
  "read": "Cloud Native DevOps with Kubernetes",
  "lessons": [
   {
    "id": "12.1",
    "title": "Rolling update, blue-green, canary: V1 và V2 chạy song song",
    "star": false,
    "slug": "12-1-rolling-canary.html",
    "lab": true
   },
   {
    "id": "12.2",
    "title": "Feature flag: tách deploy khỏi release",
    "star": false,
    "slug": "12-2-feature-flag.html",
    "lab": true
   },
   {
    "id": "12.3",
    "title": "Cấu hình và secret: không để trong image, không để trong git",
    "star": false,
    "slug": "12-3-cau-hinh-secret.html",
    "lab": true
   },
   {
    "id": "12.4",
    "title": "Resource request và limit trong K8s: CPU throttling âm thầm làm tăng p99",
    "star": false,
    "slug": "12-4-cpu-throttling.html",
    "lab": true
   },
   {
    "id": "12.5",
    "title": "Autoscaling: vì sao tải tăng vọt thì autoscale luôn đến muộn",
    "star": false,
    "slug": "12-5-autoscaling.html",
    "lab": true
   },
   {
    "id": "12.6",
    "title": "Migration trong pipeline: chạy trước, chạy sau hay chạy song song với deploy",
    "star": false,
    "slug": "12-6-migration-pipeline.html",
    "lab": true
   },
   {
    "id": "12.7",
    "title": "Build có thể tái lập: cache layer Docker, khóa phiên bản dependency",
    "star": false,
    "slug": "12-7-build-tai-lap.html",
    "lab": true
   },
   {
    "id": "12.8",
    "title": "Phát hành hàng chục lần mỗi ngày: điều kiện kỹ thuật và văn hóa",
    "star": false,
    "slug": "12-8-phat-hanh-lien-tuc.html",
    "lab": true
   }
  ]
 },
 {
  "no": 13,
  "title": "Quan sát hệ thống",
  "read": "Systems Performance; Cloud Native DevOps ch15–16",
  "lessons": [
   {
    "id": "13.1",
    "title": "Log, metric, trace: mỗi loại trả lời câu hỏi nào",
    "star": false,
    "slug": "13-1-log-metric-trace.html",
    "lab": true
   },
   {
    "id": "13.2",
    "title": "Log có cấu trúc và correlation ID",
    "star": false,
    "slug": "13-2-log-co-cau-truc.html",
    "lab": true
   },
   {
    "id": "13.3",
    "title": "Distributed tracing: context đi qua HTTP và hàng đợi thế nào",
    "star": false,
    "slug": "13-3-distributed-tracing.html",
    "lab": true
   },
   {
    "id": "13.4",
    "title": "Cardinality: vì sao thêm nhãn `user_id` làm cháy hóa đơn monitoring",
    "star": false,
    "slug": "13-4-cardinality.html",
    "lab": true
   },
   {
    "id": "13.5",
    "title": "SLO và error budget: đo \"đủ tốt\" bằng số",
    "star": false,
    "slug": "13-5-slo-error-budget.html",
    "lab": true
   },
   {
    "id": "13.6",
    "title": "Cảnh báo theo triệu chứng thay vì nguyên nhân: bớt bị gọi dậy lúc nửa đêm",
    "star": false,
    "slug": "13-6-canh-bao-trieu-chung.html",
    "lab": true
   }
  ]
 },
 {
  "no": 14,
  "title": "Kiến trúc và đánh đổi",
  "read": "Microservices Patterns ch1–2, ch13; DDIA ch12",
  "lessons": [
   {
    "id": "14.1",
    "title": "Monolith, modular monolith hay microservice: chi phí tính bằng CPU và bằng con người",
    "star": true,
    "slug": "14-1-monolith-hay-microservice.html",
    "lab": true
   },
   {
    "id": "14.2",
    "title": "Distributed monolith: tách dịch vụ mà vẫn phải deploy cùng nhau",
    "star": false,
    "slug": "14-2-distributed-monolith.html",
    "lab": true
   },
   {
    "id": "14.3",
    "title": "Sở hữu dữ liệu: thay câu JOIN bằng lời gọi API và cái giá phải trả",
    "star": false,
    "slug": "14-3-so-huu-du-lieu.html",
    "lab": true
   },
   {
    "id": "14.4",
    "title": "Định luật Conway: cấu trúc đội quyết định kiến trúc",
    "star": false,
    "slug": "14-4-dinh-luat-conway.html",
    "lab": true
   },
   {
    "id": "14.5",
    "title": "Hướng sự kiện hay gọi đồng bộ: chọn theo tiêu chí nào",
    "star": false,
    "slug": "14-5-su-kien-hay-dong-bo.html",
    "lab": true
   },
   {
    "id": "14.6",
    "title": "Strangler fig: tách monolith từng mảnh khi hệ thống vẫn đang chạy",
    "star": false,
    "slug": "14-6-strangler-fig.html",
    "lab": true
   },
   {
    "id": "14.7",
    "title": "Blast radius: cô lập lỗi là thiết kế, không phải tự nhiên mà có",
    "star": false,
    "slug": "14-7-blast-radius.html",
    "lab": true
   },
   {
    "id": "14.8",
    "title": "Đọc một hệ thống thật: Discord lưu hàng nghìn tỉ tin nhắn",
    "star": false,
    "slug": "14-8-discord-nghin-ti-tin-nhan.html",
    "lab": true
   }
  ]
 },
 {
  "no": 15,
  "title": "Bảo mật thực chiến",
  "read": "sách bảo mật mạng trong kho",
  "lessons": [
   {
    "id": "15.1",
    "title": "Lưu mật khẩu: bcrypt và argon2, vì sao không dùng SHA-256",
    "star": false,
    "slug": "15-1-luu-mat-khau.html",
    "lab": true
   },
   {
    "id": "15.2",
    "title": "Session và JWT: thu hồi token và những cái bẫy hay gặp",
    "star": false,
    "slug": "15-2-session-va-jwt.html",
    "lab": true
   },
   {
    "id": "15.3",
    "title": "OAuth 2.0 và OIDC: luồng authorization code + PKCE",
    "star": false,
    "slug": "15-3-oauth-oidc-pkce.html",
    "lab": true
   },
   {
    "id": "15.4",
    "title": "TLS và mTLS: chứng chỉ, chuỗi tin cậy, cert hết hạn làm sập dịch vụ",
    "star": false,
    "slug": "15-4-tls-va-mtls.html",
    "lab": true
   },
   {
    "id": "15.5",
    "title": "SQL injection, SSRF, IDOR: ba lỗi backend hay mắc nhất",
    "star": false,
    "slug": "15-5-sqli-ssrf-idor.html",
    "lab": true
   },
   {
    "id": "15.6",
    "title": "Rate limiting: token bucket, sliding window, rate limit phân tán",
    "star": false,
    "slug": "15-6-rate-limiting.html",
    "lab": true
   },
   {
    "id": "15.7",
    "title": "Lộ secret: key trong git, trong log, trong image; phát hiện và xoay vòng",
    "star": false,
    "slug": "15-7-lo-secret.html",
    "lab": true
   }
  ]
 },
 {
  "no": 16,
  "title": "Backend cho ứng dụng AI",
  "read": "",
  "lessons": [
   {
    "id": "16.1",
    "title": "Gọi API LLM: streaming, timeout, retry, chi phí theo token",
    "star": false,
    "slug": "16-1-goi-api-llm.html",
    "lab": true
   },
   {
    "id": "16.2",
    "title": "Rate limit và hàng đợi cho LLM: phục vụ nhiều người dùng với hạn mức có hạn",
    "star": false,
    "slug": "16-2-hang-doi-cho-llm.html",
    "lab": true
   },
   {
    "id": "16.3",
    "title": "Cache cho LLM: prompt caching và semantic cache",
    "star": false,
    "slug": "16-3-cache-cho-llm.html",
    "lab": true
   },
   {
    "id": "16.4",
    "title": "Tìm kiếm vector: embedding, ANN index, kết hợp với tìm kiếm từ khóa",
    "star": false,
    "slug": "16-4-tim-kiem-vector.html",
    "lab": true
   },
   {
    "id": "16.5",
    "title": "MCP: để AI agent gọi công cụ backend một cách an toàn",
    "star": false,
    "slug": "16-5-mcp-goi-cong-cu.html",
    "lab": true
   }
  ]
 },
 {
  "no": 17,
  "title": "Mổ xẻ sự cố thật",
  "read": "Mỗi bài đọc một postmortem công khai và chỉ ra nó nối với bài nào trong khóa",
  "lessons": [
   {
    "id": "17.1",
    "title": "Migration chờ autovacuum, ghi dồn sau hàng đợi khóa, autoscale làm cạn connection (Photoroom)",
    "star": false,
    "slug": "17-1-migration-cho-autovacuum.html",
    "lab": true
   },
   {
    "id": "17.2",
    "title": "Connection storm làm cache node lên 100% CPU (Uber/Valkey)",
    "star": false,
    "slug": "17-2-connection-storm-valkey.html",
    "lab": true
   },
   {
    "id": "17.3",
    "title": "Pool cạn vì truy vấn chậm không bị hủy (Mux)",
    "star": false,
    "slug": "17-3-pool-can-truy-van-khong-huy.html",
    "lab": true
   },
   {
    "id": "17.4",
    "title": "Purge cache toàn cầu trong vài giây (Cloudflare)",
    "star": false,
    "slug": "17-4-purge-toan-cau-cloudflare.html",
    "lab": true
   },
   {
    "id": "17.5",
    "title": "Retry không có jitter làm sập hệ thanh toán sau khi vừa hồi phục",
    "star": false,
    "slug": "17-5-retry-khong-jitter-thanh-toan.html",
    "lab": true
   },
   {
    "id": "17.6",
    "title": "Bài tổng kết: tự viết postmortem cho một sự cố trong lab",
    "star": false,
    "slug": "17-6-viet-postmortem.html",
    "lab": true
   }
  ]
 }
];
