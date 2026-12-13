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
├── internal/todo/    ErrNotImplemented và SkipIfNotImpl (test SKIP tới khi viết xong)
├── store/            ouro-store: WAL, trang slotted, buffer pool CLOCK, B-Tree, LSM, recovery
├── netgo/            ouro-net bản Go: giao thức nhị phân, server, client
├── dist/             ouro-dist: raft/ (bầu chọn, nhân bản log, snapshot, InstallSnapshot,
│                     Storage RAM và đĩa), raft/memnet/ (mạng giả chèn lỗi), gossip/ (SWIM)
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
└── tools/docsach/    công cụ sinh doc-sach.html (không phải phần Quân tự viết)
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

## Tiến độ

Khung: **xong** cả 8 phần. Hàm lõi: **149 hàm để trống**, chưa viết hàm nào.

| Module | Khung | Hàm để trống | Quân đã viết |
|---|---|---|---|
| `store/` | ✅ | 33 | 0 |
| `netgo/` | ✅ | 7 | 0 |
| `dist/` | ✅ | 33 | 0 |
| `run/` | ✅ | 13 | 0 |
| `ctl/` | ✅ | 13 | 0 |
| `scope/` | ✅ | 9 | 0 |
| `cloud/` | ✅ | 41 | 0 |
| `cmd/` | ✅ | 0 (chỉ nối dây) | — |

Sửa bảng này mỗi khi xong một hàm, hoặc chạy `make todo` để xem số còn lại.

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
