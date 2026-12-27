package run

import (
	"net/netip"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// IPAM test được không cần root.
func TestIPAMAllocateIdempotent(t *testing.T) {
	todotest.Requires(t, "run:IPAM.Allocate")
	p := NewIPAM(netip.MustParsePrefix("10.88.0.0/24"), netip.MustParseAddr("10.88.0.1"))
	a, err := p.Allocate("c1")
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

// /29 có 8 địa chỉ: .0 là địa chỉ mạng, .7 là broadcast, .1 là gateway → còn 5 IP
// cho container. Cấp hết thì báo lỗi; Release xong cấp lại được.
func TestIPAMExhaustAndRelease(t *testing.T) {
	todotest.Requires(t, "run:IPAM.Allocate", "run:IPAM.Release")
	p := NewIPAM(netip.MustParsePrefix("10.88.0.0/29"), netip.MustParseAddr("10.88.0.1"))
	got := map[netip.Addr]string{}
	for i := 0; i < 5; i++ {
		id := string(rune('a' + i))
		a, err := p.Allocate(id)
		if err != nil {
			t.Fatalf("IP thứ %d: %v", i+1, err)
		}
		if a == netip.MustParseAddr("10.88.0.0") || a == netip.MustParseAddr("10.88.0.1") || a == netip.MustParseAddr("10.88.0.7") {
			t.Fatalf("cấp nhầm địa chỉ dành riêng %v", a)
		}
		if other, dup := got[a]; dup {
			t.Fatalf("%v cấp cho cả %s và %s", a, other, id)
		}
		got[a] = id
	}
	if _, err := p.Allocate("f"); err == nil {
		t.Fatal("hết IP mà Allocate không báo lỗi")
	}
	if err := p.Release("c"); err != nil {
		t.Fatal(err)
	}
	a, err := p.Allocate("f")
	if err != nil {
		t.Fatalf("sau khi Release c phải cấp được cho f: %v", err)
	}
	if got[a] != "c" {
		t.Fatalf("IP duy nhất còn trống là của c cũ, được %v", a)
	}
}
