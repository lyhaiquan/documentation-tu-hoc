# Ouroboros — Tài liệu tổng quan cho nhóm

> Bản 15/12/2026. Gom từ `ouroboros-README.md`, `ouroboros-SPEC.md`, `ouroboros-KIEN-TRUC.md` và các trao đổi gần đây.
> Mục nào ghi *(đề xuất)* là chưa chốt. Các câu hỏi còn mở nằm ở mục 13.

## Đọc nhanh trong 1 phút

- **Ouroboros là một đám mây thu nhỏ tự viết từ đầu:** từ chỗ ghi byte xuống đĩa, lên tới API cho người khác thuê container và lưu file.
- **Hệ thống có hai phần.** Phần **core** (kho dữ liệu, mạng, đồng thuận, container, điều phối) do chủ dự án tự viết đến 2028. Phần **dịch vụ nghiệp vụ** `ouro-cloud` (6 service: Gateway, IAM, Compute, Object, Quota, Billing) do **cả nhóm** viết, làm BTL HK2.
- **Hai phần gặp nhau qua một bộ interface.** Nhờ vậy nhóm viết service ngay bây giờ trên Docker, PostgreSQL và Kafka, không phải đợi core xong.
- **Mỗi bạn trong nhóm nhận trọn một hoặc hai service**, tự bảo vệ phần của mình. Hợp đồng giữa các service viết bằng `.proto` đặt trong thư mục `contracts/`.
- **AI nằm trong hạ tầng, không phải chatbot** *(đề xuất)*: model nhỏ dự báo tải để tự scale và phát hiện máy bất thường, luôn có luật cứng dự phòng. Phần này thuộc core, không tính vào việc của nhóm.

## 1. Ouroboros là gì

Bóc một đám mây như AWS ra thì bên dưới chỉ có năm thứ:

1. Một chỗ **cất dữ liệu** xuống đĩa mà không mất khi mất điện.
2. Một cách để **nhiều máy đồng ý với nhau** ngay cả khi có máy chết.
3. Một cách **nhốt phần mềm vào hộp** để chạy cô lập.
4. Một **bộ điều phối** tự quyết định hộp nào đặt lên máy nào.
5. Một cách **nhìn vào bên trong** để biết cả hệ thống đang làm gì.

Ouroboros viết lại đúng năm thứ đó bằng tay, không dùng Docker, Kubernetes hay etcd cho phần lõi. Sau đó đặt lên trên một lớp dịch vụ để người khác có thể đăng ký tài khoản và thuê tài nguyên, giống một nhà cung cấp đám mây thật.

| Phần tự viết | Ngoài đời tương đương |
|---|---|
| `ouro-store` | RocksDB, storage engine của PostgreSQL |
| `ouro-net` | Lớp server và giao thức mạng của mọi dịch vụ |
| `ouro-dist` | Raft trong etcd, cơ chế sao chép dữ liệu |
| `ouro-run` | Docker, containerd, runc |
| `ouro-ctl` | Kubernetes (API server, scheduler, controller) |
| `ouro-cloud` | Phần tài khoản, hạn mức, tính tiền của một nhà cung cấp đám mây |

**Vì sao tên là Ouroboros.** Ouroboros là con rắn tự cắn đuôi mình. Ở đây bộ điều phối `ouro-ctl` lưu trạng thái của chính nó vào cụm `ouro-store` mà nó đang quản lý, và các service cho thuê cũng chạy thành container do chính hệ thống đặt xuống. Hệ thống tự chạy chính nó.

## 2. Mục đích và sản phẩm đầu ra

### Mục đích

| Với ai | Mục đích |
|---|---|
| Chủ dự án | Hiểu hạ tầng tới tận đáy. Có một dự án chiều sâu cho CV hướng Cloud/Infrastructure, sau đó là AI Infrastructure |
| Cả nhóm | BTL chung cho 3 môn HK2 2026–2027: Kiến trúc và thiết kế phần mềm (INT1427), Phát triển phần mềm hướng dịch vụ (INT1448), Đảm bảo chất lượng phần mềm (INT1416) |

### Sản phẩm đầu ra

