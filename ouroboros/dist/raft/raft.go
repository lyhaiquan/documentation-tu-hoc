package raft

import (
	"context"
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Node là một thành viên Raft.
type Node struct {
	mu   sync.Mutex
	cfg  Config
	tr   Transport
	st   Storage
	fsm  FSM
	role Role

	// Bền vững (cache của Storage)
	currentTerm uint64
	votedFor    string

	// Tạm thời, mọi node
	commitIndex, lastApplied uint64
	leaderID                 string

	// Tạm thời, chỉ leader — khởi tạo lại sau mỗi lần thắng bầu cử
	nextIndex, matchIndex map[string]uint64

	applyCh chan struct{}          // đánh thức goroutine apply khi commitIndex tăng
	waiters map[uint64]chan []byte // index → người đang chờ kết quả Propose
}

// NewNode tạo node ở vai Follower. Viết sẵn: chỉ gán trường và nạp trạng thái.
func NewNode(cfg Config, tr Transport, st Storage, fsm FSM) (*Node, error) {
	term, voted, err := st.LoadState()
	if err != nil {
		return nil, err
	}
	return &Node{
		cfg: cfg, tr: tr, st: st, fsm: fsm, role: Follower,
		currentTerm: term, votedFor: voted,
		nextIndex: map[string]uint64{}, matchIndex: map[string]uint64{},
		applyCh: make(chan struct{}, 1), waiters: map[uint64]chan []byte{},
	}, nil
}

// Run là vòng đời chính: đồng hồ bầu cử, heartbeat, apply. Chạy tới khi ctx hủy.
//
// TODO(Quân): Run
//
// Làm gì: một goroutine "ticker" với election timer đặt lại NGẪU NHIÊN mỗi lần
// nhận AppendEntries hợp lệ hoặc cấp phiếu; hết giờ mà chưa thấy leader → gọi
// startElection(). Khi là Leader: mỗi HeartbeatInterval gọi broadcastAppend().
// Một goroutine riêng applyLoop(): chờ applyCh, áp entry lastApplied+1..commitIndex
// vào FSM, đánh thức waiters.
//
// Luồng: Run → (timer hết) startElection → (thắng) becomeLeader → vòng heartbeat;
// (nhận term cao hơn ở bất kỳ RPC nào) → becomeFollower.
//
// Lỗi phải bắt: gọi Transport trong lúc GIỮ n.mu → deadlock khi hai node gọi
// nhau cùng lúc (cả hai giữ khóa mình, chờ khóa bên kia). Luật: chép dữ liệu cần
// ra biến cục bộ, nhả khóa, rồi mới gọi RPC.
//
// Hiệu năng: SPEC "Xong khi": giết leader → bầu lại dưới 1 giây. Đo thời gian từ
// lúc kill tới lúc có leader mới, lặp 100 lần, vẽ phân phối.
//
// Đọc: Raft paper §5.1–5.2 và Hình 2; DB Internals Ch14 (Raft), Ch10 (leader
// election); DDIA Ch8 (đồng hồ, timeout không đáng tin), Ch9 (consensus);
// Distributed Services with Go Ch8 (Raft trong Go, đọc ở scratch/).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao election timeout phải ngẫu nhiên? Đặt cố định 200 ms cho cả
//     3 node thì chuyện gì xảy ra?
//     Đáp:
//  2. [bug] Ticker dùng time.Sleep cố định rồi kiểm "đã quá hạn chưa" — có thể bầu
//     cử trễ tới gần gấp đôi timeout. Vì sao? Dùng time.Timer + Reset thì có bẫy gì?
//     Đáp:
//  3. [bug] Giữ n.mu khi gọi tr.AppendEntries → vẽ kịch bản deadlock giữa 2 node.
//     Đáp:
//  4. [phương pháp] Heartbeat 50 ms, timeout 150–300 ms. Quy tắc
//     broadcastTime ≪ electionTimeout ≪ MTBF (§5.6) nghĩa là gì với mạng của bạn
//     (đo RTT giữa các VM bằng ping)?
//     Đáp:
func (n *Node) Run(ctx context.Context) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// startElection: tăng term, bầu cho mình, lưu bền vững, gửi RequestVote song song.
//
// TODO(Quân): startElection
//
// Làm gì: dưới khóa: currentTerm++, role=Candidate, votedFor=ID, st.SaveState
// (fsync!), chụp lastLogIndex/Term. Nhả khóa. Gửi RequestVote tới mọi peer bằng
// goroutine. Đếm phiếu; đủ đa số (len(peers)+1)/2+1 VÀ vẫn còn là Candidate ở
// cùng term → becomeLeader. Reply có term cao hơn → becomeFollower(term).
//
// Lỗi phải bắt: phiếu về trễ của term CŨ được đếm cho term mới; thắng rồi vẫn tiếp
// tục đếm và gọi becomeLeader lần nữa.
//
// Đọc: Raft §5.2 (Leader election), §5.4.1 (Election restriction).
//
// Câu hỏi:
//  1. [luồng] Một node vừa thua bầu cử ở term 5, rồi nhận AppendEntries term 5 từ
//     leader mới. Nó làm gì với role và timer?
//     Đáp:
//  2. [bug] Quên fsync votedFor trước khi trả lời → node cấp 2 phiếu trong cùng
//     term (sau khi khởi động lại). Hậu quả: 2 leader cùng term. Vẽ kịch bản.
//     Đáp:
func (n *Node) startElection() {
	// TODO(Quân)
}

// HandleRequestVote là phía nhận phiếu.
//
// TODO(Quân): HandleRequestVote
//
// Làm gì: theo Hình 2 — args.Term < currentTerm → từ chối. args.Term >
// currentTerm → becomeFollower(args.Term). Cấp phiếu nếu (votedFor rỗng hoặc ==
// candidate) VÀ log của candidate "ít nhất mới bằng" log mình (§5.4.1: so term
// cuối trước, bằng thì so index cuối). Cấp phiếu thì lưu votedFor + đặt lại timer.
//
// Câu hỏi:
//  1. [bug] So "log mới hơn" chỉ bằng độ dài log (bỏ qua term cuối) → vẽ kịch bản
//     một entry đã commit bị mất.
//     Đáp:
//  2. [phương pháp] Một node bị cô lập tự tăng term liên tục rồi quay lại làm gián
//     đoạn cả cụm. PreVote (luận án §9.6) giải quyết thế nào?
//     Đáp:
func (n *Node) HandleRequestVote(args RequestVoteArgs) RequestVoteReply {
	return RequestVoteReply{} // TODO(Quân)
}

// HandleAppendEntries là phía follower nhận log/heartbeat.
//
// TODO(Quân): HandleAppendEntries
//
// Làm gì: Hình 2, 5 bước của "Receiver implementation": (1) term cũ → false;
// (2) không có entry ở PrevLogIndex khớp PrevLogTerm → false (kèm ConflictIndex);
// (3) entry đã có mà khác term → TruncateFrom đó; (4) append entry chưa có;
// (5) LeaderCommit > commitIndex → commitIndex = min(LeaderCommit, index entry mới
// cuối), đánh thức apply. Luôn đặt lại election timer khi term hợp lệ.
//
// Lỗi phải bắt: TruncateFrom khi entry KHÔNG xung đột (RPC cũ tới trễ, đến sau
// RPC mới) → xóa nhầm entry đã nhận. Chỉ cắt khi THẬT SỰ khác term.
//
// Đọc: Raft §5.3 (Log replication), Hình 2, Hình 7 (các tình huống log lệch);
// DB Internals Ch11 (replication), DDIA Ch5.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Heartbeat (Entries rỗng) có cần kiểm PrevLogIndex không? Vì sao?
//     Đáp:
//  2. [bug] Mạng giao RPC lệch thứ tự: AE(entries 5..7) tới sau AE(entries 5..9).
//     Bước (3) viết sai thì mất entry 8, 9. Viết test tái hiện.
//     Đáp:
//  3. [phương pháp] Follower trả ConflictTerm/ConflictIndex giúp leader lùi nextIndex
//     cả một term một lần. Có cần không với cụm 3 node? Đo số RPC khi một node tụt
//     10.000 entry.
//     Đáp:
func (n *Node) HandleAppendEntries(args AppendEntriesArgs) AppendEntriesReply {
	return AppendEntriesReply{} // TODO(Quân)
}

// broadcastAppend: leader gửi AppendEntries (từ nextIndex[peer]) tới từng peer,
// xử lý trả lời, rồi gọi advanceCommit.
//
// TODO(Quân): broadcastAppend
//
// Làm gì: với mỗi peer (goroutine): chụp prevIndex = nextIndex-1, prevTerm, entries
// từ nextIndex; gửi; Success → matchIndex = prevIndex+len(entries), nextIndex =
// matchIndex+1; thất bại → lùi nextIndex (dùng Conflict*); term cao hơn → step down.
//
// Câu hỏi:
//  1. [bug] Trả lời Success về TRỄ, sau một RPC khác đã nâng matchIndex cao hơn →
//     matchIndex bị kéo lùi. Chống bằng max().
//     Đáp:
//  2. [phương pháp] Gửi mọi entry còn thiếu trong một RPC hay giới hạn (ví dụ 64)?
//     Đáp:
func (n *Node) broadcastAppend() {
	// TODO(Quân)
}

// advanceCommit: leader tìm N lớn nhất mà đa số matchIndex >= N VÀ log[N].Term ==
// currentTerm, đặt commitIndex = N.
//
// TODO(Quân): advanceCommit
//
// Đọc: Raft §5.4.2 và Hình 8 — đây là chỗ tinh tế nhất bài báo.
//
// Câu hỏi:
//  1. [bug] Bỏ điều kiện "log[N].Term == currentTerm" → Hình 8 xảy ra: entry đã
//     "commit" bị ghi đè. Kể lại Hình 8 bằng lời của bạn.
//     Đáp:
//  2. [phương pháp] Vì sao leader mới thường append một entry rỗng (no-op) ngay khi
//     lên ngôi?
//     Đáp:
func (n *Node) advanceCommit() {
	// TODO(Quân)
}

// Propose: client gửi lệnh tới leader; trả kết quả FSM khi entry đã commit và apply.
//
// TODO(Quân): Propose
//
// Làm gì: không phải leader → trả ErrNotLeader kèm leaderID (client tự chuyển).
// Là leader: tạo Entry{Index: last+1, Term: currentTerm}, st.Append, đăng ký
// waiter, kích broadcastAppend, chờ waiter hoặc ctx hết hạn.
//
// Lỗi phải bắt: leader bị hạ bệ trong lúc chờ → entry có thể bị ghi đè; waiter
// phải được báo lỗi (khi apply thấy entry ở index đó có term KHÁC term đã propose).
//
// Câu hỏi:
//  1. [bug] Client timeout rồi retry Put → lệnh có thể được apply HAI lần. Cần gì
//     để chống (session + số thứ tự client, luận án Raft §6.3)?
//     Đáp:
func (n *Node) Propose(ctx context.Context, cmd []byte) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// TakeSnapshot chụp FSM tới lastApplied và cắt log trước đó (§7).
//
// TODO(Quân): TakeSnapshot (và InstallSnapshot RPC cho follower tụt quá xa)
//
// Câu hỏi:
//  1. [phương pháp] SPEC: node chết 10 phút rồi sống lại phải tự bắt kịp qua
//     snapshot + log. Khi nào leader gửi snapshot thay vì log?
//     Đáp:
func (n *Node) TakeSnapshot() error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Status trả vai trò và term hiện tại (cho test và ouro-scope).
func (n *Node) Status() (Role, uint64, string) {
	n.mu.Lock()
	defer n.mu.Unlock()
	return n.role, n.currentTerm, n.leaderID
}
