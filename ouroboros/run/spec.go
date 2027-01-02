package run

import "time"

// Spec mô tả container cần chạy. Lớp ouro-cloud và ouro-ctl dựng Spec rồi gọi Runtime.
type Spec struct {
	ID        string
	Image     string   // tham chiếu image, ví dụ "alpine:3.20"
	Cmd       []string // lệnh chạy bên trong
	Env       []string
	Hostname  string
	Resources Resources
	Rootless  bool // dùng user namespace, chạy được bằng user thường
}

// Resources là giới hạn cgroup v2.
type Resources struct {
	MemoryMax int64   // byte; ghi vào memory.max
	CPUQuota  float64 // số lõi, ví dụ 0.5 → cpu.max = "50000 100000"
	PidsMax   int64   // chống fork bomb; ghi vào pids.max
}

// State là trạng thái container trong runtime.
type State string

const (
	StateCreated State = "created"
	StateRunning State = "running"
	StateStopped State = "stopped"
)

// Container là bản ghi một container runtime đang quản lý.
type Container struct {
	Spec      Spec
	PID       int // PID của init trong namespace của HOST
	State     State
	IP        string
	CgroupDir string
	Started   time.Time
	ExitCode  int
}