1. **Một cụm 3 máy** chạy container của người thuê. Giết một máy thì cụm tự phục hồi. Khởi động lại cả cụm thì cụm về đúng trạng thái trước đó.
2. **API cho thuê đầy đủ:** đăng ký, tạo project, thuê container có IP, lưu và đọc object, xem usage và hóa đơn.
3. **Lối vào cho người dùng:** CLI `ouro` với `apply`, `plan`, `install`; file khai báo `stack.yaml`; sau đó là Web Console.
4. **Hạ tầng có ML** *(đề xuất)*: tự scale theo dự báo tải, phát hiện máy bất thường, luôn có luật cứng dự phòng, có trang giải thích vì sao hệ thống quyết định như vậy.
5. **Bằng chứng đo được:** benchmark trước và sau mỗi tối ưu, bảng độ trễ p50/p95/p99, kết quả load test, bảng so model với luật cứng.

### Kịch bản demo cuối BTL

Đăng ký tài khoản → tạo project → thuê một container qua API → container chạy và có IP → upload một file vào bucket → xem hóa đơn. Sau đó demo chịu lỗi: giết Runtime giữa lúc đang thuê, hệ thống phải tự hoàn tác sạch, trả lại hạn mức và không để lại container mồ côi.

## 3. Kiến trúc tổng thể

![Hình 1. Kiến trúc tổng thể của Ouroboros. Xanh dương là phần nhóm làm, xanh lục là core, cam là phần AI đề xuất.](hinh-ouroboros/1-kien-truc-tong-the.png)

Đọc hình từ trên xuống:

1. **Client** (CLI `ouro`, Web Console, file `stack.yaml`) chỉ nói chuyện với **Gateway**. Agent LLM cũng đi qua Gateway, bằng khóa chỉ đọc.
2. **Gateway** là cửa vào duy nhất. Nó kiểm tra token, giới hạn tốc độ, gắn request ID rồi chuyển request tới đúng service.
3. **Sáu service nghiệp vụ.** Mỗi service có DB riêng. Cần dữ liệu của service khác thì gọi API của service đó, hoặc nghe sự kiện trên **EventBus**.
4. **Dải interface màu đen** là ranh giới. Phía trên không biết phía dưới là Docker hay đồ tự viết.
5. **Core:**
   - `ouro-ctl` nhận yêu cầu, chọn máy và ra lệnh cho node agent trên từng máy.
   - Node agent gọi `ouro-run` để tạo container thật.
   - Bên dưới là ba tầng giữ dữ liệu: `ouro-dist` (đồng thuận), `ouro-net` (mạng), `ouro-store` (đĩa).
   - Mũi tên vòng bên trái là "vòng rắn": trạng thái của `ouro-ctl` nằm trong `ouro-store`.
6. **Cột cam bên phải** *(đề xuất)*: metric từ các máy đi vào Predictor. Predictor trả dự báo cho Autoscaler. Về sau, job train tạo model mới và lưu vào `ouro-store`.

### Ba luật vàng

| Luật | Vì sao |
|---|---|
| **Mỗi tầng chỉ gọi tầng ngay dưới nó.** `ouro-ctl` chỉ biết `Put(key, value)`, không biết B-Tree tồn tại | Mỗi tầng xây và test được một mình. Nếu tầng dưới phải biết tầng trên thì không tầng nào xong được |
| **Service không đọc DB của service khác.** Cần dữ liệu thì gọi API hoặc nghe sự kiện | Mỗi service đổi schema, đổi công nghệ, deploy riêng mà không kéo service khác chết theo. Sẽ kiểm bằng cấu hình mạng, không chỉ bằng lời hứa |
| **Model AI không bao giờ là điểm chết.** Model lỗi hoặc không chắc thì dùng luật cứng | Hạ tầng phải chạy kể cả khi tắt hết model |

## 4. Hai phần: core và dịch vụ nghiệp vụ

| | Core | Dịch vụ nghiệp vụ `ouro-cloud` |
|---|---|---|
| Gồm | `ouro-store`, `ouro-net`, `ouro-dist`, `ouro-run`, `ouro-ctl`, `ouro-scope`, phần AI trong hạ tầng | Gateway, IAM, Compute API, Object API, Quota, Billing |
| Ai làm | Chủ dự án, một mình | Cả nhóm, mỗi người một hoặc hai service |
| Ngôn ngữ | C, rồi Go từ Phase 4; Python để train model | Go (Billing có thể viết bằng Java, xem mục 7) |
| Thời gian | 09/2026 → 05/2028 | HK2 2026–2027 |
| Trả lời câu hỏi | Chạy container ở đâu, lưu dữ liệu sao cho bền, máy chết thì sao | Ai được thuê gì, được bao nhiêu, tính tiền thế nào |
| Biết gì về phần kia | Không biết có tenant, hạn mức hay tiền | Không biết có B-Tree, Raft hay namespace |

