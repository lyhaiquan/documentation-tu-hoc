package raft

import "testing"

// Gợi ý bộ test (viết dần, mỗi cái là một mục "Xong khi" của SPEC):
//   - TestInitialElection: 3 node, sau 1 s có đúng một leader.
//   - TestReElection: ngắt leader, có leader mới < 1 s, term tăng.
//   - TestFigure8: tái hiện Hình 8, kiểm entry đã commit không bao giờ mất.
//   - TestUnreliableNetwork: transport rớt 10% và đảo thứ tự gói, 1000 lệnh.
//
// Cần một transport trong bộ nhớ có thể chèn lỗi: viết ở memtransport_test.go.
func TestInitialElection(t *testing.T) {
	t.Skip("TODO(Quân): cần memTransport và memStorage trước")
}
