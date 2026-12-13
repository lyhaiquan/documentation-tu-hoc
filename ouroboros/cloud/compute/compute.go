// Package compute là Compute API: tạo/xem/xóa instance (container) cho project.
//
// API (SPEC): POST/GET/DELETE /v1/instances. DB riêng: bảng instances + outbox.
// Sự kiện phát: InstanceRequested, InstanceStarted, InstanceFailed, InstanceStopped.
//
//	POST /v1/instances
//	   │  (1 transaction) INSERT instance PENDING + INSERT outbox InstanceRequested
//	   ▼
//	202 Accepted { id, state: PENDING }        ◀── trả ngay, không chờ container
//	   …
//	Saga (saga.go) nhận InstanceRequested ─▶ Quota.Reserve ─▶ Runtime.Create
//	   ─▶ cập nhật RUNNING + outbox InstanceStarted   (lỗi thì bù trừ, xem saga.go)
package compute

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Instance là một dòng trong bảng instances.
type Instance struct {
	ID        string
	ProjectID string
	Image     string
	CPU       float64
	MemoryMB  int64
	State     State
	IP        string
	Reason    string // lý do FAILED
	Version   int64  // khóa lạc quan: UPDATE … WHERE version = ?
	Created   time.Time
	Updated   time.Time
}

// Tx là những gì làm được trong MỘT transaction của DB Compute.
type Tx interface {
	Insert(ctx context.Context, in Instance) error
	Get(ctx context.Context, id string) (Instance, error)
	// Update ghi đè nếu Version khớp, tăng Version; lệch → ErrConflict.
	Update(ctx context.Context, in Instance) error
	List(ctx context.Context, projectID string) ([]Instance, error)
	// Emit ghi sự kiện vào bảng outbox (cùng transaction).
	Emit(ctx context.Context, e contracts.Event) error
}

// Repo mở transaction. fn trả lỗi → rollback; nil → commit.
type Repo interface {
	InTx(ctx context.Context, fn func(Tx) error) error
}

// Service là logic Compute API.
type Service struct {
	Repo    Repo
	Quota   contracts.QuotaClient
	Runtime contracts.Runtime
	Now     func() time.Time
	NewID   func() string
}

// CreateRequest là thân POST /v1/instances.
type CreateRequest struct {
	Image          string
	CPU            float64
	MemoryMB       int64
	IdempotencyKey string // header Idempotency-Key
}

// CreateInstance nhận yêu cầu tạo instance, trả ngay bản ghi PENDING.
//
// TODO(Quân): CreateInstance
//
// Làm gì: kiểm đầu vào (image không rỗng, CPU > 0, MemoryMB trong khoảng) →
// ErrInvalid; trong MỘT InTx: Insert PENDING + Emit InstanceRequested (Payload
// json.Marshal(contracts.InstanceRequested{…}), AggregateID = instance ID). Trả
// Instance.
//
// Nhận: p (đã xác thực, lấy ProjectID từ đây — KHÔNG lấy từ thân request).
// Trả: Instance PENDING, hoặc ErrInvalid / ErrUnavailable.
//
// Lỗi phải bắt: client gửi lại (mạng chập) → tạo hai instance: dùng
// IdempotencyKey (lưu key → instance ID, cùng transaction); Insert thành công mà
// Emit lỗi → phải rollback cả hai.
//
// Hiệu năng: chỉ một transaction ngắn, mục tiêu p99 < 20 ms với Postgres cục bộ.
// Đo bằng scope/bench vào POST /v1/instances.
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch4 “Managing transactions with
//     sagas”, §4.1 Transaction management in a microservice architecture → vì
//     sao không dùng 2PC, saga là chuỗi giao dịch cục bộ.
//   - Microservices Patterns (Richardson), Ch4, §4.2 Coordinating sagas
//     (Orchestration-based sagas) → bộ điều phối saga là một máy trạng thái.
//   - Microservices Patterns (Richardson), Ch3, §3.3.7 Transactional messaging
//     → transactional outbox, polling publisher, transaction log tailing.
//   - Cloud Native Go (Titmus), Ch5 “Building a Cloud Native Service”, mục What
//     Is Idempotence and Why Does It Matter? → gọi nhiều lần cho cùng kết quả.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao trả 202 mà không 201? Client biết instance chạy xong bằng cách
//     nào (polling GET, webhook, SSE)?
//     Đáp:
//  2. [bug] Kiểm quota ngay ở đây (đọc rồi so) rồi mới INSERT có được không? Hai
//     request đồng thời của cùng project, mỗi cái 3 CPU, hạn mức 4 CPU → chuyện gì?
//     Đáp:
//  3. [phương pháp] Viết test: Repo giả làm Emit lỗi → kiểm không còn dòng PENDING
//     nào. Test này đang kiểm tính chất gì của transaction (A, C, I hay D)?
//     Đáp:
func (s *Service) CreateInstance(ctx context.Context, p contracts.Principal, req CreateRequest) (Instance, error) {
	return Instance{}, todo.ErrNotImplemented // TODO(Quân)
}

// GetInstance — viết sẵn kiểu mẫu: một transaction đọc, kiểm cùng project.
func (s *Service) GetInstance(ctx context.Context, p contracts.Principal, id string) (Instance, error) {
	var out Instance
	err := s.Repo.InTx(ctx, func(tx Tx) error {
		in, err := tx.Get(ctx, id)
		if err != nil {
			return err
		}
		if in.ProjectID != p.ProjectID {
			return contracts.ErrNotFound // không để lộ instance của project khác tồn tại
		}
		out = in
		return nil
	})
	return out, err
}

// DeleteInstance chuyển RUNNING → STOPPING, ghi outbox; Saga dọn container, nhả
// quota, rồi STOPPED.
//
// TODO(Quân): DeleteInstance
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch4, §4.3 Handling the lack of
//     isolation (4.3.1 Overview of anomalies, 4.3.2 Countermeasures) → semantic
//     lock, giao dịch bù, pivot, retriable.
//   - Microservices Patterns (Richardson), Ch4, §4.2 Coordinating sagas
//     (Orchestration-based sagas) → bộ điều phối saga là một máy trạng thái.
//
// Câu hỏi:
//  1. [bug] Xóa hai lần liên tiếp: lần hai trả gì (204, 404, 409)? Theo HTTP DELETE
//     là idempotent thì nên thế nào?
//     Đáp:
//  2. [luồng] Billing tính tiền đến lúc nào: lúc STOPPING hay lúc STOPPED? Sự kiện
//     nào mang mốc thời gian đó?
//     Đáp:
func (s *Service) DeleteInstance(ctx context.Context, p contracts.Principal, id string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
