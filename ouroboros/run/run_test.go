package run

import (
	"net/netip"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// IPAM test được không cần root.
func TestIPAMAllocateIdempotent(t *testing.T) {
	p := NewIPAM(netip.MustParsePrefix("10.88.0.0/24"), netip.MustParseAddr("10.88.0.1"))
	a, err := p.Allocate("c1")
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	b, _ := p.Allocate("c1")
	if a != b {
		t.Fatalf("cùng id phải nhận cùng IP: %v vs %v", a, b)
	}
	if a == netip.MustParseAddr("10.88.0.1") || a == netip.MustParseAddr("10.88.0.0") {
		t.Fatalf("cấp nhầm địa chỉ dành riêng: %v", a)
	}
}

// Test tích hợp cần root: chạy bằng `sudo -E go test -run Integration ./run/`.
// Gợi ý: TestIntegrationMemoryLimit — container cấp phát 512 MB với giới hạn 256 MB,
// kỳ vọng exit do OOM và memory.events có oom_kill 1.
