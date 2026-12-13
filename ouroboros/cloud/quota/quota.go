// Package quota giữ hạn mức tài nguyên mỗi project và cài contracts.QuotaClient.
//
// API (SPEC): Reserve / Release / Get. DB riêng: limits(project), usage(project),
// reservations(id). Nghe ProjectCreated để cấp hạn mức mặc định.
package quota

import (
	"context"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Limits là hạn mức một project.
type Limits struct {
	CPU       float64
	MemoryMB  int64
	Instances int
	StorageMB int64
}

// Usage là lượng đang giữ (tổng các reservation còn hiệu lực).
type Usage = Limits

// Store là DB Quota. ReserveTx phải nguyên tử: đọc usage, so limits, ghi
// reservation + cộng usage — trong một transaction ở mức cô lập đủ mạnh.
type Store interface {
	Limits(ctx context.Context, projectID string) (Limits, error)
	SetLimits(ctx context.Context, projectID string, l Limits) error
	InTx(ctx context.Context, fn func(Tx) error) error
}

type Tx interface {
	Usage(ctx context.Context, projectID string) (Usage, error) // SELECT … FOR UPDATE
	Reservation(ctx context.Context, id string) (contracts.Reservation, bool, error)
	SaveReservation(ctx context.Context, r contracts.Reservation) error
	DeleteReservation(ctx context.Context, id string) error
	AddUsage(ctx context.Context, projectID string, delta Usage) error
}

// DefaultLimits cấp cho project mới. Số ví dụ — Quân chỉnh theo máy.
var DefaultLimits = Limits{CPU: 4, MemoryMB: 4096, Instances: 5, StorageMB: 10240}

type Service struct {
	Store Store
}

var _ contracts.QuotaClient = (*Service)(nil)

// Reserve giữ chỗ nếu còn hạn mức.
//
// TODO(Quân): Reserve
//
// Làm gì: InTx: đã có reservation r.ID → trả nil (idempotent, KHÔNG cộng lần hai);
// Usage (khóa hàng) + phần xin > Limits ở bất kỳ chiều nào → ErrQuotaExceeded (và
// phát QuotaExceeded?); không thì SaveReservation + AddUsage.
//
// Lỗi phải bắt: hai Reserve đồng thời cùng project cùng đọc usage cũ → cả hai qua
// (lost update / write skew). Chặn bằng SELECT … FOR UPDATE trên hàng usage, hoặc
// mức SERIALIZABLE, hoặc UPDATE usage SET cpu = cpu + ? WHERE cpu + ? <= limit.
// Số thực CPU cộng trừ nhiều lần sinh sai số (lưu millicore int64?).
//
// Hiệu năng: mọi lần tạo instance đều qua đây và khóa hàng của project → một project
// tạo 100 instance/s thì xếp hàng. Đo throughput Reserve theo số goroutine.
//
// Đọc:
//   - DDIA (Kleppmann), Ch7 “Transactions”, mục Weak Isolation Levels ›
//     Preventing Lost Updates → compare-and-set, khóa tường minh, cập nhật
//     nguyên tử.
//   - DDIA (Kleppmann), Ch7, mục Weak Isolation Levels › Write Skew and
//     Phantoms → hai giao dịch cùng đọc rồi cùng ghi, ví dụ bác sĩ trực ca.
//   - PostgreSQL 14 Internals (Rogov), Ch13 “Row-Level Locks”, §13.2 Row-Level
//     Locking Modes → SELECT ... FOR UPDATE khóa dòng.
//   - PostgreSQL 14 Internals (Rogov), Ch2 “Isolation”, §2.3 Isolation Levels
//     in PostgreSQL → Read Committed, Repeatable Read, Serializable trong PG.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao Reservation cần ID do bên gọi đặt, không để Quota tự sinh?
//     Đáp:
//  2. [bug] Viết test 100 goroutine cùng Reserve 1 CPU, hạn mức 4 → đúng 4 cái qua.
//     Bản Store trong bộ nhớ của Quân có qua test này không khi chạy -race?
//     Đáp:
//  3. [phương pháp] Ba cách chặn write skew ở trên: cái nào ít khóa nhất, cái nào dễ
//     đúng nhất, cái nào hợp với Postgres mặc định (READ COMMITTED)?
//     Đáp:
func (s *Service) Reserve(ctx context.Context, r contracts.Reservation) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Release nhả chỗ. Không có reservation → nil (idempotent).
//
// TODO(Quân): Release
//
// Đọc:
//   - DDIA (Kleppmann), Ch7 “Transactions”, mục Weak Isolation Levels ›
//     Preventing Lost Updates → compare-and-set, khóa tường minh, cập nhật
//     nguyên tử.
//   - Cloud Native Go (Titmus), Ch5 “Building a Cloud Native Service”, mục What
//     Is Idempotence and Why Does It Matter? → gọi nhiều lần cho cùng kết quả.
//
// Câu hỏi:
//  1. [bug] Release tới TRƯỚC Reserve (sự kiện bù trừ đến sớm do lệch thứ tự) → nil,
//     rồi Reserve tới sau → giữ chỗ mãi mãi. Chặn bằng "tombstone" thế nào?
//     Đáp:
func (s *Service) Release(ctx context.Context, reservationID string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// OnProjectCreated cấp DefaultLimits. Viết sẵn (SetLimits tự idempotent).
func (s *Service) OnProjectCreated(ctx context.Context, projectID string) error {
	return s.Store.SetLimits(ctx, projectID, DefaultLimits)
}
