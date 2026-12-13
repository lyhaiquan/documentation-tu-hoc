# Ouroboros — khung code Go

Nhánh `khung-go-ouroboros`. Đây là **khung**: cấu trúc thư mục, kiểu dữ liệu,
interface và phần nối dây đã viết và biên dịch được. **Các hàm lõi để trống** — mỗi
hàm chỉ có chữ ký, trả `todo.ErrNotImplemented`, và một khối chú thích nói rõ cần
làm gì để Quân tự viết.

Tài liệu thiết kế vẫn ở nhánh `main`, không sửa gì: `ouroboros-SPEC.md`,
`ouroboros-KIEN-TRUC.md`, `ouroboros-SACH.md`, `ouroboros-PROGRESS.md`.

## Cấu trúc

```
ouroboros/
├── go.mod            module github.com/lyhaiquan/documentation-tu-hoc/ouroboros
├── Makefile          build, vet, test, race, bench, todo, cover
├── internal/todo/    ErrNotImplemented (hàm còn trống trả lỗi này)
├── internal/todotest/ Requires: test của hàm còn trống báo CHƯA LÀM (SKIP), OURO_STRICT=1 thì FAIL
├── internal/linz/    bộ kiểm linearizable kiểu Porcupine (thuật toán WGL), viết sẵn
├── internal/perf/    đo p99 và thông lượng, so với ngưỡng (chỉ chạy khi OURO_PERF=1)
├── store/            ouro-store: WAL, trang slotted, buffer pool CLOCK, B-Tree, LSM, recovery
├── netgo/            ouro-net bản Go: giao thức nhị phân, server, client
├── dist/             ouro-dist: raft/ (bầu chọn, nhân bản log, snapshot, InstallSnapshot,
│                     Storage RAM và đĩa), raft/memnet/ (mạng giả chèn lỗi), gossip/ (SWIM),
│                     raft/rafttest/ (cụm thử nghiệm, kiểm Election Safety, viết sẵn)
├── run/              ouro-run: namespaces, cgroup v2, overlayfs + pivot_root, seccomp, veth
├── ctl/              ouro-ctl: API server, scheduler, controller (reconcile), node agent
│   └── registry/     sổ đăng ký service: lease có hạn, Watch, Keeper tự đăng ký
├── scope/            ouro-scope: bench/ (vòng mở, histogram), procstat/ (/proc), metrics/
├── cloud/            ouro-cloud, lớp dịch vụ
│   ├── contracts/    interface và sự kiện chung (Runtime, BlobBackend, EventBus, Quota…)
│   ├── httpx/        đọc/ghi JSON, ánh xạ lỗi → mã HTTP
│   ├── fakes/        Runtime, Blobs, Bus giả trong bộ nhớ để test (viết đầy đủ)
│   ├── resilience/   circuit breaker, retry
│   ├── outbox/       Transactional Outbox relay, consumer idempotent
│   ├── gateway/      request ID, xác thực, rate limit token bucket, định tuyến,
│   │                 cân bằng tải (round-robin, least-conn), health check,
│   │                 Watcher lấy backend từ sổ đăng ký (discovery.go)
│   ├── iam/          tài khoản, project, token HMAC, khóa API, phân quyền
│   ├── compute/      máy trạng thái instance, tạo instance, Saga có bù trừ
│   ├── object/       lưu tệp theo bucket/khóa, URL ký sẵn
│   ├── quota/        Reserve/Release idempotent, chặn write skew
│   ├── billing/      tính tiền theo sự kiện (VND int64), hóa đơn
│   └── adapters/     docker (Engine API qua unix socket), localblob, postgres và kafka (chưa có code)
├── cmd/              ouro-store, ouro-run, ouro-scope, ouroctl, ouro-cloud
├── docs/             doc-sach.html (tra hàm → sách, chương, mục), sơ đồ Mermaid, thiết kế CSDL
├── tools/docsach/    công cụ sinh doc-sach.html (không phải phần Quân tự viết)
└── tools/grade/      chạy test và in bảng tiến độ Đạt / Chưa làm / Sai

.github/workflows/ouroboros.yml   (ở gốc repo) CI chạy mỗi lần đẩy
```