**Hai chỗ dễ nhầm:**

- **Quota là nghiệp vụ, Autoscaler là core.** Quota trả lời câu hỏi "project này *được phép* dùng bao nhiêu", tức là luật kinh doanh. Autoscaler trả lời câu hỏi "workload này *cần* bao nhiêu", tức là chuyện kỹ thuật.
- **CLI và Console không thuộc phần nào.** Chúng là client, chỉ gọi Gateway, ai làm cũng được.

### Viết trước trên đồ có sẵn, đổi sang đồ tự viết sau

Core chỉ đủ sức chở lớp dịch vụ sau Phase 7 (khoảng 02/2028), trong khi BTL cần chạy ngay HK2. Vì vậy mọi chỗ service chạm xuống nền đều đi qua một **interface do nhóm định nghĩa**. Trong HK2, phía sau interface là đồ có sẵn. Khi phase tương ứng của core xong thì thay bằng đồ tự viết, code service giữ nguyên.

![Hình 2. Cùng một bộ service, hai phần bên dưới khác nhau. Mũi tên đứt cho biết khi nào đổi.](hinh-ouroboros/2-btl-va-khep-vong.png)

| Interface | Service dùng nó để làm gì | Bản BTL | Bản khép vòng |
|---|---|---|---|
| `Runtime` | Tạo, xóa container, cấp IP | Docker Engine API | `ouro-run` |
| `StateStore` | Lưu dữ liệu của từng service | PostgreSQL | `ouro-store` + `ouro-dist` |
| `EventBus` | Phát và nghe sự kiện | Kafka | Log tự viết trên `ouro-dist` |
| `Deployer` | Đặt các service lên máy | Docker Compose | `ouro apply -f` |
| `BlobBackend` | Chứa byte của object | File trên đĩa | `ouro-store` |
| `Metrics` | Metric, tracing | Prometheus, OpenTelemetry | `ouro-scope` |

Dùng PostgreSQL và Docker trước không phải đi đường tắt: nó cho **một bản chuẩn để so sánh**. Lúc đổi sang đồ tự viết, chạy lại đúng bộ test và benchmark trên cả hai bản.

**Hệ quả cho nhóm:** mỗi interface phải có ít nhất một **bản giả (fake)** chạy trong bộ nhớ. Nhờ đó test service không cần bật Docker, PostgreSQL hay Kafka.

## 5. Đi theo một request: thuê một container

Đây là luồng quan trọng nhất của lớp dịch vụ, cũng là luồng khó nhất vì nó đi qua nhiều service. Một transaction không thể trải qua nhiều DB, nên luồng này được làm theo mẫu **Saga**: chia thành từng bước, mỗi bước có một **bước bù** để hoàn tác nếu các bước sau thất bại.

![Hình 3. Saga thuê container. Phần khung đỏ là đường hoàn tác khi có lỗi.](hinh-ouroboros/3-saga-thue-container.png)

1. Client gửi `POST /v1/instances` tới Gateway.
2. Gateway kiểm tra token, gắn request ID rồi chuyển tới Compute API.
3. Compute API ghi instance ở trạng thái `PENDING`, **và trong cùng một transaction** ghi một dòng vào bảng outbox. Client nhận ngay `202 Accepted` kèm `instance_id`, không phải chờ.
4. Compute API gọi `Quota.Reserve(cpu, ram)` để giữ chỗ. Nếu vượt hạn mức thì dừng ở đây và báo lỗi.
5. Compute API gọi `Runtime` để tạo container và cấp IP.
6. Instance chuyển sang `RUNNING`.
7. Sự kiện `InstanceStarted` lên EventBus. Billing nghe sự kiện này và bắt đầu đếm giờ.

**Nếu bước 4 hoặc 5 lỗi hay quá thời gian:** chạy các bước bù theo thứ tự ngược lại (xóa container, thu hồi IP, `Release` hạn mức), chuyển instance sang `FAILED`, rồi phát `InstanceFailed`.

**Ba khái niệm phải nắm:**

- **Transactional Outbox.** Ghi dữ liệu và ghi "sự kiện cần gửi" trong cùng một transaction, sau đó một tiến trình khác đọc outbox và đẩy lên Kafka. Cách này tránh trường hợp DB đã ghi mà sự kiện bị mất, hoặc ngược lại.
- **Idempotent.** Một sự kiện có thể tới hai lần. Mọi consumer phải xử lý theo `instance_id`, để nhận hai lần cũng cho kết quả như nhận một lần. Ví dụ: Billing không được tính tiền hai lần.
- **Máy trạng thái.** Instance chỉ đi theo các trạng thái `PENDING → RUNNING → STOPPED`, hoặc rẽ sang `FAILED`. Chuyển trạng thái sai (ví dụ từ `FAILED` về `RUNNING`) phải bị từ chối. Môn Đảm bảo chất lượng sẽ test đúng chỗ này.

