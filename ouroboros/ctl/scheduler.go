package ctl

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// Scheduler chọn node cho một replica: lọc → chấm điểm → gán (SPEC).
type Scheduler struct {
	// Strategy cho phép đổi cách chấm điểm (design pattern Strategy — INT1427).
	Score func(n Node, req Resources) float64
}

// Schedule chọn node tốt nhất cho req, hoặc lỗi nếu không node nào chứa được.
//
// TODO(Quân): Schedule
//
// Làm gì: Lọc: node Ready, heartbeat còn mới, Capacity - Allocated >= req (cả CPU
// lẫn RAM). Chấm điểm: mặc định "spread" (node trống nhiều nhất) hoặc "binpack"
// (node đầy nhất còn vừa). Chọn điểm cao nhất; hòa thì chọn ngẫu nhiên.
//
// Lỗi phải bắt: Allocated đọc từ trạng thái cũ → hai replica cùng được xếp vào
// node chỉ còn chỗ cho một (cần trừ tạm chỗ ngay khi gán); không có node nào.
//
// Hiệu năng: O(số node). Với 3 node không đáng lo; ghi lại độ phức tạp.
//
// Đọc:
//   - Bài báo Borg (Verma và cộng sự, EuroSys 2015), §3.2 Scheduling → lọc nút
//     khả thi rồi chấm điểm, tránh dồn tải vào một nút.
//   - Kubernetes Up & Running 3e bản Early Release, Ch4, mục Resource
//     Management (Resource Requests: Minimum Required Resources) → request dùng
//     để xếp lịch, limit để chặn.
//   - Kubernetes Up & Running 3e bản Early Release, Ch10 “DaemonSets”, mục Node
//     Selectors → lọc nút theo nhãn trước khi xếp lịch.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] 3 replica của ouro-store mà xếp cả 3 vào một node thì Raft còn ý
//     nghĩa gì? Thêm luật anti-affinity ở bước lọc hay chấm điểm?
//     Đáp:
//  2. [bug] Chấm điểm dùng float: hai node điểm 0.1+0.2 và 0.3 — có hòa không?
//     (CSAPP Ch2.4)
//     Đáp:
//  3. [phương pháp] Spread vs binpack: cái nào tiết kiệm máy, cái nào chịu lỗi
//     tốt hơn? Cloud cho thuê (ouro-cloud) nên chọn cái nào?
//     Đáp:
func (s *Scheduler) Schedule(nodes []Node, req Resources) (Node, error) {
	return Node{}, todo.ErrNotImplemented // TODO(Quân)
}
