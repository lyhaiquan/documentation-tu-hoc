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
├── dist/             ouro-dist: raft/ (bầu chọn, nhân bản log, snapshot), gossip/ (SWIM)
├── run/              ouro-run: namespaces, cgroup v2, overlayfs + pivot_root, seccomp, veth
├── ctl/              ouro-ctl: API server, scheduler, controller (reconcile), node agent
├── scope/            ouro-scope: bench/ (vòng mở, histogram), procstat/ (/proc), metrics/
├── cloud/            ouro-cloud, lớp dịch vụ
│   ├── contracts/    interface và sự kiện chung (Runtime, BlobBackend, EventBus, Quota…)
│   ├── httpx/        đọc/ghi JSON, ánh xạ lỗi → mã HTTP
│   ├── fakes/        Runtime, Blobs, Bus giả trong bộ nhớ để test (viết đầy đủ)
│   ├── resilience/   circuit breaker, retry
│   ├── outbox/       Transactional Outbox relay, consumer idempotent
│   ├── gateway/      request ID, xác thực, rate limit token bucket, định tuyến
│   ├── iam/          tài khoản, project, token HMAC, khóa API, phân quyền
│   ├── compute/      máy trạng thái instance, tạo instance, Saga có bù trừ
│   ├── object/       lưu tệp theo bucket/khóa, URL ký sẵn
│   ├── quota/        Reserve/Release idempotent, chặn write skew
│   ├── billing/      tính tiền theo sự kiện (VND int64), hóa đơn
│   └── adapters/     docker (Engine API qua unix socket), localblob, postgres (chưa có code)
└── cmd/              ouro-store, ouro-run, ouro-scope, ouroctl, ouro-cloud
```

Mỗi package có `doc.go` (hoặc chú thích đầu tệp) với sơ đồ luồng và
**CÂU HỎI CẤP MODULE**.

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

Khung: **xong** cả 8 phần. Hàm lõi: **113 hàm để trống**, chưa viết hàm nào.

| Module | Khung | Hàm để trống | Quân đã viết |
|---|---|---|---|
| `store/` | ✅ | 33 | 0 |
| `netgo/` | ✅ | 7 | 0 |
| `dist/` | ✅ | 10 | 0 |
| `run/` | ✅ | 13 | 0 |
| `ctl/` | ✅ | 5 | 0 |
| `scope/` | ✅ | 9 | 0 |
| `cloud/` | ✅ | 36 | 0 |
| `cmd/` | ✅ | 0 (chỉ nối dây) | — |

Sửa bảng này mỗi khi xong một hàm, hoặc chạy `make todo` để xem số còn lại.

## Các điểm Quân cần quyết

1. **store và net bằng Go hay C?** SPEC ghi Phase 1–2 (store) và Phase 3 (net) viết
   bằng C. Khung này dựng bằng Go theo yêu cầu. Có thể giữ Go làm bản tham chiếu
   rồi viết lại bằng C, hoặc viết luôn bằng C và chỉ dùng khung Go để đọc thiết kế.
2. **Giao tiếp giữa service: gRPC hay JSON qua HTTP?** SPEC nói gRPC. Khung dùng
   interface Go + JSON (thư viện chuẩn) để không kéo phụ thuộc. Nếu chọn gRPC thì
   cần `.proto` và `google.golang.org/grpc`.
3. **Phụ thuộc ngoài đầu tiên:** Postgres (pgx), Kafka hoặc NATS cho bus sự kiện.
   Xem `cloud/adapters/postgres/doc.go`.
4. **Băm mật khẩu:** pbkdf2 hay argon2id? Vì giữ Go 1.22 nên cả hai đều lấy từ
   `golang.org/x/crypto` (`crypto/pbkdf2` chỉ có trong thư viện chuẩn từ Go 1.24).
   Ghi quyết định thành ADR trong `docs/`.

## Đã chốt

- **Phiên bản Go: giữ 1.22** (Quân chốt ngày 13/12/2026). `go.mod` ghi `go 1.22`.
  Code chỉ dùng tính năng có từ 1.22 trở xuống (ví dụ route `"POST /v1/x"` và
  `r.PathValue` của `net/http` có từ 1.22). Không dùng `testing.B.Loop` (1.24).
