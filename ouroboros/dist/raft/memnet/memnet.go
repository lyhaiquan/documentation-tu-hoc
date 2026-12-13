// Package memnet là mạng giả trong bộ nhớ cho Raft, chèn được lỗi: rớt gói, trễ gói,
// đảo thứ tự, chia mạng (partition). Dùng trong test để kiểm chịu lỗi mà không cần
// nhiều máy.
//
//	node A ─▶ endpoint(A).AppendEntries("B", …) ─▶ Network.deliver ─▶ (luật lỗi) ─▶ node B.HandleAppendEntries
//
// Ý tưởng giống labrpc của MIT 6.824 mà Quân đã làm, nhưng tự viết.
package memnet

import (
	"errors"
	"math/rand"
	"sync"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// ErrUnreachable giống lỗi mạng thật: gói bị rớt hoặc hai node bị chia cắt.
var ErrUnreachable = errors.New("memnet: không tới được node")

// Network là cả "mạng" của một cụm test.
type Network struct {
	mu        sync.Mutex
	nodes     map[string]*raft.Node
	group     map[string]int // id → nhóm partition; khác nhóm thì không thấy nhau
	down      map[string]bool
	DropRate  float64       // 0..1, xác suất rớt mỗi RPC (cả yêu cầu lẫn trả lời)
	MaxDelay  time.Duration // trễ ngẫu nhiên 0..MaxDelay mỗi chiều → tự đảo thứ tự
	Rand      *rand.Rand    // tiêm seed để test lặp lại được
	Delivered uint64        // đếm RPC đã giao, để so chi phí
}

// New viết sẵn.
func New(seed int64) *Network {
	return &Network{
		nodes: map[string]*raft.Node{}, group: map[string]int{}, down: map[string]bool{},
		Rand: rand.New(rand.NewSource(seed)),
	}
}

// Register gắn node vào mạng. Viết sẵn.
func (n *Network) Register(id string, node *raft.Node) {
	n.mu.Lock()
	defer n.mu.Unlock()
	n.nodes[id] = node
}

// Transport trả raft.Transport nhìn từ node `from`. Viết sẵn.
func (n *Network) Transport(from string) raft.Transport { return endpoint{net: n, from: from} }

// Crash / Restart: node tắt hẳn (không gửi, không nhận). Viết sẵn.
func (n *Network) Crash(id string)   { n.mu.Lock(); n.down[id] = true; n.mu.Unlock() }
func (n *Network) Restart(id string) { n.mu.Lock(); delete(n.down, id); n.mu.Unlock() }

// Heal xóa mọi partition. Viết sẵn.
func (n *Network) Heal() { n.mu.Lock(); n.group = map[string]int{}; n.mu.Unlock() }

// Partition chia cụm thành các nhóm; chỉ node cùng nhóm gửi được cho nhau.
//
// TODO(Quân): Partition
//
// Làm gì: Partition([]string{"a","b"}, []string{"c"}) → group[a]=group[b]=1,
// group[c]=2. Node không nằm trong nhóm nào thì bị cô lập hoàn toàn.
//
// Đọc:
//   - DDIA (Kleppmann), Ch8 “The Trouble with Distributed Systems”, mục
//     Unreliable Networks › Network Faults in Practice → mất gói, chậm, chia
//     mạng xảy ra thật.
//   - Database Internals (Petrov), Ch8 “Introduction and Overview” (Phần II),
//     mục Network Partitions and Partial Failures → mạng chia đôi, hai bên đều
//     nghĩ bên kia đã chết.
//   - Tài liệu ngoài kho, Các bài phân tích trên jepsen.io → chia mạng là cách
//     tìm lỗi hệ phân tán hiệu quả nhất.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Cụm 5 node chia 2|3: nhóm nào bầu được leader? Leader cũ ở nhóm 2
//     làm gì với Propose mới?
//     Đáp:
//  2. [bug] Chia mạng KHÔNG đối xứng (A gửi tới B được, B không gửi lại A được) —
//     hàm này chưa diễn tả được. Raft có còn an toàn không? Còn sống (liveness)?
//     (gợi ý: đọc về PreVote, sự cố Cloudflare 11/2020)
//     Đáp:
func (n *Network) Partition(groups ...[]string) {
	// TODO(Quân)
}

// deliver gửi một RPC từ from tới to qua các luật lỗi.
//
// TODO(Quân): deliver
//
// Làm gì: dưới khóa đọc: from/to có down không, cùng nhóm không, lấy node đích,
// quay số DropRate (rớt yêu cầu), chọn trễ; NHẢ khóa; ngủ trễ; gọi call(node đích)
// (chính là HandleXxx); quay số rớt lần nữa (rớt trả lời: đích ĐÃ xử lý nhưng
// người gửi tưởng lỗi — ca khó nhất); kiểm lại partition (có thể vừa đổi trong lúc
// ngủ); tăng Delivered.
//
// Lỗi phải bắt: giữ n.mu trong lúc gọi Handle → node đích gọi ngược lại mạng →
// deadlock; rand.Rand không an toàn đồng thời (giữ khóa khi quay số);
// time.Sleep làm test chậm (dùng MaxDelay nhỏ, vài ms).
//
// Hiệu năng: 5 node, 1000 lệnh, DropRate 0.1 phải chạy xong dưới vài giây để chạy
// được với -race và -count=50.
//
// Đọc:
//   - Tài liệu ngoài kho, MIT 6.5840 labrpc → mạng giả có thể làm mất, trễ, đảo
//     gói để kiểm thử Raft.
//   - Database Internals (Petrov), Ch8, mục Distributed Systems Abstractions ›
//     Links → fair-loss link, stubborn link, perfect link: mất, lặp, đảo thứ tự
//     gói.
//   - OSTEP, Ch47 “Distributed Systems”, §47.2 Unreliable Communication Layers
//     → mạng làm mất, lặp, đảo thứ tự gói.
//   - DDIA (Kleppmann), Ch8, mục Unreliable Networks › Timeouts and Unbounded
//     Delays → timeout ngắn thì báo nhầm, dài thì phát hiện chậm.
//   - Learning Go 2e (Bodner), Ch12, mục Time Out Code → select với ctx.Done()
//     để đặt hạn.
//
// Câu hỏi:
//  1. [luồng] Vì sao phải mô phỏng rớt TRẢ LỜI riêng với rớt YÊU CẦU? Node đích thấy
//     gì trong mỗi ca?
//     Đáp:
//  2. [phương pháp] Test lỗi ngẫu nhiên khó lặp lại. Dùng seed cố định thì đủ chưa,
//     khi thứ tự goroutine vẫn ngẫu nhiên? Ghi log gì để điều tra một lần chạy hỏng?
//     Đáp:
func (n *Network) deliver(from, to string, call func(*raft.Node)) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// endpoint cài raft.Transport bằng deliver. Viết sẵn.
type endpoint struct {
	net  *Network
	from string
}

func (e endpoint) RequestVote(to string, a raft.RequestVoteArgs) (raft.RequestVoteReply, error) {
	var r raft.RequestVoteReply
	err := e.net.deliver(e.from, to, func(nd *raft.Node) { r = nd.HandleRequestVote(a) })
	return r, err
}

func (e endpoint) AppendEntries(to string, a raft.AppendEntriesArgs) (raft.AppendEntriesReply, error) {
	var r raft.AppendEntriesReply
	err := e.net.deliver(e.from, to, func(nd *raft.Node) { r = nd.HandleAppendEntries(a) })
	return r, err
}

func (e endpoint) InstallSnapshot(to string, a raft.InstallSnapshotArgs) (raft.InstallSnapshotReply, error) {
	var r raft.InstallSnapshotReply
	err := e.net.deliver(e.from, to, func(nd *raft.Node) { r = nd.HandleInstallSnapshot(a) })
	return r, err
}