## 6. Core chi tiết

Phần này để nhóm hiểu bên dưới các interface có gì. Nhóm không phải viết phần này.

### `ouro-store` — storage engine (Phase 1–2, C)

**Làm gì:** ghi dữ liệu dạng key-value xuống đĩa, không mất dữ liệu đã xác nhận kể cả khi bị cúp điện giữa chừng.

**Giao diện cố ý rất nhỏ:**

```
store_open(path)   store_put(key, val)   store_get(key)
store_del(key)     store_scan(from, to)   store_close()
```

**Bên trong:**
- **Page layout:** chia file thành các trang có header và checksum.
- **B-Tree và LSM:** giữ cả hai để benchmark đối đầu.
- **Buffer pool:** giữ trang nóng trong RAM.
- **WAL:** ghi nhật ký trước khi sửa dữ liệu thật.
- **Recovery:** đọc lại WAL sau khi sập.

**Xong khi:** 1000 lần `kill -9` ngẫu nhiên giữa lúc ghi mà không mất dữ liệu đã xác nhận; có biểu đồ so B-Tree với LSM trên 3 loại tải.

**Kiến thức:** cấu trúc dữ liệu trên đĩa, `fsync` và page cache, đa luồng và khóa. Sách: Database Internals (phần I), PostgreSQL 14 Internals, CSAPP, OSTEP.

### `ouro-net` — mạng (Phase 3 bằng C, Phase 4 viết lại bằng Go)

**Làm gì:** cho máy khác nói chuyện với store qua một giao thức nhị phân tự thiết kế, chịu được 10.000 kết nối cùng lúc.

**Bên trong:** đi qua 4 kiến trúc server (một client một lúc → fork → thread pool → epoll + event loop), đo cả bốn. Giữ cả bản C và bản Go để so số dòng code, throughput, độ trễ, bộ nhớ.

**Kiến thức:** socket, TCP, epoll, đọc ghi không trọn gói, backpressure, tắt server êm (graceful shutdown). Sách: UNIX Network Programming, TCP/IP Illustrated, Network Programming with Go.

### `ouro-dist` — phân tán (Phase 5, Go)

**Làm gì:** giữ ba bản sao của store luôn đồng ý cùng một sự thật, kể cả khi một máy chết hay mạng bị chia đôi.

**Bên trong:**
- **Raft:** bầu leader, sao chép log, snapshot, thêm bớt máy.
- **Gossip:** phát hiện máy nào còn sống.
- **Lớp bọc store:** đặt `ouro-store` sau Raft log.

**Xong khi:** giết leader thì bầu lại trong dưới 1 giây, không mất commit nào đã xác nhận.

**Kiến thức:** đồng thuận, mô hình nhất quán, chịu lỗi. Sách: DDIA, Database Internals (phần II), Distributed Systems (Tanenbaum), Distributed Services with Go.

### `ouro-run` — container runtime (Phase 6, Go + C)

**Làm gì:** nhốt một tiến trình vào hộp. Trong hộp không thấy tiến trình của máy chủ, không dùng quá phần RAM và CPU được cấp, có mạng riêng.

**Bên trong:**
- **Namespaces:** cô lập những gì tiến trình nhìn thấy.
- **Cgroups v2:** giới hạn RAM, CPU, số tiến trình.
- **Hệ tệp:** overlayfs và `pivot_root`.
- **Mạng:** cặp veth, bridge, NAT.
- **Bảo mật:** seccomp, bỏ bớt quyền.
- **Image:** theo chuẩn OCI.

**Xong khi:** `ouro-run run alpine /bin/sh` cho ra một shell cô lập, và kể lại được từng syscall đã gọi theo đúng thứ tự, kèm lý do.

**Kiến thức:** lập trình hệ thống Linux. Sách: The Linux Programming Interface, Container Security (Liz Rice), Linux Kernel Development.

### `ouro-ctl` — bộ điều phối (Phase 7, Go)

**Làm gì:** người dùng khai báo *trạng thái mong muốn* (ví dụ "3 bản của dịch vụ X"), còn hệ thống tự làm cho thực tế khớp với mong muốn đó.

