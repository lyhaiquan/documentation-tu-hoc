package ctl

import "time"

// Resources yêu cầu của một replica.
type Resources struct {
	MemoryBytes int64
	CPU         float64
}

// Service là trạng thái MONG MUỐN do người dùng khai báo (SPEC, mục ouro-ctl).
type Service struct {
	Kind            string // "Service"
	Name            string
	Replicas        int
	Image           string
	Resources       Resources
	ResourceVersion uint64 // tăng mỗi lần sửa — dùng cho optimistic concurrency
}

// Instance là một replica THỰC TẾ trên một node.
type Instance struct {
	ID      string
	Service string
	Node    string
	Image   string
	// Addr là "host:port" để gọi tới bản này (IP của node + cổng container đã
	// publish). NodeAgent điền sau khi container chạy; Keeper trong service hoặc
	// NodeAgent (đăng ký hộ) ghi nó vào ctl/registry.
	Addr     string
	Healthy  bool
	LastSeen time.Time
}

// Node là một máy trong cụm, do NodeAgent báo lên.
type Node struct {
	Name          string
	Addr          string
	Capacity      Resources
	Allocated     Resources
	Ready         bool
	LastHeartbeat time.Time
}

// Store là chỗ API server ghi trạng thái mong muốn. Bản đầu: bản trong bộ nhớ;
// bản khép vòng: ouro-store sau Raft (dist/raft).
type Store interface {
	PutService(s Service, expectVersion uint64) (Service, error)
	GetService(name string) (Service, error)
	ListServices() ([]Service, error)
	PutInstance(i Instance) error
	ListInstances(service string) ([]Instance, error)
	DeleteInstance(id string) error
	ListNodes() ([]Node, error)
	PutNode(n Node) error
	// Watch trả kênh nhận thông báo mỗi khi có thay đổi (để controller khỏi
	// polling liên tục).
	Watch() <-chan struct{}
}

// AgentClient là cách controller ra lệnh cho NodeAgent trên một node.
type AgentClient interface {
	StartInstance(node string, inst Instance) error
	StopInstance(node string, id string) error
}
