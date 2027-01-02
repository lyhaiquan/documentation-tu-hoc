# Ouroboros — Thiết kế kỹ thuật

Mở file này khi bắt đầu một phase mới. Nó nói **xây cái gì** và **xong là thế nào**.

Nguyên tắc chung: mỗi thành phần phải **đứng một mình được** — chạy được, test được,
demo được, kể cả khi mọi thứ phía trên chưa tồn tại.

---

## Bố cục repo

Code nằm ở `~/code/ouroboros/`, **không** nằm cùng thư mục sách.

```
ouroboros/
├── store/          Phase 1-2   C
│   ├── src/        page.c btree.c lsm.c wal.c bufpool.c recovery.c
│   ├── include/
│   └── tests/
├── net/            Phase 3     C       (bản C giữ lại để đối chiếu)
├── netgo/          Phase 4     Go      (bản viết lại)
├── dist/           Phase 5     Go      raft/ gossip/ replica/
├── run/            Phase 6     Go + C  ns/ cgroup/ image/ network/
├── ctl/            Phase 7     Go      apiserver/ scheduler/ controller/
├── scope/          xuyên suốt  bench harness, pprof, perf script
├── scratch/        vùng nháp — gõ theo sách ở đây, KHÔNG commit vào dự án chính
└── docs/           ghi chép thiết kế, sơ đồ, kết quả benchmark
```

`scratch/` vào `.gitignore`. Đó là nơi gõ theo *Distributed Services with Go*.
Code trong `dist/` phải được viết lại từ đầu với sách đóng.

---

## Phase 0 — Nền: hiểu cái máy

Chưa phải thành phần của Ouroboros. Đây là phần luyện tay và luyện mắt.

**Xây:**
| Thứ | Mô tả |
|---|---|
| `myalloc` | `malloc`/`free` tự viết: implicit free list → explicit → segregated fit |
| `mountain` | Đo memory mountain — throughput đọc theo stride và working-set size |
| `hexdump` | Tự viết, để quen với việc nhìn byte thô |

**Xong khi:**
- [ ] `myalloc` pass bộ test của CSAPP malloc lab, utilization > 70%
- [ ] Bạn giải thích được **bằng số đo của chính mình** vì sao duyệt mảng 2D theo cột chậm hơn theo hàng ~6 lần
- [ ] Bạn đọc được output `objdump -d` của hàm mình viết mà không hoảng

---

## `ouro-store` — Storage engine (Phase 1–2, C)

Trái tim của cả hệ thống. Nếu cái này sai, mọi thứ trên nó vô nghĩa.

### Giao diện

```c
store_t *store_open(const char *path, store_opts_t *opts);
int      store_put(store_t *s, const slice_t key, const slice_t val);
int      store_get(store_t *s, const slice_t key, slice_t *out);
int      store_del(store_t *s, const slice_t key);
iter_t  *store_scan(store_t *s, const slice_t from, const slice_t to);
int      store_close(store_t *s);
```

Cố ý nhỏ. Mọi độ phức tạp nằm bên dưới, không lộ ra ngoài.

### Các lớp bên trong

| Lớp | Trách nhiệm | Sách |
|---|---|---|
| **Page layout** | Slotted page, header, checksum, free space map | DB Internals Ch3 |
| **B-Tree** | insert / split / delete / merge / rebalance | DB Internals Ch2, 4, 6 |
| **LSM** | memtable, SSTable, compaction (level + size-tiered) | DB Internals Ch7 |
| **Buffer pool** | Page cache, pin/unpin, thay thế CLOCK | OSTEP Ch22, Rogov Part II |
| **WAL** | Append-only log, LSN, group commit, fsync policy | DB Internals Ch5, Rogov Part II |
| **Recovery** | Redo từ WAL, checkpoint, phát hiện torn page | DB Internals Ch5 |

### Quyết định thiết kế cần tự trả lời (ghi vào `docs/`)

