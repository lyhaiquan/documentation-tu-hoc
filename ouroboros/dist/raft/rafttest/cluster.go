// Package rafttest dựng một cụm Raft giả trong một tiến trình để chấm điểm, giống
// tệp config.go của MIT 6.5840: tạo N node nối qua memnet, ngắt và nối mạng, giết
// và khởi động lại node, đề xuất lệnh rồi kiểm mọi node áp cùng một lệnh ở cùng
// một index.
//
//	          ┌──────────── Cluster ─────────────┐
//	test ───▶ │ One(cmd)  CheckOneLeader()  …    │
//	          │   │ Propose      │ Status()      │
//	          │   ▼              ▼               │
//	          │ Node a ◀─memnet─▶ Node b ◀─▶ c   │   mỗi node: MemStorage + kvFSM
//	          │   │ Apply                        │
//	          │   ▼                              │
//	          │ kvFSM ──▶ sổ chung index→lệnh ───┼──▶ hai node khác lệnh ở cùng index
//	          └──────────────────────────────────┘     = lỗi an toàn, test FAIL
//
// Quy ước Cluster dựa vào (ghi ở raft/types.go và memnet):
//   - Config.Peers là ID các node KHÁC, không gồm chính nó.
//   - Propose chỉ trả ErrNotLeader khi lệnh CHƯA được ghi vào log; trả kết quả khi
//     lệnh đã được áp vào FSM của chính node đó.
//   - memnet.Crash(id) chặn mọi RPC tới và đi từ id; Restart(id) mở lại.
//   - Node.Run trả về khi ctx bị hủy.
//   - Mỗi FSM được áp lần lượt index 1, 2, 3… (hoặc nhảy tới index của snapshot
//     qua Restore), không bỏ sót, không lặp.
//
// Gói này là thước đo, viết đầy đủ; không phải phần Quân tự viết. Đọc:
//   - Tài liệu ngoài kho, MIT 6.5840 Lab 3 (Raft), tệp src/raft/config.go và
//     test_test.go → checkOneLeader, one(), nCommitted.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.4 Safety và Hình 3
//     → các tính chất mà Cluster kiểm: Election Safety, Log Matching, State
//     Machine Safety.
package rafttest

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"sync"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft/memnet"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// Options cho một cụm.
type Options struct {
	Seed     int64
	DropRate float64       // đặt lúc dựng cụm, memnet chưa có hàm đổi lúc chạy
	MaxDelay time.Duration // trễ ngẫu nhiên mỗi chiều
}

// Timing dùng cho mọi node. Theo §5.2 và SPEC (bầu lại dưới 1 giây).
var Timing = raft.Config{
	HeartbeatInterval:  50 * time.Millisecond,
	ElectionTimeoutMin: 150 * time.Millisecond,
	ElectionTimeoutMax: 300 * time.Millisecond,
}

// Cluster là cụm test.
type Cluster struct {
	T   testing.TB
	Net *memnet.Network
	IDs []string

	mu        sync.Mutex
	nodes     map[string]*raft.Node
	stores    map[string]*raft.MemStorage
	fsms      map[string]*KVFSM
	stop      map[string]func() // hủy Run và chờ nó trả về
	connected map[string]bool
	logs      map[uint64]string // index → lệnh đã áp ở bất kỳ node nào
	errs      []string
	closed    bool
	start     time.Time
	leaders   map[uint64]string // term → leader đã thấy, cho bộ canh Election Safety
	quit      chan struct{}     // đóng khi Shutdown, dừng bộ canh
}

// New dựng n node, nối mạng và chạy Run cho từng node. Nếu phần Raft hoặc memnet còn
// trống thì test đã SKIP từ trước nhờ todotest.Requires; New vẫn kiểm lại lỗi
// ErrNotImplemented để không treo.
func New(t testing.TB, n int, o Options) *Cluster {
	t.Helper()
	c := &Cluster{
		T: t, Net: memnet.New(o.Seed),
		nodes: map[string]*raft.Node{}, stores: map[string]*raft.MemStorage{},
		fsms: map[string]*KVFSM{}, stop: map[string]func(){}, connected: map[string]bool{},
		logs: map[uint64]string{}, start: time.Now(),
		leaders: map[uint64]string{}, quit: make(chan struct{}),
	}
	c.Net.DropRate = o.DropRate
	c.Net.MaxDelay = o.MaxDelay
	for i := 0; i < n; i++ {
		c.IDs = append(c.IDs, fmt.Sprintf("n%d", i))
	}
	for _, id := range c.IDs {
		c.stores[id] = raft.NewMemStorage()
		c.Start(id)
	}
	go c.watchLeaders()
	t.Cleanup(c.Shutdown)
	return c
}

