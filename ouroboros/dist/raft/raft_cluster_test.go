package raft_test

// Bộ test cụm Raft, theo thứ tự của MIT 6.5840 Lab 3 (3A bầu chọn, 3B đồng thuận,
// 3C bền vững, 3D snapshot) cộng thêm test hỗn loạn có kiểm linearizable.
//
//	make test-raft            # mọi test có chữ Raft
//	make chaos-raft SEEDS=50  # chỉ test hỗn loạn, 50 seed
//	go test -run 'RaftReElection' -count=20 ./dist/raft/   # lặp một test 20 lần
//
// Mỗi test khai bằng todotest.Requires những hàm nó cần. Còn hàm trống → test báo
// CHƯA LÀM (SKIP), không làm đỏ CI. Viết xong → test chạy thật.

import (
	"errors"
	"fmt"
	"math/rand"
	"os"
	"strconv"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft/rafttest"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/linz"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// Hàm cần cho bầu chọn (3A).
var electionFuncs = []string{
	"dist/raft/memnet:Network.deliver",
	"dist/raft:MemStorage.Append", "dist/raft:MemStorage.Entry", "dist/raft:MemStorage.LastIndex",
	"dist/raft:Node.Run", "dist/raft:Node.startElection", "dist/raft:Node.HandleRequestVote",
	"dist/raft:Node.HandleAppendEntries", "dist/raft:Node.broadcastAppend",
}

// Thêm cho đồng thuận và bền vững (3B, 3C).
var agreeFuncs = with(electionFuncs,
	"dist/raft:MemStorage.FirstIndex", "dist/raft:MemStorage.TruncateFrom",
	"dist/raft:Node.advanceCommit", "dist/raft:Node.Propose",
)

// Thêm cho test chia mạng.
var partitionFuncs = with(agreeFuncs, "dist/raft/memnet:Network.Partition")

// Thêm cho snapshot (3D).
var snapshotFuncs = with(agreeFuncs,
	"dist/raft:MemStorage.CompactTo", "dist/raft:MemStorage.SaveSnapshot", "dist/raft:MemStorage.LoadSnapshot",
	"dist/raft:Node.TakeSnapshot", "dist/raft:Node.sendSnapshot", "dist/raft:Node.HandleInstallSnapshot",
)

// with nối danh sách mà không dùng chung mảng nền với base.
func with(base []string, extra ...string) []string {
	return append(append([]string(nil), base...), extra...)
}

var cmdSeq atomic.Int64

// put tạo lệnh put có ID duy nhất.
func put(k, v string) rafttest.Cmd {
	return rafttest.Cmd{Op: "put", Key: k, Value: v, ID: strconv.FormatInt(cmdSeq.Add(1), 10)}
}

func seedFromEnv() int64 {
	if s := os.Getenv("OURO_SEED_BASE"); s != "" {
		v, _ := strconv.ParseInt(s, 10, 64)
		return v
	}
	return time.Now().UnixNano() % 1_000_000
}

// ---------------- 3A: bầu chọn ----------------

func TestRaftInitialElection(t *testing.T) {
	todotest.Requires(t, electionFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 1})
	c.CheckOneLeader()
	time.Sleep(50 * time.Millisecond)
	term1 := c.CheckTerms()
	if term1 < 1 {
		t.Fatalf("term phải >= 1 sau bầu chọn, được %d", term1)
	}
	// Không có lỗi mạng thì leader giữ nguyên, term không đổi.
	time.Sleep(2 * rafttest.Timing.ElectionTimeoutMax * 2)
	if term2 := c.CheckTerms(); term2 != term1 {
		t.Logf("cảnh báo: term đổi %d → %d dù mạng không lỗi (heartbeat có đều không?)", term1, term2)
	}
	c.CheckOneLeader()
}

