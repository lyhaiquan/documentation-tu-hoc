package ctl

import (
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

func TestScheduleFiltersFullNodes(t *testing.T) {
	todotest.Requires(t, "ctl:Scheduler.Schedule")
	s := &Scheduler{}
	nodes := []Node{
		{Name: "full", Ready: true, Capacity: Resources{MemoryBytes: 1 << 30, CPU: 1}, Allocated: Resources{MemoryBytes: 1 << 30, CPU: 1}},
		{Name: "free", Ready: true, Capacity: Resources{MemoryBytes: 1 << 30, CPU: 1}},
	}
	n, err := s.Schedule(nodes, Resources{MemoryBytes: 256 << 20, CPU: 0.5})
	if err != nil || n.Name != "free" {
		t.Fatalf("phải chọn node còn chỗ, được %q, %v", n.Name, err)
	}
}
