package ctl

import (
	"context"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Controller chạy vòng reconcile — "hiểu cái này là hiểu Kubernetes" (SPEC).
type Controller struct {
	store  Store
	sched  *Scheduler
	agents AgentClient
	resync time.Duration // reconcile định kỳ kể cả khi không có thông báo Watch
}

// NewController viết sẵn.
func NewController(st Store, sc *Scheduler, ag AgentClient, resync time.Duration) *Controller {
	return &Controller{store: st, sched: sc, agents: ag, resync: resync}
}

// Run: lặp mãi — chờ Watch hoặc hết resync → ReconcileAll.
//
// TODO(Quân): Run
//
// Đọc:
//   - Kubernetes Up & Running 3e bản Early Release, Ch8 “ReplicaSets”, mục
//     Reconciliation Loops và Relating Pods and ReplicaSets → so trạng thái
//     mong muốn với hiện tại rồi sửa dần.
//   - Learning Go 2e (Bodner), Ch12 “Concurrency in Go”, mục Use the Context to
//     Terminate Goroutines → dừng goroutine khi context bị hủy.
//   - Cloud Native Go (Titmus), Ch9, mục Play It Again: Retrying Requests ›
//     Backoff Algorithms → backoff mũ có jitter tránh dồn tải.
//
// Câu hỏi:
//  1. [luồng] Có Watch rồi sao vẫn cần resync định kỳ? (gợi ý: thông báo bị mất,
//     thực tế thay đổi mà không ai ghi vào store — container tự chết)
//     Đáp:
func (c *Controller) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Reconcile đưa MỘT service về đúng mong muốn.
//
// TODO(Quân): Reconcile
//
// Làm gì: desired = GetService; actual = ListInstances (chỉ tính Healthy và
// LastSeen còn mới); thiếu → Schedule + StartInstance + PutInstance; thừa → chọn
// cái để xóa (cái mới nhất? cái trên node đông nhất?) → StopInstance +
// DeleteInstance; image khác → rolling update: tạo mới 1, chờ healthy, xóa cũ 1,
// lặp (maxSurge=1, maxUnavailable=0). Mỗi lần gọi chỉ làm MỘT bước nhỏ rồi trả về
// — lần reconcile sau làm tiếp (level-triggered).
//
// Lỗi phải bắt: StartInstance lỗi → đừng ghi Instance như đã chạy; node chết →
// instance trên đó LastSeen quá hạn → coi như không có (nhưng nếu node chỉ mất
// mạng thì sao? có thể chạy trùng — "split brain" mức container).
//
// Hiệu năng: SPEC "Xong khi": giết container bằng tay → tạo lại trong 10 giây. Đo:
// thời gian phát hiện (heartbeat + resync) + thời gian tạo.
//
// Đọc:
//   - Kubernetes Up & Running 3e bản Early Release, Ch8 “ReplicaSets”, mục
//     Reconciliation Loops và Relating Pods and ReplicaSets → so trạng thái
//     mong muốn với hiện tại rồi sửa dần.
//   - Kubernetes Up & Running 3e bản Early Release, Ch9 “Deployments”, mục
//     RollingUpdate Strategy (maxUnavailable, maxSurge) → thay dần, không làm
//     sập toàn bộ.
//   - Cloud Native Go (Titmus), Ch5 “Building a Cloud Native Service”, mục What
//     Is Idempotence and Why Does It Matter? → gọi nhiều lần cho cùng kết quả.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] "Level-triggered" khác "edge-triggered" thế nào? Vì sao K8s chọn
//     level? (Liên hệ epoll LT/ET ở Phase 3 — cùng khái niệm!)
//     Đáp:
//  2. [bug] Reconcile tạo đủ 3 replica nhưng chưa kịp PutInstance thì controller
//     chết → khởi động lại thấy 0, tạo thêm 3 → thành 6. Chống thế nào (tên
//     instance xác định trước, tạo idempotent)?
//     Đáp:
//  3. [bug] Rolling update với image hỏng: replica mới không bao giờ healthy.
//     Vòng reconcile làm gì? Có rollback tự động không?
//     Đáp:
//  4. [phương pháp] Viết test reconcile không cần máy thật: Store và AgentClient
//     bản giả, chạy Reconcile nhiều lần, kiểm hội tụ về đúng mong muốn với mọi
//     thứ tự lỗi ngẫu nhiên.
//     Đáp:
func (c *Controller) Reconcile(ctx context.Context, service string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
