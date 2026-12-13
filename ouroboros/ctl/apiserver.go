package ctl

import (
	"errors"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// ErrConflict: ResourceVersion gửi lên đã cũ (người khác sửa trước).
var ErrConflict = errors.New("ctl: xung đột phiên bản, đọc lại rồi thử lại")

// APIServer nhận yêu cầu từ ouroctl.
type APIServer struct {
	store Store
}

// NewAPIServer viết sẵn.
func NewAPIServer(st Store) *APIServer { return &APIServer{store: st} }

// Apply kiểm tra rồi ghi trạng thái mong muốn.
//
// TODO(Quân): Apply
//
// Làm gì: validate (Name hợp lệ kiểu DNS label, Replicas >= 0, Image không rỗng,
// Resources > 0); đọc bản hiện có; ghi với expectVersion = bản đang có (nếu người
// dùng gửi ResourceVersion khác → ErrConflict). KHÔNG tạo container ở đây — chỉ ghi
// mong muốn, controller lo phần còn lại.
//
// Lỗi phải bắt: hai `ouroctl apply` đồng thời ghi đè nhau (lost update); validate
// thiếu → controller gặp spec rác rồi lặp lỗi mãi.
//
// Đọc: Kubernetes Up & Running Ch17 (Extending Kubernetes: CRD, operator, API
// server); DDIA Ch7 (lost update, compare-and-set); Microservices Patterns Ch3
// (API design, versioning).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao Apply trả về NGAY sau khi ghi, không chờ container chạy?
//     Người dùng biết khi nào xong bằng cách nào?
//     Đáp:
//  2. [bug] Không dùng ResourceVersion: A đọc replicas=3, B đọc replicas=3; A ghi 5,
//     B ghi image mới kèm replicas=3 (từ bản đọc cũ). Kết quả?
//     Đáp:
//  3. [phương pháp] Kiểm tra (validate) đặt ở API server hay ở ouroctl phía client?
//     Hay cả hai? Vì sao?
//     Đáp:
func (a *APIServer) Apply(s Service) (Service, error) {
	return Service{}, todo.ErrNotImplemented // TODO(Quân)
}