1. Page size bao nhiêu? Vì sao không lớn hơn / nhỏ hơn?
2. `mmap` hay `pread`/`pwrite`? Đọc lập luận của cả hai phe rồi chọn, ghi lý do.
3. `fsync` mỗi commit hay group commit? Đánh đổi độ bền ↔ throughput ở đâu?
4. B-Tree và LSM: giữ **cả hai** để benchmark đối đầu. Mỗi cái thắng ở workload nào?

### Xong khi
- [ ] 1000 lần `kill -9` ngẫu nhiên giữa lúc ghi → không mất dữ liệu đã ack, không hỏng file
- [ ] Benchmark B-Tree vs LSM trên 3 workload (ghi tuần tự, ghi ngẫu nhiên, đọc nhiều) — có biểu đồ
- [ ] `store_scan` trả đúng thứ tự trên 10 triệu key
- [ ] Không rò bộ nhớ (valgrind sạch), không race (ThreadSanitizer sạch)
- [ ] Chạy được đa luồng: nhiều reader + một writer, có file locking

---

## `ouro-net` — Lớp mạng (Phase 3 C → Phase 4 Go)

### Wire protocol

Nhị phân, tự thiết kế. Không JSON, không HTTP ở lớp này.

```
┌────────┬────────┬─────────┬──────────┬─────────┬──────────┐
│ magic  │ ver    │ opcode  │ req_id   │ len     │ payload  │
│ 4 byte │ 1 byte │ 1 byte  │ 8 byte   │ 4 byte  │ len byte │
└────────┴────────┴─────────┴──────────┴─────────┴──────────┘
```

Tự trả lời: little hay big endian? Vì sao? (CSAPP Ch2.1 có câu trả lời.)

### Kiến trúc server

Đọc **UNP Ch30** trước, chọn một kiến trúc, ghi lý do vào `docs/`. Gợi ý lộ trình:

1. Bản 1: iterative — một client một lúc. Cố tình làm sai để thấy nó sai.
2. Bản 2: fork mỗi kết nối. Đo xem chết ở bao nhiêu client.
3. Bản 3: thread pool + blocking I/O.
4. Bản 4: **epoll + event loop + thread pool** — bản cuối.

Đo cả bốn bản. Đây là chỗ số liệu dạy nhiều hơn sách.

### Phase 4: viết lại bằng Go

Giữ **cả hai** bản. So sánh và ghi vào `docs/c-vs-go.md`:

| Chỉ số | C | Go |
|---|---|---|
| Số dòng code | | |
| Throughput (req/s) | | |
| Latency p50 / p99 / p999 | | |
| Bộ nhớ khi 10k kết nối | | |
| Thời gian viết (giờ) | | |

Đây là bảng bạn sẽ kể trong phỏng vấn.

### Xong khi
- [ ] Giữ 10.000 kết nối đồng thời, ổn định
- [ ] Đọc được `tcpdump` và giải thích được một gói retransmit cụ thể
- [ ] Xử lý đúng: partial read/write, `EINTR`, `EAGAIN`, backpressure, slow client
- [ ] Graceful shutdown: `SIGTERM` → ngừng nhận mới, xử nốt đang có, thoát sạch
- [ ] Bản Go có cùng bộ test integration với bản C và cùng pass

---

## `ouro-dist` — Lớp phân tán (Phase 5, Go)

### Thành phần

| Thành phần | Nội dung | Nguồn |
|---|---|---|
| **Raft** | Leader election, log replication, snapshot, membership change | Raft paper + DB Int. Ch14 |
| **Gossip** | Failure detector kiểu SWIM, membership | DB Int. Ch9, 12 |
| **Replication** | Bọc `ouro-store` sau Raft log | DB Int. Ch11, DDIA Ch5 |
| **Client** | Tìm leader, retry, load balance đọc sang follower | DSwGo Ch9 |

### Quyết định cần tự trả lời

1. Read từ leader (linearizable) hay từ follower (nhanh, có thể cũ)? Cho client chọn?
2. Snapshot khi nào? Log dài bao nhiêu thì cắt?
3. Mất mạng chia đôi cluster (network partition) — bên thiểu số làm gì?