**Bên trong:**
- **API server:** nhận YAML, kiểm tra hợp lệ, lưu trạng thái mong muốn.
- **Scheduler:** lọc rồi chấm điểm các máy để chọn chỗ đặt.
- **Controller:** chạy vòng Reconcile.
- **Node agent:** chạy trên từng máy, gọi `ouro-run`.

**Vòng Reconcile:** lặp mãi mãi bốn bước: đọc mong muốn → hỏi thực tế → so sánh → hành động để thu hẹp khác biệt. Vòng này phải idempotent, vì nó sẽ chạy lại liên tục. Toàn bộ Kubernetes là ý tưởng này lặp lại ở nhiều chỗ.

**Xong khi:**
- Giết một container bằng tay thì nó được tạo lại trong 10 giây.
- Cập nhật phiên bản mà không gián đoạn dịch vụ.
- Trạng thái của `ouro-ctl` nằm trong chính cụm `ouro-store`.

**Kiến thức:** mô hình khai báo, controller, lập lịch. Sách: Kubernetes Up & Running, Cloud Native Go.

### `ouro-scope` — đo đạc (xuyên suốt)

**Làm gì:** đo trước khi tối ưu. Gồm bench harness tái lập được, `perf`, `pprof`, metric kiểu Prometheus, tracing.

**Luật:** mỗi lần tối ưu phải có số trước và số sau.

Sách: Systems Performance (Gregg), Observability Engineering.

## 7. Sáu service nghiệp vụ chi tiết

Phần này dành cho người nhận service. Mỗi service ghi: nhiệm vụ, API, sự kiện, dữ liệu sở hữu, kiến thức cần, chỗ khó nhất.

### Gateway

| | |
|---|---|
| Nhiệm vụ | Cửa vào duy nhất của hệ thống |
| Làm gì | Xác thực token (hỏi IAM hoặc tự kiểm chữ ký JWT), giới hạn tốc độ theo project bằng token bucket, định tuyến `/v1/*` tới service đúng, gắn request ID, bắt đầu trace |
| Dữ liệu sở hữu | Không có |
| Kiến thức cần | Reverse proxy, HTTP, middleware dạng Chain of Responsibility, token bucket, OpenTelemetry, circuit breaker khi service phía sau chết |
| Chỗ khó | Rate limit đúng khi chạy nhiều bản Gateway cùng lúc; không để một service chậm kéo chậm cả Gateway |
| Ngôn ngữ | Go |

### IAM / tenant

| | |
|---|---|
| Nhiệm vụ | Quản lý ai là ai, thuộc project nào, được làm gì |
| API | `POST /v1/signup`, `/v1/login`, `/v1/projects`, `/v1/keys` |
| Sự kiện phát ra | `ProjectCreated`, `KeyRevoked` |
| Dữ liệu sở hữu | Tài khoản, project, khóa API, vai trò |
| Kiến thức cần | Băm mật khẩu (bcrypt hoặc argon2), JWT, phân quyền theo vai trò (admin, member), multi-tenant, thu hồi khóa |
| Chỗ khó | Thu hồi khóa có hiệu lực ngay trong khi Gateway đang cache token; test quyền bằng bảng quyết định |
| Ngôn ngữ | Go. Java cũng hợp (Spring Security) |

### Compute API

| | |
|---|---|
| Nhiệm vụ | Cho thuê container, quản lý vòng đời instance |
| API | `POST /v1/instances`, `GET /v1/instances/{id}`, `DELETE /v1/instances/{id}` |
| Sự kiện phát ra | `InstanceRequested`, `InstanceStarted`, `InstanceFailed`, `InstanceStopped` |
| Dữ liệu sở hữu | Instance, bảng outbox |
| Kiến thức cần | Saga và bước bù, Transactional Outbox, máy trạng thái (mẫu State), adapter `Runtime`, timeout và retry, idempotency key |
| Chỗ khó | Hoàn tác sạch khi Runtime chết giữa chừng; không để container mồ côi |
| Ngôn ngữ | Go. Đây là service lõi của Saga, gắn chặt với interface `Runtime` |

### Object API

| | |
|---|---|
| Nhiệm vụ | Lưu bucket và object, kiểu S3 thu nhỏ |
| API | `PUT`, `GET`, `DELETE /v1/buckets/{b}/objects/{k}` |
| Sự kiện phát ra | `ObjectStored`, `ObjectDeleted` |
| Dữ liệu sở hữu | Metadata của object (tên, kích thước, checksum, vị trí). Byte thật nằm sau `BlobBackend` |
| Kiến thức cần | HTTP streaming (không đọc cả file vào RAM), upload nhiều phần, checksum, tách metadata khỏi dữ liệu |
| Chỗ khó | Upload bị đứt giữa chừng; metadata đã ghi mà byte chưa ghi xong; báo dung lượng cho Billing và Quota |
| Ngôn ngữ | Go |

