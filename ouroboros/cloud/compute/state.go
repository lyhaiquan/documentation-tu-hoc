package compute

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// State là trạng thái một instance (SPEC: máy trạng thái của Compute).
type State string

const (
	Pending  State = "PENDING"
	Running  State = "RUNNING"
	Stopping State = "STOPPING"
	Stopped  State = "STOPPED"
	Failed   State = "FAILED"
)

// Transition kiểm một bước chuyển có hợp lệ không.
//
// TODO(Quân): Transition
//
// Làm gì: bảng chuyển hợp lệ, ví dụ PENDING→RUNNING, PENDING→FAILED,
// RUNNING→STOPPING, STOPPING→STOPPED, …; trả nil nếu hợp lệ, không thì
// fmt.Errorf("%w: %s → %s", contracts.ErrConflict, from, to).
// Trạng thái cuối (STOPPED, FAILED) không đi đâu nữa.
//
// Lỗi phải bắt: chuyển "về chính nó" (RUNNING→RUNNING) — hợp lệ (idempotent) hay
// lỗi? Saga nhận sự kiện trùng sẽ gặp đúng ca này.
//
// Đọc:
//   - Microservices Patterns (Richardson), Ch4, §4.3 Handling the lack of
//     isolation (4.3.1 Overview of anomalies, 4.3.2 Countermeasures) → semantic
//     lock, giao dịch bù, pivot, retriable.
//   - Tài liệu ngoài kho, Giáo trình kiểm thử INT1416 (không có trong kho
//     sach/) → kiểm thử chuyển trạng thái: phủ mọi cạnh hợp lệ và vài cạnh cấm.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vẽ sơ đồ trạng thái đầy đủ. Ai gây ra mỗi cạnh (người dùng, Saga,
//     Runtime báo container chết)?
//     Đáp:
//  2. [bug] Người dùng bấm xóa khi instance còn PENDING (Saga đang chạy). Cho phép
//     PENDING→STOPPING không? Nếu cho thì Saga đang chạy sẽ làm gì khi tới bước
//     Runtime.Create?
//     Đáp:
//  3. [phương pháp] Viết test bảng phủ mọi cặp (from, to): 5×5 = 25 ca. Bao nhiêu ca
//     phải hợp lệ?
//     Đáp:
func Transition(from, to State) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
