// Package raft cài Raft theo Hình 2 của bài báo "In Search of an Understandable
// Consensus Algorithm" (Ongaro, Ousterhout 2014). Mở Hình 2 bên cạnh khi viết:
// mỗi dòng của hình là một dòng điều kiện trong code.
package raft

import "time"

// Role của một node.
type Role int

const (
	Follower Role = iota
	Candidate
	Leader
)

// Entry là một phần tử của log.
type Entry struct {
	Index uint64
	Term  uint64
	Cmd   []byte // lệnh cho FSM, ví dụ Put(k,v) đã mã hóa
}

// RequestVoteArgs/Reply — Hình 2, mục RequestVote RPC.
type RequestVoteArgs struct {
	Term, LastLogIndex, LastLogTerm uint64
	CandidateID                     string
}

type RequestVoteReply struct {
	Term        uint64
	VoteGranted bool
}

// AppendEntriesArgs/Reply — Hình 2, mục AppendEntries RPC. Entries rỗng = heartbeat.
type AppendEntriesArgs struct {
	Term, PrevLogIndex, PrevLogTerm, LeaderCommit uint64
	LeaderID                                      string
	Entries                                       []Entry
}

type AppendEntriesReply struct {
	Term    uint64
	Success bool
	// Gợi ý tối ưu (§5.3 cuối): trả ConflictTerm/ConflictIndex để leader lùi
	// nextIndex nhanh thay vì từng bước một.
	ConflictTerm, ConflictIndex uint64
}

// Transport gửi RPC tới node khác. Bản test dùng transport trong bộ nhớ có thể
// chèn lỗi (rớt gói, trễ, chia mạng); bản thật dùng ouro-net/netgo.
//
// Bản test có sẵn khung: dist/raft/memnet (mạng giả trong bộ nhớ).
type Transport interface {
	RequestVote(to string, args RequestVoteArgs) (RequestVoteReply, error)
	AppendEntries(to string, args AppendEntriesArgs) (AppendEntriesReply, error)
	InstallSnapshot(to string, args InstallSnapshotArgs) (InstallSnapshotReply, error)
}

// InstallSnapshotArgs/Reply — Hình 13 của bài báo (§7). Khung gửi cả snapshot trong
// một lần (bỏ offset/done của bài báo); muốn chia khúc thì thêm hai trường đó.
type InstallSnapshotArgs struct {
	Term     uint64
	LeaderID string
	Snapshot Snapshot
}

type InstallSnapshotReply struct {
	Term uint64
}

// Snapshot là ảnh chụp FSM tới LastIndex. Log trước LastIndex có thể xóa.
type Snapshot struct {
	LastIndex, LastTerm uint64
	Data                []byte // FSM.Snapshot()
}

// Storage giữ trạng thái BỀN VỮNG (Hình 2, "Persistent state on all servers"):
// currentTerm, votedFor, log[]. Phải fsync trước khi trả lời RPC.
type Storage interface {
	SaveState(term uint64, votedFor string) error
	LoadState() (term uint64, votedFor string, err error)
	Append(entries []Entry) error
	// Entry trả ErrCompacted nếu index < FirstIndex()-1 (đã bị cắt vào snapshot).
	// Riêng index == FirstIndex()-1 trả entry giả mang term cuối của snapshot
	// (Entry(0) của log mới là {0, 0}). Bộ test dist/raft/storage_test.go kiểm
	// đúng hợp đồng này cho cả MemStorage lẫn FileStorage.
	Entry(index uint64) (Entry, error)
	FirstIndex() uint64              // index nhỏ nhất còn trong log (sau snapshot)
	LastIndex() uint64               // 0 nếu log rỗng và chưa có snapshot
	TruncateFrom(index uint64) error // xóa mọi entry có Index >= index (xung đột)
	// CompactTo xóa mọi entry có Index <= index (đã nằm trong snapshot).
	CompactTo(index uint64) error
	SaveSnapshot(s Snapshot) error
	LoadSnapshot() (Snapshot, error) // chưa có thì trả Snapshot{} và nil
}

// Có sẵn hai khung cài Storage: MemStorage (storage_mem.go, cho test) và
// FileStorage (storage_file.go, ghi đĩa có fsync).

// FSM là máy trạng thái được nhân bản (ở đây: ouro-store).
type FSM interface {
	Apply(e Entry) []byte
	Snapshot() ([]byte, error)
	Restore(snap []byte) error
}

// Config các con số thời gian. §5.2: election timeout ngẫu nhiên 150–300 ms.
type Config struct {
	ID                 string
	Peers              []string      // ID các node KHÁC, không gồm chính mình
	HeartbeatInterval  time.Duration // ví dụ 50 ms
	ElectionTimeoutMin time.Duration // ví dụ 150 ms
	ElectionTimeoutMax time.Duration // ví dụ 300 ms
}