### Quota

| | |
|---|---|
| Nhiệm vụ | Giữ hạn mức của từng project: CPU, RAM, số container, GB lưu trữ |
| API | gRPC `Reserve`, `Release`, `Get` |
| Sự kiện phát ra | `QuotaExceeded` |
| Dữ liệu sở hữu | Hạn mức, lượng đang giữ |
| Kiến thức cần | gRPC đồng bộ, transaction và khóa để hai request đồng thời không cùng vượt hạn mức, idempotency (gọi `Release` hai lần không trả chỗ hai lần) |
| Chỗ khó | Tranh chấp đồng thời; test giá trị biên (đúng bằng hạn mức, vượt 1 đơn vị) |
| Ngôn ngữ | Go. Nằm trên đường nóng của Saga |

### Billing

| | |
|---|---|
| Nhiệm vụ | Đo usage, định giá, xuất hóa đơn tháng |
| API | `GET /v1/usage`, `GET /v1/invoices` |
| Sự kiện nghe | `InstanceStarted`, `InstanceStopped`, `ObjectStored`, `ObjectDeleted` |
| Sự kiện phát ra | `InvoiceIssued` |
| Dữ liệu sở hữu | Usage, hóa đơn |
| Kiến thức cần | Kafka consumer idempotent, transaction, xử lý theo lô cuối tháng, làm tròn tiền (không dùng số thực), sự kiện tới trễ hoặc sai thứ tự |
| Chỗ khó | Nhận một sự kiện hai lần mà không tính tiền hai lần; tính đúng khi `InstanceStopped` tới trước `InstanceStarted` |
| Ngôn ngữ | Go, hoặc **Java** *(đề xuất)* |

### Đề xuất cho bạn chuyên Java

Bạn chuyên Java nên nhận **Billing**, viết bằng Spring Boot:

- Bài toán của Billing (Kafka, transaction, xử lý theo lô) là thế mạnh của hệ sinh thái Java.
- Billing không nằm trên đường thuê container. Nó chậm hay lỗi thì vẫn thuê được, chỉ có hóa đơn ra muộn.
- Billing không chạm xuống core, chỉ nghe sự kiện và có DB riêng.

Phương án thứ hai là IAM (Spring Security), nhưng mọi request đều đi qua IAM nên rủi ro cao hơn. Viết hai ngôn ngữ còn là điểm cộng cho môn Hướng dịch vụ: nó chứng minh hợp đồng giữa các service độc lập với cách cài đặt.

**Cái giá:** CI phải build cả Go và Java, và phải sinh code từ `.proto` cho cả hai phía. Khi khép vòng, Billing có thể giữ PostgreSQL chạy trong container trên Ouroboros thay vì phải viết client Java cho `ouro-store`.

### Kiến thức chung cho cả nhóm

| Chủ đề | Dùng ở đâu | Sách trong `sach/` |
|---|---|---|
| HTTP, REST, versioning `/v1` | Mọi API công khai | HTTP The Definitive Guide |
| gRPC và `.proto` trong `contracts/` | Gọi nội bộ giữa service | Distributed Services with Go |
| Database per service, Saga, Outbox, API Gateway, circuit breaker | Toàn bộ lớp dịch vụ | Microservices Patterns |
| Kafka, sự kiện, consumer idempotent | EventBus, Billing | Kafka The Definitive Guide, Building Event-Driven Microservices, Enterprise Integration Patterns |
| Tracing, log có cấu trúc, metric | Mọi service | Observability Engineering |
| CI/CD, test tự động | Repo chung | Continuous Delivery |
| Xác thực, mật mã cơ bản | Gateway, IAM | Network Security |
| Go | Mọi service viết bằng Go | Learning Go 2e |

## 8. AI trong hạ tầng *(đề xuất, thuộc core)*

AI chính của Ouroboros là **ML for systems**: model nhỏ nằm trong vòng điều khiển, có số đo rõ ràng, không phải chatbot.