Mỗi package có `doc.go` (hoặc chú thích đầu tệp) với sơ đồ luồng và
**CÂU HỎI CẤP MODULE**.

## Tra cứu sách và sơ đồ

Mở `docs/doc-sach.html` bằng trình duyệt (bấm đúp là được, không cần server).
Trang có ô tìm kiếm, ba cách xem (theo phần, theo sách, sơ đồ và CSDL) và
link tới đúng dòng của từng hàm trên GitHub. Trang được sinh từ chính các dòng
`Đọc:` trong code, nên sửa trích dẫn ở tệp `.go` rồi chạy `make docs`, đừng
sửa tay tệp HTML.

Sơ đồ và thiết kế CSDL nằm trong `docs/` (GitHub vẽ được Mermaid):

- `docs/so-do-trang-thai.md`: vai trò Raft, vòng đời instance, Saga có bù trừ,
  circuit breaker, trạng thái gossip, một dòng outbox.
- `docs/so-do-luong.md`: tạo instance, tải object, outbox → Kafka → Billing, ghi
  khóa qua WAL, Raft bầu leader và nhân bản log, khôi phục sau crash.
- `docs/csdl.md`: bảng, khóa, chỉ mục, ràng buộc và ERD cho IAM, Compute, Quota,
  Billing, Object và outbox.

Mỗi sơ đồ có 1 đến 2 câu hỏi tự kiểm tra. Chỗ nào ghi "(đề xuất mới)" là thứ
khung chưa có, Quân quyết giữ hay bỏ.

## Build, test, đo

Cần Go 1.22 trở lên. Chỉ dùng thư viện chuẩn, không cần tải gì.

```sh
cd ouroboros
make build        # go build ./... và 5 chương trình vào bin/
make vet
make test         # test của hàm chưa viết sẽ SKIP, không FAIL
make race         # bật race detector — chạy trước khi coi phần đa luồng là xong
make bench PKG=./store/...
make todo         # đếm hàm còn trống, theo từng tệp
make docs         # sinh lại docs/doc-sach.html sau khi sửa dòng Đọc: hay docs/*.md
make cover
```

Các lệnh chạy bộ test và chấm điểm ở mục **Kiểm thử và chấm điểm** bên dưới.

Chạy thử lớp dịch vụ (trả 501 cho tới khi các hàm được viết):

```sh
./bin/ouro-cloud -addr :8080
curl -i -XPOST localhost:8080/v1/signup -d '{"Email":"a@b.c","Password":"x"}'
```

## Một hàm để trống trông thế nào

```go
// TODO(Quân): Tên hàm
//
// Làm gì:        việc hàm phải làm, từng bước
// Nhận / Trả:    tham số lấy từ đâu, trả gì, lỗi nào
// Luồng:         dữ liệu đi từ đâu tới đâu
// Lỗi phải bắt:  các bug dễ gặp
// Hiệu năng:     đo bằng gì, con số mục tiêu
// Đọc:           sách và chương trong kho sách
//
// Câu hỏi (dễ → khó):
//  1. [luồng] …
//     Đáp:
//  2. [bug] …
//     Đáp:
//  3. [phương pháp] …
//     Đáp:
func Ten(...) (..., error) {
	return ..., todo.ErrNotImplemented // TODO(Quân)
}
```

Khi viết xong một hàm: xóa dòng `return … todo.ErrNotImplemented // TODO(Quân)`,
giữ lại phần chú thích (sửa cho đúng với cách mình làm), chạy `make test race`.
Test đang SKIP sẽ tự chạy thật.

## Cách trả lời câu hỏi

1. Viết câu trả lời ngay dưới dòng `Đáp:` của câu hỏi, trong chú thích. Viết bao
   nhiêu dòng cũng được, mỗi dòng bắt đầu bằng `//`.
2. Commit và push lên nhánh này.
3. Nhắn Claude, ví dụ: "đọc câu trả lời trong store/wal.go". Claude đọc trên nhánh,
   nhận xét đúng/sai/thiếu và gợi ý đọc thêm, rồi trả lời trong chat.

