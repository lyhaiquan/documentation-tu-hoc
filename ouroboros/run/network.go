package run

import (
	"net/netip"
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// IPAM cấp IP trong một dải cho container (bản nhỏ của VPC subnet).
type IPAM struct {
	mu     sync.Mutex
	prefix netip.Prefix          // ví dụ 10.88.0.0/16
	gw     netip.Addr            // IP của bridge, ví dụ 10.88.0.1
	used   map[netip.Addr]string // IP → container ID
}

// NewIPAM tạo bộ cấp IP. Viết sẵn.
func NewIPAM(prefix netip.Prefix, gw netip.Addr) *IPAM {
	return &IPAM{prefix: prefix, gw: gw, used: map[netip.Addr]string{gw: "gateway"}}
}

// Allocate cấp IP trống đầu tiên trong prefix cho id.
//
// TODO(Quân): Allocate / Release
//
// Lỗi phải bắt: hết IP; cấp địa chỉ mạng (.0) hay broadcast (.255 của /24); cùng
// id gọi Allocate hai lần (phải trả lại IP cũ — idempotent); runtime khởi động
// lại mất bảng used trong RAM → cấp trùng IP (cần lưu bền).
//
// Hiệu năng: duyệt tuyến tính O(n) là đủ với vài nghìn container. Đo khi đã cấp
// 60.000 IP trong /16 — có cần bitmap không?
//
// Đọc:
//   - TCP/IP Illustrated Vol1 bản 1 (Stevens), Ch3 “IP: Internet Protocol”,
//     §3.5 Subnet Mask và §3.6 Special Case IP Addresses → địa chỉ mạng và
//     broadcast không cấp cho máy.
//   - Container Security 2e (Rice), Ch12 “Container Network Security”, mục IP
//     Addresses for Containers và Sending an IP Packet → gói đi từ container
//     qua veth, bridge ra máy chủ.
//
// Câu hỏi:
//  1. [phương pháp] Lưu bảng IP ở đâu để bền qua khởi động lại? (file + fsync, hay
//     chính ouro-store sau Phase 5?)
//     Đáp:
func (p *IPAM) Allocate(id string) (netip.Addr, error) {
	return netip.Addr{}, todo.ErrNotImplemented // TODO(Quân)
}

// Release trả một địa chỉ IP về bể để cấp lại sau. Cặp với Allocate, xem ghi
// chú chung ở đó.
//
// Đọc:
//   - TCP/IP Illustrated Vol1 bản 1 (Stevens), Ch3 “IP: Internet Protocol”,
//     §3.5 Subnet Mask và §3.6 Special Case IP Addresses → địa chỉ mạng và
//     broadcast không cấp cho máy.
//   - TCP/IP Illustrated Vol1 bản 1 (Stevens), Ch4 “ARP: Address Resolution
//     Protocol”, §4.2 An Example và §4.7 Gratuitous ARP → ARP trên bridge, lỗi
//     khi trùng IP.
func (p *IPAM) Release(id string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// SetupNetwork nối netns của container (theo pid) vào bridge ouro0 trên host.
//
// TODO(Quân): SetupNetwork
//
// Làm gì: đảm bảo bridge ouro0 tồn tại, có IP gw, bật ip_forward và NAT
// MASQUERADE cho prefix; tạo cặp veth (vethXXXX ↔ eth0); gắn đầu host vào bridge;
// đẩy đầu kia vào netns của pid; trong netns đó: đặt IP từ Allocate, bật lo và
// eth0, thêm default route qua gw. Bản đầu có thể gọi lệnh `ip` (exec) cho nhanh,
// bản sau dùng netlink thật (tự viết hoặc thư viện) — ghi rõ lựa chọn.
//
// Lỗi phải bắt: tên veth tối đa 15 ký tự (IFNAMSIZ); lỗi giữa chừng để lại veth mồ
// côi trên host; quy tắc NAT bị thêm trùng mỗi lần chạy.
//
// Đọc:
//   - Container Security 2e (Rice), Ch4, mục Network Namespace → namespace mạng
//     riêng, nối ra ngoài bằng veth.
//   - Container Security 2e (Rice), Ch12 “Container Network Security”, mục IP
//     Addresses for Containers và Sending an IP Packet → gói đi từ container
//     qua veth, bridge ra máy chủ.
//   - Container Security 2e (Rice), Ch12, mục Layer 3/4 Routing and Rules ›
//     iptables → NAT và luật lọc cho container.
//   - TCP/IP Illustrated Vol1 bản 1 (Stevens), Ch3, §3.3 IP Routing → bảng định
//     tuyến và gateway mặc định.
//   - TCP/IP Illustrated Vol1 bản 1 (Stevens), Ch4 “ARP: Address Resolution
//     Protocol”, §4.2 An Example và §4.7 Gratuitous ARP → ARP trên bridge, lỗi
//     khi trùng IP.
//   - Docker Deep Dive 2020 (Poulton), Ch11 “Docker Networking”, mục
//     Single-host bridge networks → bridge, veth và port mapping trên một máy.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] SPEC: "container ping được ra ngoài và ping được container khác".
//     Vẽ đường đi của gói ICMP từ container A ra 8.8.8.8: qua những interface nào,
//     bị NAT ở đâu?
//     Đáp:
//  2. [bug] Quên bật lo trong netns → chương trình trong container kết nối
//     127.0.0.1 thất bại. Vì sao netns mới không có sẵn?
//     Đáp:
//  3. [phương pháp] Đo băng thông giữa hai container qua bridge bằng iperf3, so
//     với host→host. veth tốn bao nhiêu?
//     Đáp:
func SetupNetwork(ipam *IPAM, id string, pid int) (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

// TeardownNetwork xóa veth, trả IP.
//
// TODO(Quân): TeardownNetwork
//
// Đọc:
//   - Container Security 2e (Rice), Ch12, mục Layer 3/4 Routing and Rules ›
//     iptables → NAT và luật lọc cho container.
//   - Docker Deep Dive 2020 (Poulton), Ch11 “Docker Networking”, mục
//     Single-host bridge networks → bridge, veth và port mapping trên một máy.
func TeardownNetwork(ipam *IPAM, id string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
