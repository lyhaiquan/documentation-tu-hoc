package raft

import "testing"

// Gợi ý bộ test (viết dần, mỗi cái là một mục "Xong khi" của SPEC):
//   - TestInitialElection: 3 node, sau 1 s có đúng một leader.
//   - TestReElection: ngắt leader, có leader mới < 1 s, term tăng.
//   - TestFigure8: tái hiện Hình 8, kiểm entry đã commit không bao giờ mất.
//   - TestUnreliableNetwork: transport rớt 10% và đảo thứ tự gói, 1000 lệnh.
//
// Mạng giả có thể chèn lỗi: dist/raft/memnet. Storage cho test: NewMemStorage().
func TestInitialElection(t *testing.T) {
	t.Skip("TODO(Quân): cần memnet.Network và MemStorage viết xong trước")
}