### Xong khi
- [ ] 3 node. Giết leader → bầu lại trong **dưới 1 giây**, không mất commit đã ack
- [ ] Thêm/bớt node khi đang chạy, không downtime
- [ ] Test kiểu Jepsen đơn giản: chèn lỗi mạng ngẫu nhiên, kiểm tra tính nhất quán
- [ ] Node chết 10 phút rồi sống lại → tự bắt kịp qua snapshot + log

---

## `ouro-run` — Container runtime (Phase 6, Go + C)

### Những gì phải tự làm, không thư viện

| Cơ chế | Syscall / giao diện |
|---|---|
| Namespaces | `clone()` / `unshare()` với `CLONE_NEW{PID,NET,NS,UTS,IPC,USER}` |
| Cgroups v2 | Ghi vào `/sys/fs/cgroup/...` — `memory.max`, `cpu.max`, `pids.max` |
| Filesystem | `overlayfs` mount, `pivot_root()`, gỡ mount cũ |
| Bảo mật | `seccomp` BPF filter, drop capabilities, no-new-privs |
| Mạng | `veth` pair, bridge, `iptables`/`nftables` NAT, cấp IP |
| Image | Layer dạng tar + manifest, tương thích OCI image spec |

### Giao diện

```
ouro-run run <image> <cmd>       chạy container
ouro-run ps                      liệt kê
ouro-run exec <id> <cmd>         vào container đang chạy
ouro-run rm <id>                 xóa
ouro-run pull <ref>              kéo image (OCI registry)
```

### Xong khi
- [ ] `ouro-run run alpine /bin/sh` → shell cô lập: không thấy process host, hostname riêng, mạng riêng
- [ ] Giới hạn 256MB RAM thực sự có hiệu lực (thử cấp phát 512MB → bị kill)
- [ ] Container ping được ra ngoài và ping được container khác
- [ ] Rootless: chạy được với user thường qua user namespace
- [ ] **Bạn kể được từng syscall đã gọi, theo đúng thứ tự, và vì sao thứ tự đó**

Điều cuối cùng quan trọng nhất. Đó là câu hỏi phỏng vấn.

---

## `ouro-ctl` — Orchestrator (Phase 7, Go)

Chỗ con rắn cắn đuôi.

### Mô hình

Khai báo, không mệnh lệnh. Người dùng mô tả **trạng thái mong muốn**;
hệ thống tự làm cho thực tế khớp với mong muốn.

```yaml
kind: Service
name: ouro-db
replicas: 3
image: ouro-store:v1
resources: { memory: 512Mi, cpu: 1.0 }
```

### Thành phần

| Thành phần | Trách nhiệm |
|---|---|
| **API server** | REST/gRPC, validate, ghi trạng thái mong muốn xuống store |
| **State store** | **Cluster `ouro-store` + Raft từ Phase 5** — thay etcd |
| **Scheduler** | Chọn node cho mỗi workload: lọc → chấm điểm → gán |
| **Controller** | Vòng lặp reconcile: đọc mong muốn, đọc thực tế, làm cho khớp |
| **Node agent** | Chạy trên mỗi node, gọi `ouro-run`, báo trạng thái về |

### Vòng reconcile — hiểu cái này là hiểu Kubernetes

```
lặp mãi mãi:
    mong_muốn  = đọc từ store
    thực_tế    = hỏi các node agent
    với mỗi khác biệt:
        hành động để thu hẹp khác biệt
    ngủ một nhịp
```

Đơn giản đến mức khó tin. Toàn bộ Kubernetes là ý tưởng này lặp lại ở 30 chỗ khác nhau.

### Xong khi
- [ ] `ouroctl apply -f ouro-cluster.yaml` khởi động 3 replica `ouro-store`
- [ ] Giết một container bằng tay → controller tự tạo lại trong 10 giây
- [ ] Rolling update: đổi image, không downtime
- [ ] **Trạng thái của `ouro-ctl` nằm trong chính cluster `ouro-store` mà nó quản lý**
- [ ] `ouroctl exec -it` hoạt động (cần pty — TLPI Ch62, 64)
- [ ] Reboot cả cụm → tự phục hồi về đúng trạng thái trước đó

