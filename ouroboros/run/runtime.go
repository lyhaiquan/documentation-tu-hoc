package run

import (
	"context"
	"fmt"
	"sync"
)

// Runtime nối các bước: cgroup → spawn → mạng → báo con chạy. Phần nối viết sẵn,
// từng bước là hàm trống ở các file bên cạnh.
type Runtime struct {
	mu         sync.Mutex
	root       string // thư mục trạng thái, ví dụ /var/lib/ouro-run
	cgroupRoot string // ví dụ /sys/fs/cgroup/ouro
	containers map[string]*Container
	ipam       *IPAM
}

// New tạo runtime.
func New(root, cgroupRoot string, ipam *IPAM) *Runtime {
	return &Runtime{root: root, cgroupRoot: cgroupRoot, containers: map[string]*Container{}, ipam: ipam}
}

// Run tạo và khởi động container. Nếu một bước lỗi, dọn các bước trước theo thứ tự
// ngược lại (cùng tư tưởng với Saga ở ouro-cloud, nhưng trong một tiến trình).
func (r *Runtime) Run(ctx context.Context, spec Spec) (*Container, error) {
	c := &Container{Spec: spec, State: StateCreated}

	cg, err := CreateCgroup(r.cgroupRoot, spec.ID, spec.Resources)
	if err != nil {
		return nil, fmt.Errorf("cgroup: %w", err)
	}
	c.CgroupDir = cg

	rootfs, err := PrepareRootfs(r.root, spec)
	if err != nil {
		RemoveCgroup(cg)
		return nil, fmt.Errorf("rootfs: %w", err)
	}

	child, err := SpawnInit(spec, rootfs)
	if err != nil {
		CleanupRootfs(rootfs)
		RemoveCgroup(cg)
		return nil, fmt.Errorf("spawn: %w", err)
	}
	c.PID = child.PID

	if err := AddToCgroup(cg, child.PID); err != nil {
		child.Kill()
		CleanupRootfs(rootfs)
		RemoveCgroup(cg)
		return nil, fmt.Errorf("cgroup.procs: %w", err)
	}

	ip, err := SetupNetwork(r.ipam, spec.ID, child.PID)
	if err != nil {
		child.Kill()
		CleanupRootfs(rootfs)
		RemoveCgroup(cg)
		return nil, fmt.Errorf("network: %w", err)
	}
	c.IP = ip

	if err := child.Release(); err != nil { // báo con: "xong phần cha, chạy đi"
		TeardownNetwork(r.ipam, spec.ID)
		child.Kill()
		CleanupRootfs(rootfs)
		RemoveCgroup(cg)
		return nil, err
	}

	c.State = StateRunning
	r.mu.Lock()
	r.containers[spec.ID] = c
	r.mu.Unlock()
	return c, nil
}

// List trả các container đang quản lý (`ouro-run ps`).
func (r *Runtime) List() []Container {
	r.mu.Lock()
	defer r.mu.Unlock()
	out := make([]Container, 0, len(r.containers))
	for _, c := range r.containers {
		out = append(out, *c)
	}
	return out
}
