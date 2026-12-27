package registry

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Keeper chạy bên trong mỗi service (mẫu tự đăng ký): đăng ký khi khởi động, gia
// hạn đều đặn, đăng ký lại nếu lease mất, gỡ khi tắt.
//
//	khởi động ─▶ Register ──ok──▶ chờ TTL/3 ─▶ Renew ──ok──┐
//	               ▲                  ▲                     │
//	               │                  └─────────────────────┘
//	               └── ErrLeaseNotFound (lease đã bị Sweep) ─┘
//	ctx hủy (SIGTERM) ─▶ Deregister (ctx riêng, hạn 2 s) ─▶ thoát
type Keeper struct {
	Reg  API
	Ep   Endpoint
	TTL  time.Duration                    // ví dụ 10 s
	Logf func(format string, args ...any) // nil thì im lặng
}

// Run giữ cho Ep luôn có trong sổ tới khi ctx bị hủy.
//
// TODO(Quân): Keeper.Run
//
// Làm gì: Register(Ep, TTL) — lỗi mạng thì thử lại với backoff (bắt đầu 100 ms, nhân
// đôi, trần TTL/3, có jitter); có LeaseID thì vòng lặp time.Ticker(TTL/3): Renew;
// gặp ErrLeaseNotFound → Register lại, lấy LeaseID mới; lỗi khác → ghi log, thử
// tiếp ở nhịp sau. Khi ctx.Done(): Deregister bằng một context MỚI có hạn 2 s (vì
// ctx cũ đã hủy) rồi trả nil.
//
// Luồng: cmd/ouro-cloud (bản tách service) dựng Keeper sau khi listener đã mở và
// /healthz trả 200 → Run trong goroutine riêng → Registry.
//
// Lỗi phải bắt: Register trước khi listener mở → Gateway gửi request vào cổng chưa
// nghe; dùng ctx đã hủy để Deregister → lời gọi thất bại ngay, bản vẫn nằm trong sổ
// tới khi hết hạn; mọi bản gia hạn cùng một nhịp sau khi ouro-ctl khởi động lại
// (thundering herd) — jitter giải quyết thế nào?
//
// Hiệu năng: N bản, TTL 10 s → N*0,3 lời gọi Renew mỗi giây vào sổ. 1000 bản thì
// sao?
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch3, §3.2.4 Using service discovery,
//     mẫu Self registration (tr.82) → service tự gọi API đăng ký và gia hạn.
//   - Cloud Native Go (Titmus), Ch9 “Resilience”, mục Play It Again: Retrying
//     Requests › Backoff Algorithms → backoff mũ có jitter tránh dồn tải.
//   - Kubernetes Up & Running 3e bản Early Release, Ch6 “Service Discovery”, mục
//     Readiness Checks → chỉ đưa bản vào danh sách khi nó thật sự sẵn sàng.
//   - Learning Go 2e (Bodner), Ch12 “Concurrency in Go”, mục Concurrency
//     Practices and Patterns › Use the Context to Terminate Goroutines → dừng
//     vòng lặp khi ctx hủy.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vẽ trình tự khi ouro-ctl khởi động lại và mất sạch sổ trong bộ nhớ:
//     Keeper phát hiện ra lúc nào, mất bao lâu thì Gateway thấy lại đủ bản?
//     Đáp:
//  2. [bug] Renew bị mạng làm chậm 4 s, TTL 10 s, nhịp TTL/3. Hai lần Renew liên
//     tiếp chậm như vậy thì lease có hết hạn không? Viết test bằng memnet hoặc
//     đồng hồ giả.
//     Đáp:
//  3. [phương pháp] Tự đăng ký (Keeper) và để NodeAgent đăng ký hộ: khi service bị
//     treo nhưng tiến trình còn sống thì cách nào gỡ nó khỏi sổ nhanh hơn?
//     Đáp:
func (k *Keeper) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