func TestRaftReElection(t *testing.T) {
	todotest.Requires(t, electionFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 2})
	l1 := c.CheckOneLeader()
	_, term, _ := c.Status(l1)

	// SPEC: giết leader → bầu lại dưới 1 giây.
	c.Disconnect(l1)
	l2, took := c.WaitLeaderWithin(term, time.Second)
	if l2 == "" {
		t.Fatalf("SPEC: ngắt leader %s, sau 1 s chưa có leader mới", l1)
	}
	t.Logf("bầu lại mất %v", took.Round(time.Millisecond))

	// Leader cũ quay lại không được làm rối: vẫn một leader.
	c.Connect(l1)
	l2 = c.CheckOneLeader()

	// Mất đa số → không ai được làm leader.
	other := ""
	for _, id := range c.IDs {
		if id != l2 {
			other = id
			break
		}
	}
	c.Disconnect(l2)
	c.Disconnect(other)
	time.Sleep(4 * rafttest.Timing.ElectionTimeoutMax)
	c.CheckNoLeader()

	c.Connect(other)
	c.CheckOneLeader()
	c.Connect(l2)
	c.CheckOneLeader()
}

func TestRaftManyElections(t *testing.T) {
	todotest.Requires(t, electionFuncs...)
	c := rafttest.New(t, 7, rafttest.Options{Seed: 3})
	rng := rand.New(rand.NewSource(3))
	c.CheckOneLeader()
	for i := 0; i < 10; i++ {
		perm := rng.Perm(7)
		down := []string{c.IDs[perm[0]], c.IDs[perm[1]], c.IDs[perm[2]]}
		for _, id := range down {
			c.Disconnect(id)
		}
		c.CheckOneLeader() // 4/7 vẫn là đa số
		for _, id := range down {
			c.Connect(id)
		}
	}
	c.CheckOneLeader()
}

// ---------------- 3B: đồng thuận ----------------

func TestRaftBasicAgree(t *testing.T) {
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 4})
	c.CheckOneLeader()
	var last uint64
	for i := 0; i < 5; i++ {
		idx := c.One(put("x", fmt.Sprint(i)), 3, false)
		if idx <= last {
			t.Fatalf("index phải tăng: lệnh %d ở index %d, lệnh trước ở %d", i, idx, last)
		}
		last = idx
	}
}

func TestRaftFailAgree(t *testing.T) {
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 5})
	c.One(put("x", "101"), 3, false)
	leader := c.CheckOneLeader()
	f := c.IDs[0]
	if f == leader {
		f = c.IDs[1]
	}
	c.Disconnect(f)
	// 2/3 vẫn đồng thuận được.
	c.One(put("x", "102"), 2, false)
	c.One(put("x", "103"), 2, false)
	time.Sleep(rafttest.Timing.ElectionTimeoutMax)
	c.One(put("x", "104"), 2, false)
	c.Connect(f)
	// Follower quay lại phải đuổi kịp.
	c.One(put("x", "106"), 3, true)
}

func TestRaftFailNoAgree(t *testing.T) {
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 5, rafttest.Options{Seed: 6})
	c.One(put("x", "10"), 5, false)
	leader := c.CheckOneLeader()
	var down []string
	for _, id := range c.IDs {
		if id != leader && len(down) < 3 {
			down = append(down, id)
		}
	}
	for _, id := range down {
		c.Disconnect(id)
	}
	// Chỉ còn 2/5: lệnh không được commit.
	before := c.MaxApplied()
	if _, err := c.Propose(leader, put("x", "20"), 2*time.Second); err == nil {
		t.Fatalf("leader %s báo commit được khi chỉ còn 2/5 node", leader)
	}
	if after := c.MaxApplied(); after != before {
		t.Fatalf("thiếu đa số mà index %d vẫn được áp", after)
	}
	for _, id := range down {
		c.Connect(id)
	}
	c.CheckOneLeader()
	c.One(put("x", "1000"), 5, true)
}

func TestRaftRejoin(t *testing.T) {
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 7})
	c.One(put("x", "101"), 3, true)
	l1 := c.CheckOneLeader()
	c.Disconnect(l1)
	// Leader cũ (bị cắt) nhận vài lệnh không bao giờ commit được.
	for _, v := range []string{"102", "103", "104"} {
		go c.Propose(l1, put("x", v), 500*time.Millisecond) //nolint:errcheck
	}
	c.One(put("x", "103b"), 2, true)
	l2 := c.CheckOneLeader()
	c.Disconnect(l2)
	c.Connect(l1) // leader cũ quay lại, log có entry thừa phải bị ghi đè
	c.One(put("x", "104b"), 2, true)
	c.Connect(l2)
	c.One(put("x", "105"), 3, true)
}