---

## `ouro-scope` — Quan sát (xuyên suốt)

Không phải phase riêng. Làm dần từ Phase 1.

| Thứ | Khi nào thêm |
|---|---|
| Bench harness tái lập được | Phase 1 |
| `perf stat` / cache miss counters | Phase 1 (CSAPP Ch5–6) |
| Structured logging | Phase 3 |
| `pprof` CPU + heap profile | Phase 4 |
| Metrics kiểu Prometheus | Phase 5 |
| Distributed tracing | Phase 7 |

**Luật:** không tối ưu thứ gì chưa đo. Mỗi lần tối ưu phải có số trước và số sau,
ghi vào `docs/bench/`.

---

## Phase 8 — AI Infrastructure

Mở rộng, không viết lại.

| Thêm vào | Xây trên | Sách |
|---|---|---|
| Device plugin phát hiện GPU; scheduler xếp theo GPU | `ouro-ctl` scheduler | MLSys *AI Acceleration* |
| Checkpoint/resume khi train bị đứt | `ouro-store` WAL | MLSys *Training* |
| All-reduce đồng bộ gradient giữa worker | `ouro-net` + `ouro-dist` | MLSys *Training* |
| Inference server: dynamic batching, hàng đợi, giới hạn độ trễ | `ouro-net` | MLSys *Efficient AI* |
| Benchmark harness cho model serving | `ouro-scope` | MLSys *Benchmarking AI* |

### Xong khi
- [ ] Train một model nhỏ phân tán trên 3 node của cụm mình, máy chết giữa chừng vẫn resume được
- [ ] Inference server đạt mục tiêu p99 latency đặt trước, có dynamic batching
- [ ] Scheduler xếp đúng workload cần GPU vào node có GPU

---

## Lớp dịch vụ — `ouro-cloud` (thêm 13/12/2026)

> Phần này **thêm vào** kế hoạch gốc, không thay phase nào ở trên.
> Nền (Phase 0–7) giống như tự viết etcd, runc và Kubernetes. Muốn thành một
> **đám mây cho người khác thuê**, cần thêm một lớp dịch vụ ở trên. Lớp này mới là
> microservice, và là BTL chung cho ba môn HK2 2026–2027: Kiến trúc và thiết kế
> phần mềm (INT1427), Phát triển phần mềm hướng dịch vụ (INT1448), Đảm bảo chất
> lượng phần mềm (INT1416).

### Vị trí trong hệ thống

```
  Người dùng ── ouroctl / web console
        │
 ┌──────▼─────────── LỚP DỊCH VỤ ouro-cloud (microservice) ──────────┐
 │ Gateway · IAM/tenant · Compute API · Object API · Billing · Quota  │
 │ mỗi service: DB riêng, gọi nhau qua gRPC / sự kiện                  │
 └──────┬─────────────────────────────────────────────────────────────┘
        │ chỉ gọi qua interface, không biết bên dưới là gì
 ┌──────▼─────────── NỀN (Phase 1–7) ──────────────────────────────────┐
 │ ouro-ctl · ouro-run · ouro-dist · ouro-net · ouro-store · ouro-scope│
 └─────────────────────────────────────────────────────────────────────┘
```

🐍 Con rắn vẫn cắn đuôi: các service cho thuê cũng chạy thành container do
`ouro-ctl` đặt xuống, và lưu trạng thái vào `ouro-store`.

### Sáu service

