// Package docker cài contracts.Runtime bằng Docker Engine API qua unix socket
// /var/run/docker.sock — chỉ dùng net/http của thư viện chuẩn, không kéo SDK.
//
// Sau Phase 6 thay bằng adapter gọi run/ (ouro-run) — Compute không phải sửa.
package docker

import (
	"context"
	"net"
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Client nói chuyện với dockerd.
type Client struct {
	HTTP *http.Client
	Base string // "http://docker/v1.43"
}

// New dựng http.Client quay số vào unix socket. Viết sẵn.
func New(socket string) *Client {
	tr := &http.Transport{
		DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
			var d net.Dialer
			return d.DialContext(ctx, "unix", socket)
		},
	}
	return &Client{HTTP: &http.Client{Transport: tr}, Base: "http://docker/v1.43"}
}

var _ contracts.Runtime = (*Client)(nil)

// Create: POST /containers/create?name=ouro-<id> (Image, HostConfig.NanoCpus,
// HostConfig.Memory, Labels {ouro.project, ouro.instance}) rồi POST
// /containers/{id}/start, rồi Inspect lấy IP.
//
// TODO(Quân): Create
//
// Lỗi phải bắt: image chưa có → 404 "No such image" (kéo image bằng POST
// /images/create — chậm, có nên làm trong saga?); tên đã tồn tại → 409: đây chính là
// đường idempotent — Inspect container cũ thay vì báo lỗi; create xong mà start lỗi →
// container rác.
//
// Đọc:
//   - Docker Deep Dive 2020 (Poulton), Ch5 “The Docker Engine”, mục Docker
//     Engine - The Deep Dive (runc, containerd, shim) → daemon chỉ điều phối,
//     runc mới tạo container.
//   - Docker Deep Dive 2020 (Poulton), Ch7 “Containers”, mục Running containers
//     và Container lifecycle → tạo, chạy, dừng, xóa container.
//   - Tài liệu ngoài kho, Docker Engine API reference → POST
//     /containers/create, /start, /stop, DELETE /containers/{id}.
//
// Câu hỏi:
//  1. [luồng] NanoCpus = 1.5 CPU thì là số nào? Nó thành dòng gì trong cpu.max của
//     cgroup v2? (kiểm bằng cat /sys/fs/cgroup/…/cpu.max)
//     Đáp:
//  2. [bug] Docker daemon khởi động lại giữa chừng: Compute nghĩ RUNNING mà container
//     đã chết. Ai phát hiện, và sau bao lâu?
//     Đáp:
func (c *Client) Create(ctx context.Context, spec contracts.ContainerSpec) (contracts.ContainerInfo, error) {
	return contracts.ContainerInfo{}, todo.ErrNotImplemented // TODO(Quân)
}

// Delete: DELETE /containers/ouro-<id>?force=true; 404 coi như thành công.
// TODO(Quân): Delete
//
// Đọc:
//   - Docker Deep Dive 2020 (Poulton), Ch7, mục Stopping containers gracefully
//     → SIGTERM rồi chờ 10 giây mới SIGKILL.
//   - Tài liệu ngoài kho, Docker Engine API reference → POST
//     /containers/create, /start, /stop, DELETE /containers/{id}.
func (c *Client) Delete(ctx context.Context, instanceID string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Inspect: GET /containers/ouro-<id>/json → State.Running, NetworkSettings.IPAddress.
// TODO(Quân): Inspect
//
// Đọc:
//   - Docker Deep Dive 2020 (Poulton), Ch7, mục Inspecting containers → đọc
//     trạng thái container từ engine.
//   - Tài liệu ngoài kho, Docker Engine API reference → POST
//     /containers/create, /start, /stop, DELETE /containers/{id}.
func (c *Client) Inspect(ctx context.Context, instanceID string) (contracts.ContainerInfo, error) {
	return contracts.ContainerInfo{}, todo.ErrNotImplemented // TODO(Quân)
}