func TestRaftBackup(t *testing.T) {
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 5, rafttest.Options{Seed: 8})
	rng := rand.New(rand.NewSource(8))
	c.One(put("k", strconv.Itoa(rng.Int())), 5, true)

	leader1 := c.CheckOneLeader()
	others := []string{}
	for _, id := range c.IDs {
		if id != leader1 {
			others = append(others, id)
		}
	}
	// Leader1 và một follower thành thiểu số, nhận 30 lệnh không commit được.
	c.Disconnect(others[1])
	c.Disconnect(others[2])
	c.Disconnect(others[3])
	for i := 0; i < 30; i++ {
		go c.Propose(leader1, put("k", "lost"+strconv.Itoa(i)), 300*time.Millisecond) //nolint:errcheck
	}
	time.Sleep(rafttest.Timing.ElectionTimeoutMax)
	c.Disconnect(leader1)
	c.Disconnect(others[0])
	// Ba node kia lập đa số mới, commit 30 lệnh.
	c.Connect(others[1])
	c.Connect(others[2])
	c.Connect(others[3])
	for i := 0; i < 30; i++ {
		c.One(put("k", "ok"+strconv.Itoa(i)), 3, true)
	}
	// Lại tách: leader mới và một node thành thiểu số, nhận thêm lệnh không commit.
	leader2 := c.CheckOneLeader()
	other := others[1]
	if other == leader2 {
		other = others[2]
	}
	c.Disconnect(other)
	for i := 0; i < 30; i++ {
		go c.Propose(leader2, put("k", "lost2-"+strconv.Itoa(i)), 300*time.Millisecond) //nolint:errcheck
	}
	time.Sleep(rafttest.Timing.ElectionTimeoutMax)
	// Mọi node trừ ba node cũ bị ngắt; ba node gồm leader1 cũ đi tiếp.
	for _, id := range c.IDs {
		c.Disconnect(id)
	}
	c.Connect(leader1)
	c.Connect(others[0])
	c.Connect(other)
	for i := 0; i < 30; i++ {
		c.One(put("k", "ok2-"+strconv.Itoa(i)), 3, true)
	}
	for _, id := range c.IDs {
		c.Connect(id)
	}
	c.One(put("k", "final"), 5, true)
}

// ---------------- 3C: bền vững ----------------

func TestRaftPersist(t *testing.T) {
	todotest.Requires(t, with(agreeFuncs, "dist/raft:MemStorage.SaveState", "dist/raft:MemStorage.LoadState")...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 9})
	c.One(put("x", "11"), 3, true)
	// Tắt và bật lại cả cụm: term, phiếu bầu và log phải còn.
	for _, id := range c.IDs {
		c.Crash(id)
	}
	for _, id := range c.IDs {
		c.Start(id)
	}
	c.One(put("x", "12"), 3, true)

	l := c.CheckOneLeader()
	c.Crash(l)
	c.Start(l)
	c.One(put("x", "13"), 3, true)

	l = c.CheckOneLeader()
	c.Crash(l)
	c.One(put("x", "14"), 2, true)
	c.Start(l)
	// Node vừa khởi động lại phải có đủ lệnh 14.
	idx := c.One(put("x", "15"), 3, true)
	if n, _ := c.NCommitted(idx); n != 3 {
		t.Fatalf("node khởi động lại chưa đuổi kịp: %d/3", n)
	}
}

// envInt đọc số nguyên từ biến môi trường, trống thì lấy def.
func envInt(name string, def int) int {
	if v, err := strconv.Atoi(os.Getenv(name)); err == nil && v > 0 {
		return v
	}
	return def
}

