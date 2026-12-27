package raft

// Test đơn vị cho từng hàm xử lý RPC của Node, gọi thẳng hàm, không chạy Run, không
// có mạng. Mỗi test dựng đúng một tình huống trong Hình 2 của bài Raft, nên khi đỏ
// thì biết ngay dòng nào của hình bị viết sai. Chạy riêng:
//
//	go test -run 'Unit' -v ./dist/raft/
//
// Hai lỗi kinh điển mà test cụm chỉ bắt được khi gặp may thì ở đây bắt chắc chắn:
//   - Quên lưu votedFor trước khi trả lời RequestVote (TestUnitVotePersisted).
//   - Commit entry của term cũ bằng cách đếm bản sao, Hình 8 (TestUnitCommitOnlyCurrentTerm).

import (
	"errors"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

var unitStorage = []string{
	"dist/raft:MemStorage.Append", "dist/raft:MemStorage.Entry",
	"dist/raft:MemStorage.FirstIndex", "dist/raft:MemStorage.LastIndex",
	"dist/raft:MemStorage.TruncateFrom",
}

func unitWith(extra ...string) []string {
	return append(append([]string(nil), unitStorage...), extra...)
}

// deadNet là Transport luôn lỗi: test đơn vị không gửi RPC đi đâu cả.
type deadNet struct{}

var errDead = errors.New("deadNet")

func (deadNet) RequestVote(string, RequestVoteArgs) (RequestVoteReply, error) {
	return RequestVoteReply{}, errDead
}
func (deadNet) AppendEntries(string, AppendEntriesArgs) (AppendEntriesReply, error) {
	return AppendEntriesReply{}, errDead
}
func (deadNet) InstallSnapshot(string, InstallSnapshotArgs) (InstallSnapshotReply, error) {
	return InstallSnapshotReply{}, errDead
}

// recFSM ghi lại những gì được áp hoặc khôi phục.
type recFSM struct {
	applied  []uint64
	restored []byte
}

func (f *recFSM) Apply(e Entry) []byte      { f.applied = append(f.applied, e.Index); return nil }
func (f *recFSM) Snapshot() ([]byte, error) { return []byte("fsm"), nil }
func (f *recFSM) Restore(b []byte) error    { f.restored = append([]byte(nil), b...); return nil }
func (f *recFSM) lastApplied() (uint64, bool) {
	if len(f.applied) == 0 {
		return 0, false
	}
	return f.applied[len(f.applied)-1], true
}

// unitNode dựng node "n0" trong cụm 5 node (n0..n4), term và log cho sẵn.
func unitNode(t *testing.T, st *MemStorage, term uint64, logTerms ...uint64) (*Node, *recFSM) {
	t.Helper()
	if st == nil {
		st = NewMemStorage()
		if err := st.SaveState(term, ""); err != nil {
			t.Fatal(err)
		}
		for i, lt := range logTerms {
			if err := st.Append([]Entry{{Index: uint64(i + 1), Term: lt}}); err != nil {
				t.Fatalf("Append: %v", err)
			}
		}
	}
	cfg := Config{ID: "n0", Peers: []string{"n1", "n2", "n3", "n4"},
		HeartbeatInterval: 50e6, ElectionTimeoutMin: 150e6, ElectionTimeoutMax: 300e6}
	fsm := &recFSM{}
	n, err := NewNode(cfg, deadNet{}, st, fsm)
	if err != nil {
		t.Fatal(err)
	}
	return n, fsm
}

func vote(n *Node, term uint64, cand string, lastIdx, lastTerm uint64) RequestVoteReply {
	return n.HandleRequestVote(RequestVoteArgs{Term: term, CandidateID: cand, LastLogIndex: lastIdx, LastLogTerm: lastTerm})
}

// ---------------- RequestVote ----------------

func TestUnitVoteOncePerTerm(t *testing.T) {
	todotest.Requires(t, unitWith("dist/raft:Node.HandleRequestVote")...)
	n, _ := unitNode(t, nil, 1)
	if r := vote(n, 2, "n1", 0, 0); !r.VoteGranted || r.Term != 2 {
		t.Fatalf("phiếu đầu tiên của term 2 phải được cấp, được %+v", r)
	}
	if r := vote(n, 2, "n2", 0, 0); r.VoteGranted {
		t.Fatal("đã bầu n1 trong term 2 thì không được bầu n2 (mỗi term một phiếu)")
	}
	if r := vote(n, 2, "n1", 0, 0); !r.VoteGranted {
		t.Fatal("n1 hỏi lại (RPC lặp) thì phải trả lời giống lần trước: cấp")
	}
	if r := vote(n, 3, "n2", 0, 0); !r.VoteGranted || r.Term != 3 {
		t.Fatalf("term mới thì được bầu lại, được %+v", r)
	}
}

func TestUnitVoteStaleTerm(t *testing.T) {
	todotest.Requires(t, unitWith("dist/raft:Node.HandleRequestVote")...)
	n, _ := unitNode(t, nil, 5)
	r := vote(n, 3, "n1", 10, 3)
	if r.VoteGranted || r.Term != 5 {
		t.Fatalf("term 3 < 5: phải từ chối và trả Term 5, được %+v", r)
	}
}

func TestUnitVoteHigherTermStepsDown(t *testing.T) {
	todotest.Requires(t, unitWith("dist/raft:Node.HandleRequestVote")...)
	n, _ := unitNode(t, nil, 2, 1, 2)
	n.role = Leader
	// Ứng viên log cũ hơn nên không được phiếu, nhưng term cao hơn vẫn bắt leader
	// lùi về Follower và cập nhật term (Hình 2, "Rules for Servers", All Servers).
	r := vote(n, 3, "n1", 1, 1)
	if r.VoteGranted {
		t.Fatal("log ứng viên cũ hơn: không được cấp phiếu")
	}
	if role, term, _ := n.Status(); role != Follower || term != 3 {
		t.Fatalf("sau RPC term 3: muốn Follower ở term 3, được role %v term %d", role, term)
	}
}

func TestUnitVoteLogUpToDate(t *testing.T) {
	todotest.Requires(t, unitWith("dist/raft:Node.HandleRequestVote")...)
	// Log của node: index 1 term 1, index 2 term 2 (§5.4.1).
	cases := []struct {
		lastIdx, lastTerm uint64
		grant             bool
		why               string
	}{
		{5, 1, false, "term cuối nhỏ hơn thì dù dài hơn vẫn cũ hơn"},
		{1, 2, false, "cùng term cuối nhưng ngắn hơn"},
		{2, 2, true, "bằng nhau là đủ mới"},
		{1, 3, true, "term cuối lớn hơn thì mới hơn dù ngắn hơn"},
	}
	for i, c := range cases {
		n, _ := unitNode(t, nil, 2, 1, 2)
		r := vote(n, uint64(10+i), "n1", c.lastIdx, c.lastTerm)
		if r.VoteGranted != c.grant {
			t.Errorf("ứng viên (lastIdx %d, lastTerm %d): VoteGranted = %v, muốn %v (%s)",
				c.lastIdx, c.lastTerm, r.VoteGranted, c.grant, c.why)
		}
	}
}

// TestUnitVotePersisted: phiếu phải nằm trong Storage TRƯỚC khi trả lời (§5.5).
// Mô phỏng: cấp phiếu cho n1, máy sập, khởi động lại bằng cùng Storage, n2 xin
// phiếu cùng term → phải từ chối.
func TestUnitVotePersisted(t *testing.T) {
	todotest.Requires(t, unitWith("dist/raft:Node.HandleRequestVote")...)
	st := NewMemStorage()
	n, _ := unitNode(t, st, 0)
	if r := vote(n, 4, "n1", 0, 0); !r.VoteGranted {
		t.Fatalf("phiếu đầu của term 4 phải được cấp, được %+v", r)
	}
	if term, voted, _ := st.LoadState(); term != 4 || voted != "n1" {
		t.Fatalf("Storage sau khi cấp phiếu = (term %d, votedFor %q), muốn (4, \"n1\")", term, voted)
	}
	n2, _ := unitNode(t, st, 0)
	if r := vote(n2, 4, "n2", 0, 0); r.VoteGranted {
		t.Fatal("khởi động lại rồi bầu lần hai trong term 4 → có thể ra hai leader một term")
	}
}

// ---------------- AppendEntries ----------------

func ae(term, prevIdx, prevTerm, commit uint64, entries ...Entry) AppendEntriesArgs {
	return AppendEntriesArgs{Term: term, LeaderID: "n1", PrevLogIndex: prevIdx, PrevLogTerm: prevTerm,
		LeaderCommit: commit, Entries: entries}
}

func logTerms(t *testing.T, st Storage) []uint64 {
	t.Helper()
	var out []uint64
	for i := st.FirstIndex(); i <= st.LastIndex(); i++ {
		e, err := st.Entry(i)
		if err != nil {
			t.Fatalf("Entry(%d): %v", i, err)
		}
		out = append(out, e.Term)
	}
	return out
}

func equalU(a, b []uint64) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

var aeFuncs = unitWith("dist/raft:Node.HandleAppendEntries")

func TestUnitAppendStaleTerm(t *testing.T) {
	todotest.Requires(t, aeFuncs...)
	n, _ := unitNode(t, nil, 5, 1)
	r := n.HandleAppendEntries(ae(4, 1, 1, 0, Entry{Index: 2, Term: 4}))
	if r.Success || r.Term != 5 {
		t.Fatalf("term 4 < 5: phải từ chối và trả Term 5, được %+v", r)
	}
	if n.st.LastIndex() != 1 {
		t.Fatal("RPC term cũ không được đụng vào log")
	}
}

func TestUnitAppendPrevMismatch(t *testing.T) {
	todotest.Requires(t, aeFuncs...)
	n, _ := unitNode(t, nil, 3, 1, 1)
	// Thiếu entry ở PrevLogIndex 5.
	if r := n.HandleAppendEntries(ae(3, 5, 3, 0, Entry{Index: 6, Term: 3})); r.Success {
		t.Fatal("chưa có entry 5 thì phải từ chối")
	}
	// Có entry 2 nhưng khác term (1 ≠ 2).
	if r := n.HandleAppendEntries(ae(3, 2, 2, 0, Entry{Index: 3, Term: 3})); r.Success {
		t.Fatal("entry 2 có term 1, PrevLogTerm 2: phải từ chối")
	}
	if got := logTerms(t, n.st); !equalU(got, []uint64{1, 1}) {
		t.Fatalf("từ chối thì không được sửa log, log = %v", got)
	}
}

func TestUnitAppendTruncatesConflict(t *testing.T) {
	todotest.Requires(t, aeFuncs...)
	// Follower có đuôi term 2 không được commit; leader term 3 ghi đè từ index 3.
	n, _ := unitNode(t, nil, 2, 1, 1, 2, 2)
	r := n.HandleAppendEntries(ae(3, 2, 1, 0, Entry{Index: 3, Term: 3}))
	if !r.Success {
		t.Fatalf("PrevLog khớp (2, term 1): phải nhận, được %+v", r)
	}
	if got := logTerms(t, n.st); !equalU(got, []uint64{1, 1, 3}) {
		t.Fatalf("log sau khi ghi đè = %v, muốn [1 1 3] (entry 4 term 2 phải bị xóa)", got)
	}
}

// TestUnitAppendStaleRPCNoTruncate: RPC cũ tới muộn chỉ chứa phần đầu thì KHÔNG
// được cắt phần đuôi đã nhận (lỗi nêu trong comment HandleAppendEntries).
func TestUnitAppendStaleRPCNoTruncate(t *testing.T) {
	todotest.Requires(t, aeFuncs...)
	n, _ := unitNode(t, nil, 2)
	all := []Entry{{Index: 1, Term: 2}, {Index: 2, Term: 2}, {Index: 3, Term: 2}}
	if r := n.HandleAppendEntries(ae(2, 0, 0, 0, all...)); !r.Success {
		t.Fatalf("lần đầu phải nhận, được %+v", r)
	}
	if r := n.HandleAppendEntries(ae(2, 0, 0, 0, all[0])); !r.Success {
		t.Fatalf("RPC cũ khớp thì vẫn trả Success, được %+v", r)
	}
	if got := logTerms(t, n.st); !equalU(got, []uint64{2, 2, 2}) {
		t.Fatalf("log = %v, muốn [2 2 2]: RPC cũ không được xóa entry 2, 3", got)
	}
}

func TestUnitAppendCommitIndex(t *testing.T) {
	todotest.Requires(t, aeFuncs...)
	n, _ := unitNode(t, nil, 1)
	// LeaderCommit 10 nhưng entry mới cuối chỉ tới 2 → commitIndex = min(10, 2) = 2.
	r := n.HandleAppendEntries(ae(1, 0, 0, 10, Entry{Index: 1, Term: 1}, Entry{Index: 2, Term: 1}))
	if !r.Success {
		t.Fatalf("phải nhận, được %+v", r)
	}
	n.mu.Lock()
	ci := n.commitIndex
	n.mu.Unlock()
	if ci != 2 {
		t.Fatalf("commitIndex = %d, muốn 2 = min(LeaderCommit 10, index mới cuối 2)", ci)
	}
}

func TestUnitAppendCandidateStepsDown(t *testing.T) {
	todotest.Requires(t, aeFuncs...)
	n, _ := unitNode(t, nil, 4)
	n.role = Candidate
	// Leader hợp lệ của CÙNG term gửi heartbeat → candidate thua, về Follower.
	if r := n.HandleAppendEntries(ae(4, 0, 0, 0)); !r.Success || r.Term != 4 {
		t.Fatalf("heartbeat hợp lệ: muốn Success ở term 4, được %+v", r)
	}
	if role, term, leader := n.Status(); role != Follower || term != 4 || leader != "n1" {
		t.Fatalf("muốn Follower term 4 biết leader n1, được %v %d %q", role, term, leader)
	}
}

// ---------------- advanceCommit (Hình 8) ----------------

// TestUnitCommitOnlyCurrentTerm dựng đúng Hình 8 (c): leader n0 ở term 4, entry 2
// của term 2 đã nằm trên đa số (n0, n1, n2) nhưng KHÔNG được commit bằng cách đếm,
// vì một leader khác (term 3) vẫn có thể ghi đè nó. Chỉ khi entry 3 của term 4 lên
// đa số thì commit tới 3, kéo theo entry 2.
func TestUnitCommitOnlyCurrentTerm(t *testing.T) {
	todotest.Requires(t, unitWith("dist/raft:Node.advanceCommit")...)
	n, _ := unitNode(t, nil, 4, 1, 2)
	n.role = Leader
	for _, p := range n.cfg.Peers {
		n.nextIndex[p], n.matchIndex[p] = 3, 0
	}
	n.matchIndex["n1"], n.matchIndex["n2"] = 2, 2
	n.advanceCommit()
	drain(n)
	if n.commitIndex != 0 {
		t.Fatalf("commitIndex = %d: entry 2 thuộc term 2 ≠ term hiện tại 4, không được commit bằng đếm bản sao (§5.4.2)", n.commitIndex)
	}

	if err := n.st.Append([]Entry{{Index: 3, Term: 4}}); err != nil {
		t.Fatal(err)
	}
	n.matchIndex["n1"] = 3
	n.advanceCommit()
	drain(n)
	if n.commitIndex != 0 {
		t.Fatalf("commitIndex = %d: entry 3 mới có trên n0, n1 (2/5), chưa đa số", n.commitIndex)
	}
	n.matchIndex["n2"] = 3
	n.advanceCommit()
	drain(n)
	if n.commitIndex != 3 {
		t.Fatalf("commitIndex = %d, muốn 3: entry 3 term 4 đã trên n0, n1, n2 (3/5)", n.commitIndex)
	}
}

// drain lấy tín hiệu applyCh (nếu advanceCommit có báo) để lần gọi sau không kẹt.
func drain(n *Node) {
	select {
	case <-n.applyCh:
	default:
	}
}

// ---------------- InstallSnapshot ----------------

func TestUnitInstallSnapshot(t *testing.T) {
	todotest.Requires(t, unitWith(
		"dist/raft:MemStorage.CompactTo", "dist/raft:MemStorage.SaveSnapshot", "dist/raft:MemStorage.LoadSnapshot",
		"dist/raft:Node.HandleInstallSnapshot", "dist/raft:Node.HandleAppendEntries")...)
	n, fsm := unitNode(t, nil, 2, 1, 1, 1)
	r := n.HandleInstallSnapshot(InstallSnapshotArgs{Term: 3, LeaderID: "n1",
		Snapshot: Snapshot{LastIndex: 10, LastTerm: 3, Data: []byte("kv@10")}})
	if r.Term != 3 {
		t.Fatalf("reply.Term = %d, muốn 3", r.Term)
	}
	if string(fsm.restored) != "kv@10" {
		t.Fatalf("FSM.Restore phải nhận dữ liệu snapshot, được %q", fsm.restored)
	}
	if got := n.st.LastIndex(); got != 10 {
		t.Fatalf("LastIndex sau snapshot = %d, muốn 10 (log cũ 1..3 nằm gọn trong snapshot)", got)
	}
	e, err := n.st.Entry(10)
	if err != nil || e.Term != 3 {
		t.Fatalf("Entry(10) phải là entry giả term 3 để AppendEntries tiếp theo khớp PrevLog, được %+v, %v", e, err)
	}
	if snap, _ := n.st.LoadSnapshot(); snap.LastIndex != 10 {
		t.Fatalf("snapshot phải được lưu bền, LoadSnapshot().LastIndex = %d", snap.LastIndex)
	}
	if last, ok := fsm.lastApplied(); ok && last <= 10 {
		t.Fatalf("không được Apply entry %d đã nằm trong snapshot", last)
	}
	// Một AppendEntries nối ngay sau snapshot phải khớp.
	if aer := n.HandleAppendEntries(ae(3, 10, 3, 0, Entry{Index: 11, Term: 3})); !aer.Success {
		t.Fatalf("AppendEntries (prev 10, term 3) sau snapshot phải nhận, được %+v", aer)
	}
}
