# Ouroboros — Tóm tắt một trang

> Bản tóm tắt ngày 15/12/2026, gom từ `README`, `SPEC`, `KIEN-TRUC` và các trao đổi gần đây.
> Mục nào ghi *(đề xuất)* là chưa chốt.

## 1. Hệ thống này là gì

Một **đám mây thu nhỏ tự viết từ đầu**, từ chỗ ghi byte xuống đĩa lên tới API cho người khác thuê,
rồi cho nó **tự chạy chính nó** (con rắn cắn đuôi): bộ điều phối lưu trạng thái của mình trong kho dữ liệu
do chính nó quản lý.

Có hai phần, ranh giới là một bộ interface:

- **Core (nền):** một mình bạn viết, 09/2026 → 05/2028. Viết lại những thứ tương đương RocksDB, etcd, runc và Kubernetes.
- **Service nghiệp vụ (`ouro-cloud`):** cả nhóm viết, làm BTL HK2 2026–2027. Biến phần nền thành dịch vụ cho thuê: tài khoản, hạn mức, tính tiền.

## 2. Mục đích

| Cho ai | Mục đích |
|---|---|
| Bạn | Hiểu hạ tầng tới tận đáy, có dự án chiều sâu cho CV hướng Cloud/Infrastructure rồi AI Infrastructure |
| Nhóm | BTL chung cho 3 môn: Kiến trúc và thiết kế phần mềm (INT1427), Hướng dịch vụ (INT1448), Đảm bảo chất lượng (INT1416) |

## 3. Sản phẩm đầu ra

1. **Một cụm 3 máy** chạy container của người thuê. Máy chết thì tự phục hồi, khởi động lại cả cụm thì về đúng trạng thái cũ.
2. **API cho thuê:** đăng ký, tạo project, thuê container, lưu object, xem hóa đơn.
3. **Lối vào cho người dùng:** CLI `ouro` (`apply`, `plan`, `install`), file `stack.yaml`, sau đó là Web Console.
4. **Hạ tầng có ML** *(đề xuất)*: tự scale theo dự báo tải, phát hiện máy bất thường, luôn có luật cứng dự phòng, có trang giải thích vì sao AI quyết định như vậy.
5. **Bằng chứng đo được:** benchmark trước và sau mỗi tối ưu, bảng p50/p95/p99, bảng so model với luật cứng, 9 bài blog và video demo.

## 4. Kiến trúc