// TestRaftFigure8 dựng lại tình huống Figure 8 của bài Raft: leader liên tục chết
// ngay sau khi nhận lệnh, node khác lên thay với log lệch. Cài sai quy tắc "chỉ
// commit entry của term hiện tại bằng cách đếm bản sao" (§5.4.2) sẽ làm hai node
// áp hai lệnh khác nhau ở cùng một index, và bộ kiểm State Machine Safety trong
// rafttest bắt được. Lỗi này hiếm: tăng OURO_FIG8_ITERS (mặc định 150) và chạy lại
// nhiều lần trước khi tin là mình đúng.
func TestRaftFigure8(t *testing.T) {
	todotest.Requires(t, with(agreeFuncs, "dist/raft:MemStorage.SaveState", "dist/raft:MemStorage.LoadState")...)
	figure8(t, rafttest.Options{}, envInt("OURO_FIG8_ITERS", 150))
}

// TestRaftFigure8Unreliable như trên nhưng mạng rớt 10% gói và trễ tới 25 ms, nên
// RPC cũ đến muộn và đảo thứ tự (MIT 3C "Figure8Unreliable").
func TestRaftFigure8Unreliable(t *testing.T) {
	todotest.Requires(t, with(agreeFuncs, "dist/raft:MemStorage.SaveState", "dist/raft:MemStorage.LoadState")...)
	figure8(t, rafttest.Options{DropRate: 0.1, MaxDelay: 25 * time.Millisecond}, envInt("OURO_FIG8_ITERS", 150))
}

func figure8(t *testing.T, o rafttest.Options, iters int) {
	seed := seedFromEnv()
	t.Logf("seed %d (chạy lại: OURO_SEED_BASE=%d), %d vòng", seed, seed, iters)
	o.Seed = seed
	c := rafttest.New(t, 5, o)
	rng := rand.New(rand.NewSource(seed))
	c.One(put("x", "start"), 1, true)
	up := 5
	alive := map[string]bool{}
	for _, id := range c.IDs {
		alive[id] = true
	}
	for iter := 0; iter < iters; iter++ {
		leader := ""
		for _, id := range c.IDs {
			if !alive[id] {
				continue
			}
			if role, _, _ := c.Status(id); role == raft.Leader {
				leader = id
				go c.Propose(id, put("x", strconv.Itoa(rng.Int())), 200*time.Millisecond) //nolint:errcheck
			}
		}
		if rng.Intn(1000) < 100 {
			time.Sleep(time.Duration(rng.Intn(150)) * time.Millisecond)
		} else {
			time.Sleep(time.Duration(rng.Intn(13)) * time.Millisecond)
		}
		if leader != "" && rng.Intn(1000) < 500 {
			c.Crash(leader)
			alive[leader] = false
			up--
		}
		if up < 3 {
			id := c.IDs[rng.Intn(5)]
			if !alive[id] {
				c.Start(id)
				alive[id] = true
				up++
			}
		}
		c.CheckErrors()
	}
	for _, id := range c.IDs {
		if !alive[id] {
			c.Start(id)
		}
	}
	c.One(put("x", "end"), 5, true)
}

// TestRaftCrashChurn tắt bật node liên tục ngay giữa các cuộc bầu. Node nào trả lời
// RequestVote trước khi lưu votedFor xuống Storage sẽ, sau khi khởi động lại, bầu
// lần hai trong cùng term → hai leader một term. Bộ canh Election Safety của
// rafttest ghi lại mọi leader đã thấy theo term nên bắt được dù hai leader không
// cùng lúc. Số vòng: OURO_CHURN_ITERS (mặc định 60).
func TestRaftCrashChurn(t *testing.T) {
	todotest.Requires(t, with(agreeFuncs, "dist/raft:MemStorage.SaveState", "dist/raft:MemStorage.LoadState")...)
	seed := seedFromEnv()
	t.Logf("seed %d (chạy lại: OURO_SEED_BASE=%d)", seed, seed)
	c := rafttest.New(t, 5, rafttest.Options{Seed: seed})
	rng := rand.New(rand.NewSource(seed))
	for iter := 0; iter < envInt("OURO_CHURN_ITERS", 60); iter++ {
		var victims []string
		for _, i := range rng.Perm(5)[:1+rng.Intn(2)] {
			victims = append(victims, c.IDs[i])
		}
		for _, id := range victims {
			c.Crash(id)
		}
		time.Sleep(time.Duration(rng.Intn(60)) * time.Millisecond)
		for _, id := range victims {
			c.Start(id)
		}
		time.Sleep(time.Duration(150+rng.Intn(150)) * time.Millisecond)
		c.CheckErrors()
	}
	c.One(put("x", "end"), 5, true)
}

