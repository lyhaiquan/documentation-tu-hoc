package compute

import (
	"context"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Saga điều phối việc tạo instance (orchestration saga).
//
//	bước              hành động                  bù trừ khi bước SAU lỗi
//	1  Compute        (đã có) PENDING           → FAILED + InstanceFailed
//	2  Quota          Reserve(id = instance ID)  → Release(id)
//	3  Runtime        Create(spec)               → Delete(instance ID)
//	4  Compute        PENDING→RUNNING + InstanceStarted (pivot — qua đây không lùi)
type Saga struct {
	Svc *Service
}

// OnInstanceRequested chạy saga cho một instance. Được gọi qua outbox.Idempotent,
// nhưng chính nó cũng phải chịu được việc chạy lại từ giữa chừng.
//
// TODO(Quân): OnInstanceRequested
//
// Làm gì: decode payload; đọc instance (đã RUNNING/FAILED thì dừng — đã xong);
// Quota.Reserve(Reservation{ID: instance ID, …}) — ErrQuotaExceeded → bước 1 bù
// trừ; Runtime.Create — lỗi → Release rồi FAILED; thành công → InTx: Transition,
// Update RUNNING + IP, Emit InstanceStarted.
//
// Luồng: outbox relay ─▶ bus ─▶ đây ─▶ Quota (đồng bộ) ─▶ Runtime (đồng bộ) ─▶ DB
// Compute ─▶ outbox ─▶ Billing bắt đầu tính tiền.
//
// Lỗi phải bắt:
//   - crash sau Runtime.Create, trước khi ghi RUNNING → sự kiện được giao lại →
//     Create lần hai: Runtime phải idempotent theo InstanceID (fakes.Runtime đã
//     làm vậy — xem để hiểu);
//   - bước bù trừ cũng lỗi (Quota sập lúc Release) → thử lại với
//     resilience.Retry, cuối cùng ghi vào đâu để người vận hành dọn?
//   - Quota trả lỗi mạng (không biết đã giữ chỗ hay chưa) → Release có an toàn
//     không? (Reserve/Release idempotent theo ID nên an toàn — giải thích vì sao);
//   - người dùng xóa trong lúc saga chạy (Update gặp ErrConflict do Version).
//
// Hiệu năng: đo thời gian từ POST tới RUNNING (p50/p99) với Runtime giả và với
// Docker thật; phần lớn nằm ở đâu?
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch4, §4.2 Coordinating sagas
//     (Orchestration-based sagas) → bộ điều phối saga là một máy trạng thái.
//   - Microservices Patterns (Richardson), Ch4, §4.3 Handling the lack of
//     isolation (4.3.1 Overview of anomalies, 4.3.2 Countermeasures) → semantic
//     lock, giao dịch bù, pivot, retriable.
//   - Enterprise Integration Patterns, chương Message Routing, mẫu Process
//     Manager → một thành phần giữ trạng thái và điều phối nhiều bước.
//   - Microservices Patterns (Richardson), Ch3, §3.3.6 Handling duplicate
//     messages → consumer idempotent hoặc ghi lại ID tin đã xử lý.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Liệt kê mọi lời gọi mạng trong hàm này. Mỗi cái lỗi thì instance kết
//     thúc ở trạng thái nào, quota còn giữ hay đã nhả?
//     Đáp:
//  2. [bug] fakes.Runtime.FailCreate = true: viết test kiểm sau saga quota đã được
//     nhả và instance FAILED. Rồi làm Quota.Release lỗi một lần — test có còn qua?
//     Đáp:
//  3. [bug] fakes.Bus.Duplicate = true giao mỗi sự kiện hai lần: kiểm Runtime chỉ có
//     một container và Billing chỉ tính một lần.
//     Đáp:
//  4. [phương pháp] Orchestration (một điều phối viên như ở đây) vs choreography
//     (mỗi service nghe sự kiện của nhau): chọn cái nào cho 3 bước này, và khi nào
//     đổi ý?
//     Đáp:
func (sg *Saga) OnInstanceRequested(ctx context.Context, e contracts.Event) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// OnInstanceStopping dọn container và nhả quota, rồi STOPPED + InstanceStopped.
//
// TODO(Quân): OnInstanceStopping
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch4, §4.3 Handling the lack of
//     isolation (4.3.1 Overview of anomalies, 4.3.2 Countermeasures) → semantic
//     lock, giao dịch bù, pivot, retriable.
//   - Microservices Patterns (Richardson), Ch4, §4.2 Coordinating sagas
//     (Orchestration-based sagas) → bộ điều phối saga là một máy trạng thái.
func (sg *Saga) OnInstanceStopping(ctx context.Context, e contracts.Event) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
