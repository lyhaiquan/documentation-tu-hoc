package ctl

import (
	"context"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// NodeAgent chạy trên mỗi node (giống kubelet): nhận lệnh, gọi ouro-run, báo
// trạng thái thực tế và heartbeat về.
type NodeAgent struct {
	Name  string
	store Store
}

// Run gửi heartbeat định kỳ (PutNode), quét container đang chạy trên máy
// (run.Runtime.List) và cập nhật Instance.Healthy/LastSeen/Addr. Nếu chọn kiểu
// "bên thứ ba đăng ký" (ctl/registry, doc.go) thì cũng chính Run đăng ký và gia hạn
// lease cho các bản khỏe trên node này.
//
// TODO(Quân): Run
//
// Đọc:
//   - Kubernetes Up & Running 3e bản Early Release, Ch4 “Pods”, mục Health
//     Checks (Liveness Probe, Readiness Probe) → liveness để khởi động lại,
//     readiness để thôi nhận tải.
//   - Database Internals (Petrov), Ch9 “Failure Detection”, mục Heartbeats and
//     Pings › Outsourced Heartbeats → nhờ nút khác ping hộ trước khi kết luận
//     nút chết.
//   - DDIA (Kleppmann), Ch8, mục Unreliable Networks › Detecting Faults → không
//     nhận trả lời không có nghĩa là nút đã chết.
//
// Câu hỏi:
//  1. [luồng] Healthy nghĩa là "tiến trình còn sống" hay "dịch vụ trả lời được"?
//     Liveness vs readiness khác nhau gì, mỗi cái dẫn tới hành động nào?
//     Đáp:
//  2. [bug] Đồng hồ node lệch 30 s so với controller → LastSeen bị coi là quá hạn
//     hoặc mãi còn mới. Dùng thời gian của ai để so? (DDIA Ch8 về đồng hồ)
//     Đáp:
func (a *NodeAgent) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