func TestRaftUnreliableAgree(t *testing.T) {
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 5, rafttest.Options{Seed: 11, DropRate: 0.1, MaxDelay: 5 * time.Millisecond})
	var wg sync.WaitGroup
	for iter := 0; iter < 20; iter++ {
		for j := 0; j < 4; j++ {
			wg.Add(1)
			go func(v string) {
				defer wg.Done()
				c.One(put("k", v), 1, true)
			}(fmt.Sprintf("%d-%d", iter, j))
		}
		c.One(put("k", strconv.Itoa(iter)), 1, true)
	}
	wg.Wait()
	c.One(put("k", "100"), 5, true)
}

// ---------------- 3D: snapshot, node chết lâu rồi đuổi kịp ----------------

func TestRaftSnapshotCatchUp(t *testing.T) {
	todotest.Requires(t, snapshotFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 12})
	c.One(put("x", "0"), 3, true)
	victim := c.IDs[0]
	if victim == c.CheckOneLeader() {
		victim = c.IDs[1]
	}
	c.Crash(victim)
	// SPEC: node chết lâu rồi sống lại phải tự bắt kịp qua snapshot + log.
	for i := 0; i < 60; i++ {
		c.One(put("x", strconv.Itoa(i)), 2, true)
		if i%20 == 19 {
			for _, id := range c.Connected() {
				if err := c.TakeSnapshot(id); err != nil {
					t.Fatalf("TakeSnapshot(%s): %v", id, err)
				}
			}
		}
	}
	c.Start(victim)
	idx := c.One(put("x", "after"), 3, true)
	if n, _ := c.NCommitted(idx); n != 3 {
		t.Fatalf("node %s không đuổi kịp qua snapshot", victim)
	}
}

// ---------------- Hỗn loạn + linearizable ----------------

// TestRaftChaos chạy nhiều seed. Mỗi seed: 5 node, client ghi và đọc song song,
// "kẻ phá" chia mạng, ngắt leader, giết và bật lại node; cuối cùng nối lại hết,
// đòi cụm vẫn tiến được, rồi kiểm lịch sử bằng internal/linz.
//
// Biến môi trường: OURO_SEEDS (số seed, mặc định 2), OURO_SEED_BASE (seed đầu,
// mặc định ngẫu nhiên và được in ra để chạy lại đúng lần hỏng),
// OURO_CHAOS_SECONDS (thời gian mỗi seed, mặc định 3).
func TestRaftChaos(t *testing.T) {
	todotest.Requires(t, with(partitionFuncs, "dist/raft:MemStorage.SaveState", "dist/raft:MemStorage.LoadState")...)
	n := 2
	if s := os.Getenv("OURO_SEEDS"); s != "" {
		n, _ = strconv.Atoi(s)
	}
	secs := 3
	if s := os.Getenv("OURO_CHAOS_SECONDS"); s != "" {
		secs, _ = strconv.Atoi(s)
	}
	base := seedFromEnv()
	t.Logf("seed đầu %d (chạy lại: OURO_SEED_BASE=%d)", base, base)
	for i := 0; i < n; i++ {
		seed := base + int64(i)
		t.Run(fmt.Sprintf("seed=%d", seed), func(t *testing.T) {
			chaosOnce(t, seed, time.Duration(secs)*time.Second)
		})
	}
}