Chưa chắc thì cứ viết điều mình nghĩ; một câu trả lời sai mà có lập luận vẫn đáng
xem hơn một chỗ trống.

## Kiểm thử và chấm điểm

Bộ test làm thước đo, giống bài lab MIT 6.5840: phần kiểm tra trong test đã viết
thật, còn hàm lõi vẫn để Quân viết. Mỗi test khai báo nó đo hàm nào bằng
`todotest.Requires(t, "store:WAL.Append", …)`. Khi một hàm trong danh sách còn
dòng `// TODO(Quân)`, test báo **CHƯA LÀM** và SKIP, nên build và `make test`
vẫn xanh. Viết xong hàm, xóa dòng TODO, test tự chạy thật: đỏ cho tới khi đúng.

```
hàm còn TODO ──▶ test SKIP "CHƯA LÀM: cần store:WAL.Append"   (CI xanh)
hàm đã viết  ──▶ test chạy thật ──▶ đúng: Đạt  /  sai: FAIL     (CI đỏ, đúng ý)
OURO_STRICT=1 ──▶ hàm còn TODO cũng FAIL: xem còn bao nhiêu việc
```

| Lệnh | Làm gì |
|---|---|
| `make test` | mọi test; hàm còn trống thì SKIP |
| `make test-strict` | như trên nhưng hàm còn trống là FAIL |
| `make grade` | chạy mọi test, in bảng tiến độ theo phần |
| `make todo-list` | liệt kê hàm còn trống, đánh dấu hàm đã có test đo |
| `make test-store` (và `-netgo`, `-dist`, `-run`, `-ctl`, `-scope`, `-cloud`) | test riêng một phần |
| `make test-raft` | Raft: bầu chọn, đồng thuận, bền vững, Figure 8 |
| `make chaos-raft SEEDS=50` | hỗn loạn trên memnet: giết leader, chia mạng, rớt và trễ gói, mỗi seed một kịch bản; cuối cùng kiểm linearizable |
| `make linz` | tự kiểm bộ kiểm linearizable |
| `make crash-store ITERS=1000` | `kill -9` tiến trình đang ghi WAL, mở lại, kiểm không mất dữ liệu đã ack (mặc định 100 lần; SPEC đòi 1000) |
| `make perf PKG=./store/...` | ngưỡng p99 và thông lượng |
| `make race` | bật race detector |

Biến môi trường:

| Biến | Ý nghĩa |
|---|---|
| `OURO_STRICT=1` | hàm còn trống là FAIL thay vì SKIP |
| `OURO_SEEDS`, `OURO_SEED_BASE` | số seed và seed bắt đầu cho test hỗn loạn (lặp lại một lần chạy hỏng bằng đúng seed in ra) |
| `OURO_CHAOS_SECONDS` | mỗi kịch bản hỗn loạn chạy bao lâu |
| `OURO_FIG8_ITERS`, `OURO_CHURN_ITERS` | số vòng của test Figure 8 và test đổi leader liên tục |
| `OURO_CRASH_ITERS` | số lần kill -9 trong test sập máy |
| `OURO_PERF=1` | bật test hiệu năng |
| `OURO_PERF_<TÊN>_P99_MS`, `OURO_PERF_<TÊN>_OPS` | đổi ngưỡng; tên: `STORE_PUT`, `STORE_GET`, `REGISTRY_RENEW`, `NET_ECHO`, `RAFT_COMMIT` |

**CI.** `.github/workflows/ouroboros.yml` chạy mỗi lần đẩy hoặc mở PR có sửa
`ouroboros/`: gofmt, `make build`, `make vet`, rồi `go run ./tools/grade` (bảng
tiến độ hiện ở trang tóm tắt của lần chạy), rồi `go test -race` cho các phần đa
luồng. Grade chỉ báo đỏ khi có test **Sai** hoặc không build được; **Chưa làm**
không làm đỏ cả nhánh. Đọc: *Software Engineering at Google*, Ch23 "Continuous
Integration".