| Service | Trách nhiệm | API chính | Sự kiện phát ra | DB riêng |
|---|---|---|---|---|
| **Gateway** | Cửa vào duy nhất: xác thực token, rate limit (token bucket), định tuyến, gắn request ID | chuyển tiếp `/v1/*` | — | không có |
| **IAM / tenant** | Tài khoản, project (tenant), khóa API, vai trò admin/member | `POST /v1/signup`, `/v1/login`, `/v1/projects`, `/v1/keys` | `ProjectCreated`, `KeyRevoked` | tài khoản, project, khóa |
| **Compute API** | Thuê container: nhận yêu cầu, điều phối Saga tạo/xóa, báo trạng thái | `POST /v1/instances`, `GET /v1/instances/{id}`, `DELETE ...` | `InstanceRequested`, `InstanceStarted`, `InstanceFailed`, `InstanceStopped` | instance, outbox |
| **Object API** | Bucket và object kiểu S3 thu nhỏ | `PUT/GET/DELETE /v1/buckets/{b}/objects/{k}` | `ObjectStored`, `ObjectDeleted` | metadata object |
| **Quota** | Hạn mức từng project (CPU, RAM, số container, GB lưu trữ); giữ chỗ và trả chỗ | gRPC `Reserve`, `Release`, `Get` | `QuotaExceeded` | hạn mức, lượng đang giữ |
| **Billing** | Nhận usage, định giá, hóa đơn theo tháng | `GET /v1/usage`, `/v1/invoices` | `InvoiceIssued` | usage, hóa đơn |

Luật vàng áp lên lớp này: **service không đọc DB của service khác.** Cần dữ liệu
thì gọi API hoặc nghe sự kiện.

### Thuê một container là một Saga

```
1. Compute API  lưu PENDING + dòng outbox trong CÙNG một transaction
2. Quota        Reserve(cpu, ram)                       ↺ bù: Release
3. Runtime      tạo container, cấp IP (qua interface)   ↺ bù: xóa container, thu hồi IP
4. Compute API  RUNNING · Billing bắt đầu đếm usage
   lỗi hoặc timeout ở bước nào → chạy các bước bù theo thứ tự ngược lại → FAILED
```

Mọi consumer phải **idempotent** theo `instance_id`, vì một sự kiện có thể tới hai lần.

### Viết trước trên đồ có sẵn, đổi sang nền sau

Theo `PROGRESS.md`, nền chỉ đủ để chở lớp dịch vụ sau Phase 7 (27/02/2028).
BTL HK2 2026–2027 cần chạy trước đó, nên mỗi chỗ lớp dịch vụ chạm xuống nền
đi qua một **interface do mình định nghĩa**. Hôm nay cắm đồ có sẵn, khi phase
tương ứng xong thì cắm đồ tự viết, code service không đổi.

| Interface | Bản BTL (HK2 2026–2027) | Đổi sang | Khi nào |
|---|---|---|---|
| `StateStore` (DB của từng service) | PostgreSQL | `ouro-store` + `ouro-dist` | sau Phase 5 |
| `Runtime` (tạo/xóa container, cấp IP) | Docker Engine API | `ouro-run` | sau Phase 6 |
| `Deployer` (đặt các service xuống máy) | Docker Compose | `ouroctl apply -f ouro-cloud.yaml` | sau Phase 7 |
| `EventBus` (Publish, Subscribe) | Kafka | log tự viết trên `ouro-dist` | sau Phase 5 |
| `BlobBackend` (byte của object) | file trên đĩa local | `ouro-store` | sau Phase 2 |
| `Metrics`, tracing | Prometheus, OpenTelemetry | `ouro-scope` | dần dần |

Đây không phải đi đường tắt: dùng PostgreSQL trước cho bạn **một bản chuẩn để
so**. Lúc đổi sang `ouro-store`, chạy cùng bộ test và cùng benchmark trên cả hai.

### Ngôn ngữ (đã chốt 13/12/2026: toàn bộ Go)

Nền giữ nguyên như kế hoạch gốc (C rồi Go). Cả sáu service của lớp dịch vụ viết bằng Go:
một bộ công cụ, khớp Phase 4–7 và hướng VDT.

Hợp đồng giữa các service vẫn viết bằng file `.proto` (gRPC) và schema sự kiện,
đặt trong một thư mục `contracts/` dùng chung; tracing bằng OpenTelemetry để một
request đi xuyên nhiều service vẫn nhìn thấy trọn.

### Mỗi môn chấm phần nào