func chaosOnce(t *testing.T, seed int64, dur time.Duration) {
	rng := rand.New(rand.NewSource(seed))
	drop := []float64{0, 0.05, 0.1}[rng.Intn(3)]
	c := rafttest.New(t, 5, rafttest.Options{Seed: seed, DropRate: drop, MaxDelay: time.Duration(rng.Intn(6)) * time.Millisecond})
	t.Logf("rớt gói %.0f%%", drop*100)
	c.CheckOneLeader()

	var (
		hmu  sync.Mutex
		hist []linz.Op
		stop atomic.Bool
		wg   sync.WaitGroup
	)
	keys := []string{"a", "b", "c"}
	for cl := 0; cl < 5; cl++ {
		wg.Add(1)
		go func(cl int) {
			defer wg.Done()
			r := rand.New(rand.NewSource(seed*100 + int64(cl)))
			for i := 0; !stop.Load(); i++ {
				in := linz.KVInput{Key: keys[r.Intn(len(keys))]}
				switch r.Intn(3) {
				case 0:
					in.Op = "get"
				case 1:
					in.Op, in.Value = "put", fmt.Sprintf("%d.%d", cl, i)
				default:
					in.Op, in.Value = "append", fmt.Sprintf("[%d.%d]", cl, i)
				}
				cmd := rafttest.Cmd{Op: in.Op, Key: in.Key, Value: in.Value, ID: fmt.Sprintf("c%d-%d", cl, i)}
				// Thử lần lượt các node; mỗi lần thử là một thao tác riêng trong lịch sử.
				for _, id := range c.IDs {
					call := c.Elapsed()
					out, err := c.Propose(id, cmd, time.Second)
					if errors.Is(err, raft.ErrNotLeader) {
						continue
					}
					op := linz.Op{Client: cl, Call: call, Input: in}
					if err != nil {
						op.Pending = true // không biết lệnh đã được áp hay chưa
					} else {
						op.Return = c.Elapsed()
						op.Output = string(out)
					}
					hmu.Lock()
					hist = append(hist, op)
					hmu.Unlock()
					if err == nil {
						break
					}
					cmd.ID += "r" // lần thử lại là lệnh mới
				}
			}
		}(cl)
	}

	// Kẻ phá.
	crashed := map[string]bool{}
	deadline := time.Now().Add(dur)
	for time.Now().Before(deadline) {
		time.Sleep(time.Duration(100+rng.Intn(300)) * time.Millisecond)
		switch rng.Intn(5) {
		case 0: // chia mạng ngẫu nhiên
			perm := rng.Perm(5)
			cut := 1 + rng.Intn(4)
			var g1, g2 []string
			for i, p := range perm {
				if i < cut {
					g1 = append(g1, c.IDs[p])
				} else {
					g2 = append(g2, c.IDs[p])
				}
			}
			c.Net.Partition(g1, g2)
		case 1:
			c.Net.Heal()
		case 2: // giết một node (tối đa 2 node chết cùng lúc)
			if len(crashed) < 2 {
				id := c.IDs[rng.Intn(5)]
				if !crashed[id] {
					c.Crash(id)
					crashed[id] = true
				}
			}
		case 3: // bật lại một node đã chết
			for id := range crashed {
				c.Start(id)
				delete(crashed, id)
				break
			}
		case 4: // ngắt leader một lúc
			for _, id := range c.Connected() {
				if role, _, _ := c.Status(id); role == raft.Leader {
					c.Disconnect(id)
					time.Sleep(time.Duration(rng.Intn(400)) * time.Millisecond)
					c.Connect(id)
					break
				}
			}
		}
		c.CheckErrors()
	}

	// Lành lại hết: cụm phải tiến được (liveness).
	c.Net.Heal()
	for id := range crashed {
		c.Start(id)
	}
	for _, id := range c.IDs {
		c.Connect(id)
	}
	stop.Store(true)
	wg.Wait()
	c.One(rafttest.Cmd{Op: "noop", ID: fmt.Sprintf("end-%d", seed)}, 5, true)

	hmu.Lock()
	defer hmu.Unlock()
	done := 0
	for _, op := range hist {
		if !op.Pending {
			done++
		}
	}
	t.Logf("%d thao tác (%d có kết quả)", len(hist), done)
	if done == 0 {
		t.Fatal("không thao tác nào thành công trong cả lần chạy")
	}
	res, info := linz.Check(linz.KV, hist, 60*time.Second)
	switch res {
	case linz.Illegal:
		t.Fatalf("lịch sử KHÔNG linearizable (seed %d):\n%s", seed, info)
	case linz.Unknown:
		t.Logf("bộ kiểm hết giờ, không kết luận được (lịch sử quá dài?)")
	}
}