Bộ test đã được thử với một bản cài đặt riêng (không đưa vào repo) để chắc test
qua khi code đúng và bắt được các lỗi cố tình cài vào (bỏ fsync, không kiểm
magic, không giữ Backend cũ, lease hết hạn mà vẫn sống lại…).

## Tiến độ

Khung: **xong** cả 8 phần. Hàm lõi: **149 hàm để trống**, chưa viết hàm nào.
Bảng dưới là kết quả `make grade` ngày 13/12/2026; chạy lại lệnh đó để có số mới.

| Phần | Hàm còn trống | Hàm trống đã có test | Test Đạt | Chưa làm | Sai | Bỏ qua |
|---|---:|---:|---:|---:|---:|---:|
| `store/` | 33 | 32 | 0 | 18 | 0 | 2 |
| `netgo/` | 7 | 7 | 0 | 15 | 0 | 1 |
| `dist/` | 33 | 31 | 1 | 37 | 0 | 1 |
| `run/` | 13 | 2 | 0 | 2 | 0 | 0 |
| `ctl/` | 13 | 9 | 0 | 19 | 0 | 1 |
| `scope/` | 9 | 4 | 0 | 5 | 0 | 0 |
| `cloud/` | 41 | 15 | 1 | 38 | 0 | 0 |
| `internal/` | 0 | 0 | 9 | 0 | 0 | 0 |
| **Tổng** | **149** | **100** | **11** | **134** | **0** | **5** |

Còn **49 hàm** chưa có test nào đo (`make todo-list` liệt kê): `run/` 11 hàm cần
quyền root (namespace, cgroup, rootfs, mạng), `ctl/` 4 (`APIServer.Apply`,
`Controller.Run`, `Controller.Reconcile`, `NodeAgent.Run`), `dist/gossip` 2,
`store:Checkpoint`, `scope/` 5 (`RunOpenLoop`, `WriteText`, procstat 3), và
`cloud/` 26 (iam 7, compute 4, object 3, docker 3, localblob 3, billing 2,
outbox 2, quota 2).

## Service discovery: các service tìm nhau thế nào

Trước đây Gateway nhận danh sách backend cố định lúc khởi động (`Route.Backends`),
và chưa có cách nào để một service biết địa chỉ service khác. Giờ có sổ đăng ký:

```
service (Keeper) ──Register/Renew mỗi TTL/3──▶ ctl/registry ──Watch──▶ gateway.Watcher
                                                  │ Sweep: lease quá hạn bị xóa      │ syncBackends
                                                  ▼                                  ▼
                                              báo thay đổi               BackendSet → Router, HealthChecker
```

| Việc | Tệp | Trạng thái |
|---|---|---|
| Sổ trong bộ nhớ: Register, Renew, Deregister, Resolve, Watch, Sweep, notifyLocked | `ctl/registry/registry.go` | để trống |
| Service tự đăng ký và gia hạn | `ctl/registry/keeper.go`: `Keeper.Run` | để trống |
| Gateway theo dõi sổ, giữ lại Backend cũ khi danh sách đổi | `cloud/gateway/discovery.go`: `Watcher.Run`, `syncBackends` | để trống |
| `BackendSet` (thay danh sách không khóa), `Route.Current`, `WatchAddrs`, `AddrsOf` | như trên | viết sẵn |
| `ctl.Instance.Addr` để NodeAgent điền địa chỉ thật | `ctl/types.go` | viết sẵn |

Test: `ctl/registry/registry_test.go` (lease hết hạn, không hồi sinh, Watch gộp
thông báo, Keeper đăng ký lại khi mất lease) và `cloud/gateway/discovery_test.go`
(giữ Backend cũ, Watcher nối lại khi luồng Watch đứt).

Việc sau, chưa có hàm: lưu lease vào ouro-store qua Raft để sổ không mất khi
ouro-ctl chết, và mở API HTTP của sổ cho tiến trình khác gọi (client HTTP thỏa
`registry.API` và `gateway.Source`). Lúc tách Compute và Quota thành hai tiến trình,
Compute sẽ tìm Quota theo kiểu phía client: `Watch("quota")` rồi tự chọn bản.