| Môn | Thể hiện ở đâu |
|---|---|
| Kiến trúc và thiết kế phần mềm (INT1427) | Sơ đồ C4, ADR; State (vòng đời instance), Strategy (chọn máy), Adapter (các interface ở trên), Chain of Responsibility (middleware Gateway) |
| Hướng dịch vụ (INT1448) | Database per service, API Gateway, Saga, Transactional Outbox, idempotent consumer, circuit breaker, hợp đồng OpenAPI/protobuf, versioning `/v1` |
| Đảm bảo chất lượng (INT1416) | Kiểm thử chuyển trạng thái (vòng đời instance), bảng quyết định (quyền IAM), giá trị biên (quota), load test k6, tiêm lỗi vào Saga |

Mỗi người trong nhóm nhận trọn một hoặc hai service để tự bảo vệ phần cá nhân.

### Xong khi

**Bản BTL (tuần 13 HK2 2026–2027):**
- [ ] Đăng ký → tạo project → thuê container qua API → container chạy, có IP → upload object → xem hóa đơn, chạy trọn trên máy thật
- [ ] Giết Runtime giữa bước 3 của Saga → hoàn tác sạch: quota trả lại, không còn container mồ côi
- [ ] Không service nào mở kết nối tới DB của service khác (kiểm bằng cấu hình mạng, không chỉ bằng lời hứa)
- [ ] Load test k6 với tốc độ đến cố định: có bảng p50 / p95 / p99 cho thuê container và cho PUT object
- [ ] Mỗi interface ở bảng trên có ít nhất một bản giả (fake) để test service không cần Docker hay PostgreSQL

**Bản khép vòng (sau Phase 7):**
- [ ] `ouroctl apply -f ouro-cloud.yaml` dựng cả sáu service trên `ouro-run`
- [ ] Trạng thái của các service nằm trong cluster `ouro-store` 🐍
- [ ] Chạy lại đúng bộ test và benchmark của bản BTL, so số với bản PostgreSQL + Docker

### Rủi ro riêng của lớp này

| Rủi ro | Mức | Cách chống |
|---|---|---|
| Lớp dịch vụ ăn hết giờ của nền (Phase 1–3 đang chạy cùng lúc) | **Cao** | Giờ BTL tính vào giờ học trên lớp, không lấy từ 15–20 giờ/tuần của Ouroboros |
| Service gọi thẳng Docker/PostgreSQL, sau không đổi được | Cao | Chỉ gọi qua interface; test bằng bản fake |
| Nhóm viết khác ngôn ngữ, hợp đồng lệch nhau | Trung bình | Sinh code từ `contracts/*.proto`, CI build cả hai phía |

---

## Đề xuất: AI trong hạ tầng và trải nghiệm người dùng (ghi 15/12/2026, chưa chốt)

> Phần này là **đề xuất**, chưa phải kế hoạch. Nó ghi lại những gì đã bàn về AI
> trong Ouroboros và cách người dùng chạm vào hệ thống. Chưa đổi phase, tuần hay
> checklist nào ở trên. Bắt đầu code sau **30/12/2026** (đang ôn thi). Những câu
> hỏi còn mở nằm ở cuối mục.

### Nguyên tắc: AI là ML nhỏ nằm trong hạ tầng

AI chính của Ouroboros là **ML for systems**: các model nhỏ, có số đo, nằm trong
vòng điều khiển, không phải chatbot.

| Model | Nằm ở đâu | Đầu vào | Đầu ra | Khi model lỗi hoặc không chắc |
|---|---|---|---|---|
| **LSTM dự báo tải** | Vòng Reconcile của `ouro-ctl`, phần autoscale | Chuỗi metric theo thời gian của một workload (request/s, CPU, RAM) | Tải dự kiến N phút tới, kèm độ tin cậy | Luật cứng kiểu ngưỡng CPU |
| **Autoencoder phát hiện node bất thường** | Bộ theo dõi node của `ouro-ctl` | Vector metric của từng node theo cửa sổ thời gian | Điểm bất thường (sai số tái tạo) | Kiểm tra sức khỏe bằng luật (heartbeat, ngưỡng) |

**Luật vàng của AI:** `ouro-ctl` không bao giờ phụ thuộc vào model. Mỗi quyết định
đi qua một lớp bảo vệ:

