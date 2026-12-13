package memnet

import (
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Kiểm mạng giả trước khi dùng nó để kiểm Raft.
func TestPartitionBlocks(t *testing.T) {
	net := New(1)
	cfg := raft.Config{ID: "b"}
	nb, err := raft.NewNode(cfg, net.Transport("b"), raft.NewMemStorage(), nil)
	if err != nil {
		t.Fatal(err)
	}
	net.Register("b", nb)
	net.Partition([]string{"a"}, []string{"b"})
	_, err = net.Transport("a").RequestVote("b", raft.RequestVoteArgs{Term: 1, CandidateID: "a"})
	todo.SkipIfNotImpl(t, err)
	if err != ErrUnreachable {
		t.Fatalf("a và b khác nhóm, phải ErrUnreachable, được %v", err)
	}
}
