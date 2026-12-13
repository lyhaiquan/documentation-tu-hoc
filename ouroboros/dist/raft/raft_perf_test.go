package raft_test

// Ngưỡng hiệu năng của Raft. Chỉ chạy khi OURO_PERF=1 (make perf). Cụm 3 node trên
// memnet (không có mạng thật, không fsync), nên số đo là trần của chính thuật toán:
// mỗi Propose cần một vòng AppendEntries tới đa số rồi chờ apply.
//
// Đọc:
//   - Raft (Ongaro, Ousterhout), §5.3 Log replication → một lệnh commit sau một
//     vòng gửi tới đa số; batching nhiều lệnh vào một AppendEntries.
//   - DDIA (Kleppmann), Ch9 “Consistency and Consensus”, mục Fault-Tolerant
//     Consensus › Limitations of consensus → đồng thuận tốn một vòng mạng cho mỗi
//     quyết định.

import (
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft/rafttest"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/perf"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// TestRaftPerfCommit: 8 goroutine cùng Propose vào leader.
func TestRaftPerfCommit(t *testing.T) {
	perf.Skip(t)
	todotest.Requires(t, agreeFuncs...)
	c := rafttest.New(t, 3, rafttest.Options{Seed: 99})
	leader := c.CheckOneLeader()
	r := perf.Measure(5000, 8, func(i int) error {
		_, err := c.Propose(leader, put("p", "v"), 2*time.Second)
		return err
	})
	perf.Check(t, "raft_commit", r, 100*time.Millisecond, 500)
}