## Chịu lỗi và chịu tải nằm ở đâu

| Việc | Tệp |
|---|---|
| Raft bầu leader, heartbeat, term | `dist/raft/raft.go`: `Run`, `startElection`, `HandleRequestVote` |
| Raft nhân bản log, commit | `dist/raft/raft.go`: `HandleAppendEntries`, `broadcastAppend`, `advanceCommit`, `Propose` |
| Raft snapshot | `dist/raft/raft.go`: `TakeSnapshot`; `dist/raft/snapshot.go`: `sendSnapshot`, `HandleInstallSnapshot` |
| Raft lưu bền | `dist/raft/storage_mem.go` (cho test), `dist/raft/storage_file.go` (fsync, torn write) |
| Mạng giả chèn lỗi | `dist/raft/memnet`: `deliver` (rớt, trễ, đảo thứ tự), `Partition`; `Crash`/`Restart`/`Heal` viết sẵn |
| Phát hiện node chết | `dist/gossip` (SWIM), `ctl/agent.go`, `ctl/controller.go` |
| Khôi phục sau crash | `store/recovery.go`, `store/wal.go` (`Replay`) |
| Gọi lại, ngắt mạch | `cloud/resilience` (`Retry`, `Breaker.Do`) |
| Bù trừ, không mất sự kiện | `cloud/compute/saga.go`, `cloud/outbox` |
| Giới hạn tốc độ, chặn quá tải | `cloud/gateway/ratelimit.go`, `netgo/server.go` (MaxConns, MaxInFlight) |
| Cân bằng tải, health check | `cloud/gateway/balancer.go`: `RoundRobin.Pick`, `LeastConn.Pick`, `HealthChecker.Run` |
| Đo tải, p99 | `scope/bench` (`RunOpenLoop`, `Histogram`) |

Chưa có trong khung, làm thêm sau: PreVote, ReadIndex (đọc tuyến tính), thay đổi
thành viên cụm, tự bỏ bớt request khi quá tải.

## Các điểm Quân cần quyết

1. **store và net bằng Go hay C?** SPEC ghi Phase 1–2 (store) và Phase 3 (net) viết
   bằng C. Khung này dựng bằng Go theo yêu cầu. Có thể giữ Go làm bản tham chiếu
   rồi viết lại bằng C, hoặc viết luôn bằng C và chỉ dùng khung Go để đọc thiết kế.

## Đã chốt (13/12/2026)

- **Phiên bản Go: giữ 1.22.** `go.mod` ghi `go 1.22`, khung build/vet/test qua
  bằng Go 1.22.12. Code chỉ dùng tính năng có từ 1.22 trở xuống (ví dụ route
  `"POST /v1/x"` và `r.PathValue` của `net/http`). Không dùng `testing.B.Loop` (1.24).
- **Gọi giữa các service: JSON trước, gRPC sau.** Hôm nay JSON qua HTTP, chỉ cần
  thư viện chuẩn. Khi giao diện của Quota đã ổn định thì đổi phần gọi nội bộ sang
  gRPC (thêm `.proto` và `google.golang.org/grpc`); Compute không phải sửa vì chỉ
  thấy `contracts.QuotaClient`. Xem `cloud/contracts/contracts.go`.
- **Phụ thuộc ngoài: PostgreSQL (driver pgx) và Kafka một node.** Máy yếu thì đổi
  Kafka sang NATS JetStream. Chưa thêm vào `go.mod`; chạy `go get` khi bắt đầu viết
  `cloud/adapters/postgres` và `cloud/adapters/kafka` (hai package này mới có
  `doc.go` ghi các việc còn phải chọn).
- **Băm mật khẩu: argon2id** từ `golang.org/x/crypto/argon2`, m=19 MiB, t=2, p=1
  (mức tối thiểu OWASP), lưu dạng chuỗi PHC. Nhớ giới hạn số lần băm đồng thời.
  Xem `cloud/iam/iam.go`.
