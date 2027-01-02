package memnet

// Kiểm mạng giả trước khi dùng nó để kiểm Raft: nếu mạng giả sai thì mọi test Raft
// đều vô nghĩa. Chạy: go test -v ./dist/raft/memnet/

import (
	"errors"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// mkNet dựng mạng có các node rỗng (term 0). RequestVote term 1 tới node nào cũng
// cần node đó trả lời, nên test cũng cần HandleRequestVote. Ở đây chỉ kiểm đường
// đi: tới được hay ErrUnreachable.
func mkNet(t *testing.T, ids ...string) *Network {
	t.Helper()
	net := New(1)
	for _, id := range ids {
		nd, err := raft.NewNode(raft.Config{ID: id}, net.Transport(id), raft.NewMemStorage(), nil)
		if err != nil {
			t.Fatal(err)
		}
		net.Register(id, nd)
	}
	return net
}

func reach(net *Network, from, to string) error {
	_, err := net.Transport(from).RequestVote(to, raft.RequestVoteArgs{Term: 1, CandidateID: from})
	return err
}

func TestDeliverAndCrash(t *testing.T) {
	todotest.Requires(t, "dist/raft/memnet:Network.deliver")
	net := mkNet(t, "a", "b")
	if err := reach(net, "a", "b"); err != nil {
		t.Fatalf("mạng lành, a → b phải tới: %v", err)
	}
	if net.Delivered == 0 {
		t.Fatal("Delivered phải đếm RPC đã giao")
	}
	net.Crash("b")
	if err := reach(net, "a", "b"); !errors.Is(err, ErrUnreachable) {
		t.Fatalf("b sập: muốn ErrUnreachable, được %v", err)
	}
	if err := reach(net, "b", "a"); !errors.Is(err, ErrUnreachable) {
		t.Fatalf("b sập thì cũng không gửi đi được: muốn ErrUnreachable, được %v", err)
	}
	net.Restart("b")
	if err := reach(net, "a", "b"); err != nil {
		t.Fatalf("b sống lại: %v", err)
	}
	if err := reach(net, "a", "zz"); !errors.Is(err, ErrUnreachable) {
		t.Fatalf("node chưa đăng ký: muốn ErrUnreachable, được %v", err)
	}
}

func TestPartitionBlocks(t *testing.T) {
	todotest.Requires(t, "dist/raft/memnet:Network.deliver", "dist/raft/memnet:Network.Partition")
	net := mkNet(t, "a", "b", "c")
	net.Partition([]string{"a"}, []string{"b", "c"})
	if err := reach(net, "a", "b"); !errors.Is(err, ErrUnreachable) {
		t.Fatalf("a và b khác nhóm, phải ErrUnreachable, được %v", err)
	}
	if err := reach(net, "b", "c"); err != nil {
		t.Fatalf("b và c cùng nhóm phải tới: %v", err)
	}
	net.Heal()
	if err := reach(net, "a", "b"); err != nil {
		t.Fatalf("Heal xong a → b phải tới: %v", err)
	}
}

func TestDropAll(t *testing.T) {
	todotest.Requires(t, "dist/raft/memnet:Network.deliver")
	net := mkNet(t, "a", "b")
	net.DropRate = 1
	for i := 0; i < 20; i++ {
		if err := reach(net, "a", "b"); !errors.Is(err, ErrUnreachable) {
			t.Fatalf("DropRate = 1 phải rớt mọi RPC, lần %d được %v", i, err)
		}
	}
}

func TestDelayBounded(t *testing.T) {
	todotest.Requires(t, "dist/raft/memnet:Network.deliver")
	net := mkNet(t, "a", "b")
	net.MaxDelay = 20 * time.Millisecond
	start := time.Now()
	for i := 0; i < 10; i++ {
		_ = reach(net, "a", "b")
	}
	// Mỗi chiều trễ tối đa 20 ms → 10 RPC không thể quá 10 × 2 × 20 ms (cộng dư).
	if d := time.Since(start); d > 600*time.Millisecond {
		t.Fatalf("10 RPC mất %v, trễ vượt MaxDelay", d)
	}
}