```
quyết định = model.Predict(...)
nếu lỗi, quá thời gian, độ tin cậy thấp hoặc kết quả ngoài khoảng hợp lệ
    → dùng luật cứng
kẹp kết quả: min/max replica, mỗi lần chỉ tăng hoặc giảm tối đa k replica
ghi lại: nguồn (model hay luật), đầu vào, đầu ra, độ tin cậy, lý do
```

Bản ghi ở dòng cuối là dữ liệu cho trang "AI đã quyết định gì và vì sao" ở dưới,
và cũng là dữ liệu để so model với baseline.

### Train bằng Python, chạy trong Go

- Train bằng Python (PyTorch), xuất model ra file.
- Chạy trong Go theo một trong hai cách:
  - **ONNX trong tiến trình** (`onnxruntime` qua cgo): không thêm service, độ trễ thấp, nhưng build Go phức tạp hơn.
  - **Dịch vụ gRPC riêng** viết bằng Python: dễ thử model mới, nhưng thêm một lần gọi mạng vào vòng điều khiển.
- Cả hai đứng sau cùng một interface `Predictor` trong Go, nên đổi cách chạy không đụng code `ouro-ctl`. Có lớp ngã về luật cứng nên service model chết cũng không làm hỏng autoscale.

### Đo cho công bằng

Không có người dùng thật, nên cần:

- **Load generator** tạo tải giống thật: chu kỳ ngày đêm, đột biến, tăng dần, kèm nhiễu. Ghi tải thành trace để **phát lại y hệt** cho mọi lần chạy.
- **Baseline luật cứng** (ví dụ scale khi CPU > 70%) chạy trên đúng trace đó.
- Bảng so sánh cho mỗi trace: số phút vi phạm SLO (p99 vượt ngưỡng), tổng replica-giờ (tốn tài nguyên), số lần scale, số lần model bị thay bằng luật.
- Với autoencoder: tiêm lỗi có chủ đích (làm chậm đĩa, ăn CPU, rớt gói mạng) rồi đo tỷ lệ bắt đúng, báo nhầm và thời gian phát hiện so với kiểm tra bằng luật.

Model chỉ được bật mặc định khi thắng baseline trên trace mà nó chưa thấy lúc train.

### Về sau: Ouroboros tự train lại model

```
ouro-metrics ──► job train trên Compute ──► file model lưu trong ouro-store ──► ouro-ctl nạp bản mới
      ▲                                                                              │
      └──────────────────────── metric của các quyết định mới ◄──────────────────────┘
```

Model mới chỉ được nạp khi chạy lại trace kiểm tra mà không kém bản đang chạy; giữ
bản cũ để quay lại. Đây là một vòng 🐍 nữa: cụm tự train model điều khiển chính nó.
Phần này gần với Phase 8 (job train, lưu checkpoint), nên hợp làm sau cùng.

### Agent LLM: lớp mỏng, làm sau cùng

- Ouroboros: **tóm tắt sự cố** từ sự kiện, log và bản ghi quyết định ("node-3 bị đánh dấu bất thường lúc 14:02 vì độ trễ đĩa; autoscale đã ngã về luật cứng 3 lần").
- Agent chỉ **đọc** qua Gateway API bằng khóa chỉ đọc. **Không để LLM quyết định autoscale hay xếp lịch.**

### Thân thiện người dùng

Mọi lối vào đi qua **một Gateway API chung** (chính là Gateway của `ouro-cloud`):

```
 Web Console ─┐
 CLI `ouro`  ─┼──► Gateway API /v1 ──► các service ──► nền
 stack.yaml  ─┘
```

- **File cấu hình YAML kiểu Terraform:** khai báo trạng thái mong muốn rồi `ouro apply -f stack.yaml`; `ouro plan -f stack.yaml` cho xem trước sẽ đổi gì.
- **Cài bằng một lệnh:** `ouro install` dựng cụm và các service.
- **Trang giải thích quyết định của AI:** mỗi lần scale hoặc đánh dấu node: model hay luật quyết định, dự báo bao nhiêu, thực tế bao nhiêu, vì sao.
- **Bảng theo dõi** tiến trình, luồng, độ trễ (p50/p95/p99) lấy từ `ouro-scope`.
- **Làm CLI trước, Console sau.** Console chỉ gọi đúng các API mà CLI đã gọi.

