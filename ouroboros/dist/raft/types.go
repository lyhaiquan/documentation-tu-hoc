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
type Transport interface {
	RequestVote(to string, args RequestVoteArgs) (RequestVoteReply, error)
	AppendEntries(to string, args AppendEntriesArgs) (AppendEntriesReply, error)
}

// Storage giữ trạng thái BỀN VỮNG (Hình 2, "Persistent state on all servers"):
// currentTerm, votedFor, log[]. Phải fsync trước khi trả lời RPC.
type Storage interface {
	SaveState(term uint64, votedFor string) error
	LoadState() (term uint64, votedFor string, err error)
	Append(entries []Entry) error
	Entry(index uint64) (Entry, error)
	LastIndex() uint64
	TruncateFrom(index uint64) error // xóa mọi entry có Index >= index
}

// FSM là máy trạng thái được nhân bản (ở đây: ouro-store).
type FSM interface {
	Apply(e Entry) []byte
	Snapshot() ([]byte, error)
	Restore(snap []byte) error
}

// Config các con số thời gian. §5.2: election timeout ngẫu nhiên 150–300 ms.
type Config struct {
	ID                 string
	Peers              []string
	HeartbeatInterval  time.Duration // ví dụ 50 ms
	ElectionTimeoutMin time.Duration // ví dụ 150 ms
	ElectionTimeoutMax time.Duration // ví dụ 300 ms
}