// watchLeaders là bộ canh chạy nền: cứ 2 ms hỏi Status của mọi node đang chạy và
// ghi term → leader. Hai node khác nhau cùng tự nhận là leader của CÙNG một term
// là vi phạm Election Safety (Figure 3 của bài Raft), dù hai lần đó cách nhau xa và
// CheckOneLeader không kịp thấy cùng lúc. Lỗi hay gặp nhất dẫn tới đây: quên lưu
// votedFor trước khi trả lời RequestVote, node khởi động lại rồi bầu lần hai.
func (c *Cluster) watchLeaders() {
	tk := time.NewTicker(2 * time.Millisecond)
	defer tk.Stop()
	for {
		select {
		case <-c.quit:
			return
		case <-tk.C:
		}
		c.mu.Lock()
		live := map[string]*raft.Node{}
		for id, n := range c.nodes {
			if c.stop[id] != nil {
				live[id] = n
			}
		}
		c.mu.Unlock()
		for id, n := range live { // không giữ c.mu khi gọi vào node
			role, term, _ := n.Status()
			if role != raft.Leader {
				continue
			}
			c.mu.Lock()
			prev, seen := c.leaders[term]
			if !seen {
				c.leaders[term] = id
			}
			c.mu.Unlock()
			if seen && prev != id {
				c.failf("Election Safety: term %d có hai leader %s và %s", term, prev, id)
			}
		}
	}
}