```
  Người dùng: CLI ouro · Web Console · stack.yaml          (client, gọi Gateway)
        │
┌───────▼──────── SERVICE NGHIỆP VỤ  ouro-cloud ── nhóm · Go (Billing có thể là Java) ─┐
│ Gateway · IAM/tenant · Compute API · Object API · Quota · Billing                    │
│ mỗi service có DB riêng; gọi nhau qua gRPC hoặc sự kiện (Kafka, outbox, Saga)        │
└───────┬──────────────────────────────────────────────────────────────────────────────┘
        │  interface: Runtime · StateStore · EventBus · Deployer · BlobBackend · Metrics
        │  (HK2 cắm Docker, PostgreSQL, Kafka; khi core xong thì cắm đồ tự viết)
┌───────▼──────── CORE ── bạn · C → Go, Python cho ML ─────────────────────────────────┐
│ ouro-ctl   orchestrator: API server, scheduler, vòng Reconcile      Go      Phase 7  │
│            + autoscaler dự đoán, theo dõi node bất thường (đề xuất)                  │
│ ouro-run   container runtime: namespaces, cgroups, overlayfs, veth  Go + C  Phase 6  │
│ ouro-dist  Raft, gossip, replication                                Go      Phase 5  │
│ ouro-net   server mạng: epoll, wire protocol, thread pool           C → Go  Ph 3–4   │
│ ouro-store storage engine: B-Tree, LSM, WAL, buffer pool            C       Ph 1–2   │
│ ouro-scope đo đạc xuyên suốt: bench, pprof, metric, tracing                          │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

**Luật vàng:**
- Mỗi tầng chỉ gọi tầng ngay dưới nó.
- Service không đọc DB của service khác.
- Model AI không bao giờ là điểm chết: model lỗi thì dùng luật cứng.

DataGrip mini **không** thuộc hệ thống. Nó là một ứng dụng khách thuê, triển khai lên Ouroboros qua Gateway như mọi khách hàng khác.

Sơ đồ có hình: `ouroboros-kien-truc-ai.html`. Chi tiết: `ouroboros-SPEC.md`, `ouroboros-KIEN-TRUC.md`.

## 5. Kiến thức cần cho cả hệ thống

| Mảng | Dùng ở đâu | Sách trong `sach/` |
|---|---|---|
| Máy tính và C: bộ nhớ, cache, con trỏ, allocator | Core, Phase 0–2 | CSAPP |
| Hệ điều hành: tiến trình, luồng, khóa, virtual memory, file system | `ouro-store`, `ouro-run` | OSTEP, TLPI, Linux Kernel Development |
| Storage engine: B-Tree, LSM, WAL, recovery | `ouro-store` | Database Internals (Part I), PostgreSQL 14 Internals |
| Mạng: TCP, socket, epoll, HTTP | `ouro-net`, Gateway | UNIX Network Programming, TCP/IP Illustrated, HTTP TDG, HPBN |
| Go | Core từ Phase 4, toàn bộ service | Learning Go 2e, Mastering Go, Network Programming with Go |
| Hệ phân tán: đồng thuận, sao chép, chịu lỗi | `ouro-dist`, `ouro-ctl` | DDIA, Database Internals (Part II), Distributed Systems (Tanenbaum), Distributed Services with Go |
| Container | `ouro-run` | Container Security (Liz Rice), Docker Deep Dive |
| Orchestration | `ouro-ctl` | Kubernetes Up & Running, Cloud Native Go |
| Microservice, sự kiện | `ouro-cloud` | Microservices Patterns, Enterprise Integration Patterns, Kafka TDG, Building Event-Driven Microservices |
| Bảo mật | IAM, Gateway, `ouro-run` | Network Security, Container Security |
| Đo đạc, quan sát | `ouro-scope`, mọi service | Systems Performance (Gregg), Observability Engineering |
| Giao hàng, kiểm thử | CI/CD, test của nhóm | Continuous Delivery |
| ML cho hệ thống *(đề xuất)* | autoscaler, phát hiện bất thường | Machine Learning Systems Vol 1–2, Understanding AI Infra |

## 6. Mỗi thành phần cần kiến thức gì

### Core (bạn)

| Thành phần | Làm gì | Kiến thức chính |
|---|---|---|
| `ouro-store` | Ghi dữ liệu xuống đĩa không mất khi cúp điện | Page layout, B-Tree, LSM, WAL, buffer pool, `fsync`, recovery, khóa nhiều luồng |
| `ouro-net` | Cho máy khác nói chuyện với store | Socket, epoll, thiết kế wire protocol, thread pool, backpressure |
| `ouro-dist` | Ba bản sao đồng ý một sự thật dù máy chết | Raft (bầu leader, sao chép log, snapshot), gossip, mô hình nhất quán |
| `ouro-run` | Nhốt tiến trình vào hộp | Namespaces, cgroups v2, overlayfs, veth/bridge, seccomp, `clone`/`pivot_root`, pty |
| `ouro-ctl` | Đọc ý muốn, làm thực tế khớp ý muốn | Vòng Reconcile idempotent, scheduler (lọc và chấm điểm), watch/informer, API có version |
| `ouro-scope` | Đo trước khi tối ưu | Benchmark tái lập được, `perf`, `pprof`, metric kiểu Prometheus, tracing |
| Autoscaler + theo dõi node *(đề xuất)* | Scale theo dự báo, bắt máy bất thường | Chuỗi thời gian, LSTM, autoencoder, PyTorch, ONNX hoặc gRPC, so sánh công bằng với baseline |

### Service nghiệp vụ (nhóm)

| Service | Làm gì | Kiến thức chính | Ngôn ngữ |
|---|---|---|---|
| **Gateway** | Cửa vào duy nhất | Reverse proxy, xác thực token, rate limit (token bucket), middleware dạng Chain of Responsibility, request ID, tracing | Go |
| **IAM / tenant** | Tài khoản, project, khóa API, vai trò | Băm mật khẩu, JWT, RBAC, multi-tenant, bảng quyết định để test quyền | Go (Java cũng hợp) |
| **Compute API** | Thuê và xóa container | Saga và bước bù, Transactional Outbox, máy trạng thái vòng đời instance, idempotency, adapter `Runtime` | Go |
| **Object API** | Bucket và object kiểu S3 | HTTP streaming, upload nhiều phần, metadata tách khỏi byte, checksum, adapter `BlobBackend` | Go |
| **Quota** | Giữ chỗ và trả chỗ tài nguyên | gRPC đồng bộ, transaction và khóa chống vượt hạn mức khi gọi đồng thời, giá trị biên | Go |
| **Billing** | Nhận usage, định giá, hóa đơn tháng | Kafka consumer idempotent, transaction, xử lý theo lô, làm tròn tiền, sự kiện tới trễ hoặc tới hai lần | Go, hoặc Java cho bạn trong nhóm *(đề xuất)* |

**Kiến thức chung cho cả nhóm:**
- `.proto` và OpenAPI trong `contracts/`, versioning `/v1`
- Database per service
- Circuit breaker
- OpenTelemetry
- Test bằng bản fake của interface
- Load test k6
- Tiêm lỗi vào Saga
- Sơ đồ C4 và ADR

## 7. Thứ tự làm

| Khi nào | Core (bạn) | Nhóm |
|---|---|---|
| 2026 → 05/2027 | Phase 0–3: C, storage, concurrency, mạng | HK2: 6 service trên Docker + PostgreSQL + Kafka |
| Sau 30/12/2026 *(đề xuất)* | Phần AI: metric + load generator → autoscale dự đoán → phát hiện bất thường → CLI/Console → agent → tự train lại | |
| 05/2027 → 02/2028 | Phase 4–7: Go, Raft, container runtime, orchestrator | |
| 2028 | Khép vòng: 6 service chạy trên core tự viết. Phase 8: AI Infrastructure | |

## 8. Còn đang mở

1. Lịch: "code sau 30/12" khớp với `PROGRESS.md` thế nào (Phase 2 bắt đầu 28/12)?
2. Tên CLI: `ouro` hay `ouroctl`?
3. `ouro-metrics` có phải là một phần của `ouro-scope` không?
4. Chạy model bằng ONNX hay gRPC trước?
5. Billing viết bằng Java cho bạn trong nhóm?
6. Phần AI có tính vào BTL không? Đề xuất: không, chỉ lấy bảng so model với luật cứng làm minh chứng cho môn Đảm bảo chất lượng.