| Model | Nằm ở đâu | Đầu vào | Đầu ra | Khi model lỗi |
|---|---|---|---|---|
| LSTM dự báo tải | Autoscaler trong vòng Reconcile | Chuỗi metric của workload (request/s, CPU, RAM) | Tải dự kiến vài phút tới, kèm độ tin cậy | Luật cứng, ví dụ CPU > 70% thì thêm bản |
| Autoencoder phát hiện máy bất thường | Bộ theo dõi node | Vector metric của từng máy theo cửa sổ thời gian | Điểm bất thường | Heartbeat và ngưỡng cố định |

![Hình 4. Bên trái là vòng Reconcile. Bên phải là cách autoscaler quyết định số replica mong muốn rồi đưa vào vòng đó.](hinh-ouroboros/4-reconcile-autoscale.png)

**Model chỉ được quyền đề xuất.** Một lớp kiểm tra quyết định có dùng đề xuất hay không: nếu model lỗi, trả lời quá hạn, độ tin cậy thấp hoặc kết quả ngoài khoảng hợp lệ thì dùng luật cứng. Kết quả cuối luôn bị kẹp trong khoảng min/max replica, và mỗi lần chỉ được tăng hoặc giảm tối đa k bản.

**Cách làm:**
- Train bằng Python (PyTorch). Chạy trong Go qua ONNX, hoặc qua một dịch vụ gRPC riêng viết bằng Python. Cả hai cách đứng sau cùng một interface `Predictor`.
- **Đo công bằng:** dùng load generator tạo tải giống thật, ghi thành trace rồi phát lại y hệt cho cả model lẫn luật cứng. So số phút vi phạm SLO, tổng replica-giờ và số lần scale. Model chỉ được bật mặc định khi thắng luật cứng trên trace mà nó chưa thấy lúc train.
- **Về sau, Ouroboros tự train lại model:** metric → job train chạy trên Compute → kiểm tra trên trace → lưu model vào `ouro-store` → `ouro-ctl` nạp bản mới, giữ bản cũ để quay lại.
- **Agent LLM là lớp mỏng, làm sau cùng:** chỉ tóm tắt sự cố từ log và nhật ký quyết định, bằng khóa chỉ đọc. **Không để LLM quyết định autoscale hay xếp lịch.**

**Liên quan tới nhóm:** phần này là việc riêng của chủ dự án, không tính vào BTL. Nhóm chỉ cần biết hai điều: Compute API sẽ có một interface `Autoscaler` để autoscaler cắm vào, và mọi service nên phát metric chuẩn để autoscaler có dữ liệu.

## 9. Người dùng chạm vào hệ thống thế nào

Mọi lối vào đi qua **một Gateway API chung**: CLI, Console và file YAML gọi đúng cùng một bộ API.

**CLI `ouro`** (làm trước Console):

```
ouro install                 dựng cụm và các service bằng một lệnh
ouro plan  -f stack.yaml     xem trước sẽ thay đổi gì
ouro apply -f stack.yaml     áp dụng trạng thái mong muốn
```

**File `stack.yaml`** (phác thảo, chưa chốt trường):