// Start (khởi động lại) node id với Storage cũ và FSM mới, giống máy reboot: trạng
// thái bền (term, votedFor, log, snapshot) còn, trạng thái trong RAM mất.
func (c *Cluster) Start(id string) {
	c.T.Helper()
	c.mu.Lock()
	if old := c.stop[id]; old != nil {
		c.mu.Unlock()
		old()
		c.mu.Lock()
	}
	fsm := &KVFSM{c: c, id: id, kv: map[string]string{}}
	cfg := Timing
	cfg.ID = id
	for _, p := range c.IDs {
		if p != id {
			cfg.Peers = append(cfg.Peers, p)
		}
	}
	st := c.stores[id]
	c.mu.Unlock()

	node, err := raft.NewNode(cfg, c.Net.Transport(id), st, fsm)
	todotest.SkipIfNotImpl(c.T, err)
	if err != nil {
		c.T.Fatalf("NewNode(%s): %v", id, err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	runErr := make(chan error, 1)
	go func() {
		defer close(done)
		runErr <- node.Run(ctx)
	}()
	select { // Run trả về ngay → còn trống hoặc hỏng lúc khởi động
	case err := <-runErr:
		cancel()
		todotest.SkipIfNotImpl(c.T, err)
		c.T.Fatalf("Run(%s) trả về ngay: %v", id, err)
	case <-time.After(10 * time.Millisecond):
	}

	c.mu.Lock()
	c.nodes[id] = node
	c.fsms[id] = fsm
	c.stop[id] = func() {
		cancel()
		select {
		case <-done:
		case <-time.After(5 * time.Second):
			c.failf("Run(%s) không trả về 5 s sau khi ctx bị hủy", id)
		}
	}
	c.connected[id] = true
	c.mu.Unlock()
	c.Net.Register(id, node)
	c.Net.Restart(id)
}

// Crash dừng node id (hủy Run) và cắt mạng của nó. Storage giữ nguyên.
func (c *Cluster) Crash(id string) {
	c.Net.Crash(id)
	c.mu.Lock()
	stop := c.stop[id]
	delete(c.stop, id)
	c.connected[id] = false
	f := c.fsms[id]
	c.mu.Unlock()
	if f != nil { // khóa theo thứ tự: không giữ c.mu khi lấy f.mu (Apply làm ngược lại)
		f.dead()
	}
	if stop != nil {
		stop()
	}
}

// Disconnect cắt mạng của id nhưng node vẫn chạy (nó tưởng mình vẫn là leader…).
func (c *Cluster) Disconnect(id string) {
	c.Net.Crash(id)
	c.mu.Lock()
	c.connected[id] = false
	c.mu.Unlock()
}

// Connect nối lại mạng cho id.
func (c *Cluster) Connect(id string) {
	c.Net.Restart(id)
	c.mu.Lock()
	c.connected[id] = true
	c.mu.Unlock()
}

// Connected trả các node đang nối mạng.
func (c *Cluster) Connected() []string {
	c.mu.Lock()
	defer c.mu.Unlock()
	var out []string
	for _, id := range c.IDs {
		if c.connected[id] {
			out = append(out, id)
		}
	}
	return out
}

// Shutdown dừng mọi node và báo lỗi an toàn gom được trong lúc chạy.
func (c *Cluster) Shutdown() {
	c.mu.Lock()
	stops := c.stop
	c.stop = map[string]func(){}
	c.mu.Unlock()
	for _, s := range stops {
		s()
	}
	c.mu.Lock()
	if !c.closed {
		close(c.quit)
	}
	c.closed = true
	errs := c.errs
	c.mu.Unlock()
	for _, e := range errs {
		c.T.Errorf("%s", e)
	}
}

func (c *Cluster) failf(format string, args ...any) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if len(c.errs) < 20 {
		c.errs = append(c.errs, fmt.Sprintf(format, args...))
	}
}

// CheckErrors dừng test ngay nếu đã có lỗi an toàn (gọi định kỳ trong test dài).
func (c *Cluster) CheckErrors() {
	c.T.Helper()
	c.mu.Lock()
	errs := append([]string(nil), c.errs...)
	c.mu.Unlock()
	if len(errs) > 0 {
		c.T.Fatalf("lỗi an toàn: %s", errs[0])
	}
}

func (c *Cluster) electionWait() time.Duration {
	return 2*Timing.ElectionTimeoutMax + 50*time.Millisecond
}

// CheckOneLeader chờ tới khi các node đang nối mạng có đúng một leader ở term cao
// nhất; hai leader cùng term là lỗi Election Safety. Trả ID leader.
func (c *Cluster) CheckOneLeader() string {
	c.T.Helper()
	for iter := 0; iter < 10; iter++ {
		time.Sleep(c.electionWait())
		leaders := map[uint64][]string{}
		for _, id := range c.Connected() {
			role, term, _ := c.node(id).Status()
			if role == raft.Leader {
				leaders[term] = append(leaders[term], id)
			}
		}
		last := uint64(0)
		for term, ids := range leaders {
			if len(ids) > 1 {
				c.T.Fatalf("term %d có %d leader: %v (vi phạm Election Safety, §5.2)", term, len(ids), ids)
			}
			if term > last {
				last = term
			}
		}
		if len(leaders) > 0 {
			return leaders[last][0]
		}
	}
	c.T.Fatalf("sau %v vẫn không có leader", 10*c.electionWait())
	return ""
}

// CheckTerms: mọi node đang nối mạng cùng một term. Trả term đó.
func (c *Cluster) CheckTerms() uint64 {
	c.T.Helper()
	term := uint64(0)
	for _, id := range c.Connected() {
		_, t, _ := c.node(id).Status()
		if term == 0 {
			term = t
		} else if t != term {
			c.T.Fatalf("các node không cùng term: %d và %d", term, t)
		}
	}
	return term
}

// CheckNoLeader: không node đang nối mạng nào tự coi là leader.
func (c *Cluster) CheckNoLeader() {
	c.T.Helper()
	for _, id := range c.Connected() {
		if role, term, _ := c.node(id).Status(); role == raft.Leader {
			c.T.Fatalf("%s là leader (term %d) dù không đủ đa số", id, term)
		}
	}
}

// WaitLeaderWithin chờ tới khi có leader ở term lớn hơn afterTerm, trong tối đa d.
// Trả leader và thời gian chờ thực tế.
func (c *Cluster) WaitLeaderWithin(afterTerm uint64, d time.Duration) (string, time.Duration) {
	c.T.Helper()
	t0 := time.Now()
	for time.Since(t0) < d {
		for _, id := range c.Connected() {
			if role, term, _ := c.node(id).Status(); role == raft.Leader && term > afterTerm {
				return id, time.Since(t0)
			}
		}
		time.Sleep(5 * time.Millisecond)
	}
	return "", time.Since(t0)
}

func (c *Cluster) node(id string) *raft.Node {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.nodes[id]
}

// TakeSnapshot yêu cầu node id chụp snapshot và cắt log.
func (c *Cluster) TakeSnapshot(id string) error { return c.node(id).TakeSnapshot() }

// Status trả trạng thái của id.
func (c *Cluster) Status(id string) (raft.Role, uint64, string) { return c.node(id).Status() }

// NCommitted đếm số node đã áp index, kiểm mọi node áp cùng một lệnh ở đó.
func (c *Cluster) NCommitted(index uint64) (int, string) {
	c.T.Helper()
	c.mu.Lock()
	fsms := make([]*KVFSM, 0, len(c.IDs))
	for _, id := range c.IDs {
		if f := c.fsms[id]; f != nil {
			fsms = append(fsms, f)
		}
	}
	c.mu.Unlock()
	count, cmd := 0, ""
	for _, f := range fsms {
		got, ok := f.at(index)
		if !ok {
			continue
		}
		if count > 0 && got != cmd {
			c.T.Fatalf("index %d: node khác nhau áp %q và %q (vi phạm State Machine Safety)", index, cmd, got)
		}
		count++
		cmd = got
	}
	return count, cmd
}

// ErrNoAgreement: One không đạt đồng thuận trong thời hạn.
var ErrNoAgreement = errors.New("rafttest: không đạt đồng thuận")

// One đề xuất cmd tới leader hiện tại (thử lần lượt các node đang nối mạng) và chờ
// tới khi ít nhất expected node áp nó. retry=false: nếu leader nhận rồi mà không đủ
// node áp trong 2 s thì FAIL ngay; retry=true: thử lại với leader khác tới 10 s.
// Trả index của lệnh.
func (c *Cluster) One(cmd Cmd, expected int, retry bool) uint64 {
	c.T.Helper()
	payload := cmd.Encode()
	t0 := time.Now()
	for time.Since(t0) < 10*time.Second {
		for _, id := range c.Connected() {
			n := c.node(id)
			ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
			_, err := n.Propose(ctx, payload)
			cancel()
			if errors.Is(err, raft.ErrNotLeader) || err != nil {
				todotest.SkipIfNotImpl(c.T, err)
				continue
			}
			idx, ok := c.indexOf(string(payload))
			if !ok {
				c.T.Fatalf("Propose trên %s trả về thành công nhưng FSM của nó chưa áp lệnh", id)
			}
			t1 := time.Now()
			for time.Since(t1) < 2*time.Second {
				if nc, _ := c.NCommitted(idx); nc >= expected {
					c.CheckErrors()
					return idx
				}
				time.Sleep(20 * time.Millisecond)
			}
			if !retry {
				nc, _ := c.NCommitted(idx)
				c.T.Fatalf("lệnh %s ở index %d chỉ %d/%d node áp sau 2 s", cmd, idx, nc, expected)
			}
			break
		}
		time.Sleep(50 * time.Millisecond)
	}
	c.T.Fatalf("lệnh %s: %v sau 10 s", cmd, ErrNoAgreement)
	return 0
}

// Propose gửi cmd tới node id với hạn d, trả kết quả của FSM.
func (c *Cluster) Propose(id string, cmd Cmd, d time.Duration) ([]byte, error) {
	ctx, cancel := context.WithTimeout(context.Background(), d)
	defer cancel()
	return c.node(id).Propose(ctx, cmd.Encode())
}

func (c *Cluster) indexOf(payload string) (uint64, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	var idx []uint64
	for i, p := range c.logs {
		if p == payload {
			idx = append(idx, i)
		}
	}
	if len(idx) == 0 {
		return 0, false
	}
	sort.Slice(idx, func(a, b int) bool { return idx[a] < idx[b] })
	return idx[0], true
}

// MaxApplied trả index lớn nhất đã áp ở bất kỳ node nào.
func (c *Cluster) MaxApplied() uint64 {
	c.mu.Lock()
	defer c.mu.Unlock()
	m := uint64(0)
	for i := range c.logs {
		if i > m {
			m = i
		}
	}
	return m
}

// Elapsed tính từ lúc dựng cụm (để ghi lịch sử cho bộ kiểm linearizable).
func (c *Cluster) Elapsed() int64 { return time.Since(c.start).Nanoseconds() }

// ---- Lệnh và FSM ----

// Cmd là lệnh gửi qua Raft. ID làm mỗi lệnh duy nhất để tìm lại index của nó.
type Cmd struct {
	Op    string `json:"op"` // "put", "get", "append", "noop"
	Key   string `json:"k,omitempty"`
	Value string `json:"v,omitempty"`
	ID    string `json:"id"`
}

// Encode thành bytes gửi qua Propose.
func (c Cmd) Encode() []byte {
	b, _ := json.Marshal(c)
	return b
}

func (c Cmd) String() string { return string(c.Encode()) }

// KVFSM là kho khóa–giá trị dùng làm FSM, đồng thời kiểm thứ tự áp.
type KVFSM struct {
	c       *Cluster
	id      string
	mu      sync.Mutex
	kv      map[string]string
	applied map[uint64]string
	last    uint64
	gone    bool
}

func (f *KVFSM) dead() { f.mu.Lock(); f.gone = true; f.mu.Unlock() }

func (f *KVFSM) at(index uint64) (string, bool) {
	f.mu.Lock()
	defer f.mu.Unlock()
	v, ok := f.applied[index]
	return v, ok
}

// Apply áp một entry. Kiểm: đúng thứ tự, và cùng index thì cùng lệnh trên mọi node.
func (f *KVFSM) Apply(e raft.Entry) []byte {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.gone {
		return nil
	}
	if f.applied == nil {
		f.applied = map[uint64]string{}
	}
	if e.Index != f.last+1 {
		f.c.failf("%s: áp index %d sau index %d (phải liên tiếp, không bỏ sót, không lặp)", f.id, e.Index, f.last)
	}
	f.last = e.Index
	f.applied[e.Index] = string(e.Cmd)

	f.c.mu.Lock()
	if prev, ok := f.c.logs[e.Index]; ok && prev != string(e.Cmd) {
		f.c.mu.Unlock()
		f.c.failf("index %d: %s áp %s nhưng node khác đã áp %s (vi phạm State Machine Safety, §5.4)", e.Index, f.id, e.Cmd, prev)
	} else {
		f.c.logs[e.Index] = string(e.Cmd)
		f.c.mu.Unlock()
	}

	var cmd Cmd
	if len(e.Cmd) == 0 || json.Unmarshal(e.Cmd, &cmd) != nil {
		return nil // entry rỗng của leader mới (no-op) hoặc lệnh lạ
	}
	switch cmd.Op {
	case "put":
		f.kv[cmd.Key] = cmd.Value
	case "append":
		f.kv[cmd.Key] += cmd.Value
	case "get":
		return []byte(f.kv[cmd.Key])
	}
	return nil
}

type snap struct {
	Last    uint64
	KV      map[string]string
	Applied map[uint64]string
}

// Snapshot chụp toàn bộ trạng thái kèm index cuối đã áp.
func (f *KVFSM) Snapshot() ([]byte, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	return json.Marshal(snap{Last: f.last, KV: f.kv, Applied: f.applied})
}

// Restore thay trạng thái bằng snapshot (sau InstallSnapshot hoặc khi khởi động).
func (f *KVFSM) Restore(b []byte) error {
	var s snap
	if err := json.NewDecoder(bytes.NewReader(b)).Decode(&s); err != nil {
		return err
	}
	f.mu.Lock()
	defer f.mu.Unlock()
	if s.Last < f.last {
		f.c.failf("%s: Restore snapshot tới index %d trong khi đã áp tới %d (lùi lại)", f.id, s.Last, f.last)
	}
	f.last = s.Last
	f.kv = s.KV
	if f.kv == nil {
		f.kv = map[string]string{}
	}
	f.applied = s.Applied
	return nil
}