Ví dụ `stack.yaml` (phác thảo, chưa chốt trường):

```yaml
project: demo
services:
  web:
    image: nginx:1.27
    cpu: 500m
    memory: 256Mi
    autoscale:
      mode: predictive        # predictive | rule | off
      min: 1
      max: 10
      target_p99_ms: 200
      fallback: { cpu_percent: 70 }
```

### Thứ tự đề xuất

| # | Bước | Xong khi |
|---|---|---|
| 1 | Compute + metrics | Thuê container qua API; metric của từng container và node được lưu thành chuỗi thời gian; load generator ghi và phát lại được trace |
| 2 | Autoscale dự đoán | LSTM + ngã về luật cứng; bảng so với baseline trên trace chưa thấy |
| 3 | Phát hiện bất thường | Autoencoder; bảng bắt đúng / báo nhầm khi tiêm lỗi |
| 4 | CLI `ouro`, rồi Console | `ouro apply/plan/install`; trang giải thích quyết định; bảng theo dõi |
| 5 | Agent | Tóm tắt sự cố, chỉ đọc |
| 6 | Tự train lại | Vòng metrics → train → kiểm tra → nạp bản mới, có quay lại |

### Câu hỏi còn mở

1. **Vòng Reconcile của `ouro-ctl` chỉ có từ Phase 7 (12/2027).** Bước 1–3 làm trước đó thì autoscaler chạy ở đâu? Đề xuất: viết nó sau một interface (như `Runtime`, `Deployer` ở trên), chạy trên bản BTL dùng Docker, rồi chuyển vào `ouro-ctl` khi Phase 7 xong.
2. **Tên CLI:** tài liệu hiện dùng `ouroctl`. Gộp thành `ouro`, hay giữ `ouroctl` cho quản trị cụm và `ouro` cho người thuê?
3. **`ouro-metrics`** là thành phần mới hay một phần của `ouro-scope`?
4. **ONNX hay gRPC** để chạy model trước?
5. **Dữ liệu train:** chỉ dùng load generator thì model có thể chỉ học thuộc cái generator. Có dùng thêm trace công khai của các cụm thật không?
6. Phần AI có tính vào BTL HK2 không, hay chỉ là việc riêng?

---

## Rủi ro đã biết

| Rủi ro | Mức | Cách chống |
|---|---|---|
| Bỏ cuộc ở Phase 3 hoặc 6 | **Cao** | Mỗi phase có thứ demo được. Bỏ ngang vẫn còn tài sản. |
| Sa lầy tối ưu sớm | Cao | Luật: chạy đúng trước, đo, rồi mới tối ưu |
| Copy code từ sách | Cao | `scratch/` tách riêng, trong `.gitignore` |
| Thiếu DS&A khi phỏng vấn | **Cao** | Làn B bắt đầu tháng thứ 6, 3–5h/tuần, không đàm phán |
| Thi cử, Tết làm trượt tiến độ | Trung bình | 4 tuần đệm mỗi năm đã tính sẵn trong `PROGRESS.md` |
| Một máy không đủ cho Phase 6 (cần nhiều node) | Chắc chắn xảy ra | Chuẩn bị 3 VM Linux (Multipass/Vagrant) trước Phase 5 |

---

## Môi trường theo phase

| Phase | Cần gì |
|---|---|
| 0–4 | Ubuntu (Linux thật) · gcc · gdb · make · valgrind · perf |
| 5 | **3 VM Linux thật** (Multipass hoặc Vagrant) · Go toolchain |
| 6–7 | 3 VM có quyền root đầy đủ, tách khỏi máy đang dùng hằng ngày: namespace, bridge và iptables đổi cấu hình mạng của cả máy |
| 8 | Ít nhất 1 máy có GPU, hoặc GPU cloud theo giờ |