```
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

**Web Console** (làm sau): chỉ gọi đúng các API mà CLI đã gọi. Có thêm hai trang: trang giải thích quyết định của AI, và bảng theo dõi tiến trình, luồng, độ trễ.

## 10. Lộ trình

![Hình 5. Lộ trình. Đường đỏ là hôm nay. Ngày HK2 trên hình lấy gần đúng.](hinh-ouroboros/5-lo-trinh.png)

| Giai đoạn | Core (chủ dự án) | Nhóm |
|---|---|---|
| 09/2026 → 02/2027 | Phase 0–2: C, storage engine, đa luồng | Chuẩn bị: chốt hợp đồng `contracts/`, sơ đồ C4, ADR |
| HK2 2026–2027 | Phase 3: mạng | **BTL:** 6 service trên Docker + PostgreSQL + Kafka |
| Sau 30/12/2026 *(đề xuất)* | Phần AI: metric + load generator → autoscale dự đoán → phát hiện bất thường → CLI/Console → agent → tự train lại | Không tham gia |
| 05/2027 → 02/2028 | Phase 4–7: Go, Raft, container runtime, orchestrator | Có thể tiếp tục làm, không bắt buộc |
| 2028 | Khép vòng: 6 service chạy trên core tự viết. Phase 8: AI Infrastructure | Chạy lại bộ test và benchmark của bản BTL để so |

## 11. Cách làm việc trong nhóm

- **Hợp đồng trước, code sau.** Mọi API và sự kiện được viết ra `contracts/*.proto` (cùng OpenAPI cho API công khai) và được review trước khi ai đó code. Code client và server sinh tự động từ đó.
- **Mỗi người sở hữu trọn service của mình:** code, DB, test, tài liệu, và tự bảo vệ phần cá nhân.
- **Không ai đọc DB của service người khác.** Cần dữ liệu thì xin thêm API hoặc sự kiện.
- **Test bằng bản fake của interface.** Unit test không cần Docker hay PostgreSQL.
- **CI build và test cả repo** mỗi lần push, kể cả phía Java nếu có.
- **Giờ làm BTL tính vào giờ học trên lớp**, không lấy từ thời gian làm core.

### Mỗi môn chấm phần nào

| Môn | Thể hiện ở đâu |
|---|---|
| Kiến trúc và thiết kế phần mềm (INT1427) | Sơ đồ C4, ADR. Mẫu thiết kế: State (vòng đời instance), Strategy (chọn máy), Adapter (các interface), Chain of Responsibility (middleware Gateway) |
| Hướng dịch vụ (INT1448) | Database per service, API Gateway, Saga, Transactional Outbox, consumer idempotent, circuit breaker, hợp đồng OpenAPI/protobuf, versioning `/v1` |
| Đảm bảo chất lượng (INT1416) | Kiểm thử chuyển trạng thái (vòng đời instance), bảng quyết định (quyền IAM), giá trị biên (quota), load test k6, tiêm lỗi vào Saga |

### Xong BTL khi

- Chạy trọn kịch bản demo ở mục 2 trên máy thật.
- Giết Runtime giữa bước 5 của Saga thì hoàn tác sạch: hạn mức được trả lại, không còn container mồ côi.
- Không service nào mở được kết nối tới DB của service khác, kiểm bằng cấu hình mạng.
- Load test k6 với tốc độ đến cố định cho ra bảng p50/p95/p99, cho thuê container và cho `PUT` object.
- Mỗi interface có ít nhất một bản fake.

## 12. Thuật ngữ

| Thuật ngữ | Nghĩa ngắn |
|---|---|
| Tenant / project | Một khách thuê; tài nguyên và hóa đơn tính theo project |
| Saga | Chuỗi bước qua nhiều service, mỗi bước có bước bù để hoàn tác |
| Transactional Outbox | Ghi dữ liệu và sự kiện cần gửi trong cùng một transaction, gửi sự kiện sau |
| Idempotent | Làm một lần hay nhiều lần đều cho cùng kết quả |
| Circuit breaker | Ngừng gọi tạm thời một service đang lỗi để không kéo cả hệ thống chậm theo |
| Token bucket | Thuật toán giới hạn tốc độ: mỗi request tiêu một token, token được nạp lại đều đặn |
| Reconcile | Vòng lặp so trạng thái mong muốn với thực tế rồi sửa cho khớp |
| WAL | Write-ahead log: ghi nhật ký trước khi sửa dữ liệu thật để khôi phục được sau khi sập |
| B-Tree / LSM | Hai cách tổ chức dữ liệu trên đĩa: B-Tree đọc nhanh, LSM ghi nhanh |
| Raft | Thuật toán để nhiều máy đồng ý cùng một chuỗi thao tác dù có máy chết |
| Namespace / cgroup | Cơ chế Linux để cô lập (thấy gì) và giới hạn (dùng bao nhiêu) cho container |
| p50 / p95 / p99 | 50%, 95%, 99% request nhanh hơn con số này |
| C4 / ADR | Bộ sơ đồ kiến trúc 4 mức / ghi chép một quyết định kiến trúc kèm lý do |
| Fake | Bản cài đặt giả của interface, chạy trong bộ nhớ, dùng để test |

## 13. Còn đang mở

1. **Lịch:** "bắt đầu code phần AI sau 30/12" khớp với `PROGRESS.md` thế nào, khi Phase 2 bắt đầu 28/12?
2. **Tên CLI:** `ouro` hay `ouroctl` như các tài liệu cũ?
3. `ouro-metrics` có phải là một phần của `ouro-scope` không?
4. **Chạy model:** ONNX hay gRPC trước?
5. **Billing viết bằng Java** cho bạn chuyên Java: nhóm đồng ý không?
6. **Phần AI không tính vào BTL** (đề xuất). Cùng lắm chỉ lấy bảng so model với luật cứng làm minh chứng cho môn Đảm bảo chất lượng.

**Ngoài phạm vi:** DataGrip mini không thuộc Ouroboros. Nó là một ứng dụng khách thuê, có thể triển khai lên Ouroboros qua Gateway như mọi khách hàng khác, và vẫn chạy được độc lập.
