package raft

// sendSnapshot: leader gửi snapshot cho một follower bị tụt quá xa.
//
// TODO(Quân): sendSnapshot
//
// Làm gì: trong broadcastAppend, nếu nextIndex[peer] < st.FirstIndex() (entry cần
// gửi đã bị cắt, st.Entry trả ErrCompacted) thì gọi hàm này thay vì AppendEntries.
// Dưới khóa: LoadSnapshot, chép term hiện tại; NHẢ KHÓA; gọi tr.InstallSnapshot;
// lấy lại khóa: reply.Term > currentTerm → về Follower; không thì
// matchIndex[peer] = nextIndex[peer]-1 = snap.LastIndex.
//
// Luồng: leader.TakeSnapshot (cắt log) ─▶ follower chết 10 phút sống lại ─▶
// broadcastAppend thấy ErrCompacted ─▶ đây ─▶ follower.HandleInstallSnapshot ─▶
// FSM.Restore ─▶ AppendEntries tiếp từ LastIndex+1.
//
// Lỗi phải bắt: snapshot lớn (vài trăm MB) gửi một lần → timeout transport, gửi lại
// từ đầu mãi (chia khúc theo offset như Hình 13); đang gửi thì leader chụp snapshot
// mới → gửi bản cũ vẫn đúng không?; giữ khóa khi gọi RPC (deadlock, như Run).
//
// Hiệu năng: đo thời gian một node trống bắt kịp cụm có 1 triệu entry: chỉ log
// (không snapshot) so với snapshot + phần log sau. SPEC: bắt kịp tự động.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 và Hình 13
//     (InstallSnapshot RPC) → leader gửi snapshot cho follower tụt quá xa.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Distributed Services with Go (Jeffery), Ch8, mục Implement Raft in Our
//     Service → gắn Raft vào dịch vụ log, lưu log và snapshot.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Khi nào leader gửi snapshot thay vì log? Viết điều kiện bằng
//     nextIndex, FirstIndex.
//     Đáp:
//  2. [bug] Follower nhận snapshot có LastIndex = 100 trong khi log của nó đã có tới
//     150 với term khớp ở 100. Xóa hết log rồi Restore có đúng không? (§7 đoạn cuối)
//     Đáp:
//  3. [phương pháp] Viết test: 3 node, chụp snapshot ở leader sau 500 lệnh, ngắt một
//     follower khi nó mới ở index 10, nối lại → kiểm FSM của nó giống leader.
//     Đáp:
func (n *Node) sendSnapshot(peer string) {
	// TODO(Quân)
}

// HandleInstallSnapshot là phía follower của InstallSnapshot RPC.
//
// TODO(Quân): HandleInstallSnapshot
//
// Làm gì: args.Term < currentTerm → trả ngay; cập nhật term, về Follower, đặt lại
// election timer (đây cũng là tin từ leader); snapshot cũ hơn cái đang có → bỏ
// qua; SaveSnapshot TRƯỚC, rồi giữ phần log sau LastIndex nếu term khớp, không thì
// xóa hết; fsm.Restore; lastApplied = commitIndex = LastIndex.
//
// Lỗi phải bắt: Restore xong rồi mới SaveSnapshot, crash ở giữa → khởi động lại
// với FSM cũ và log đã mất; quên đặt lại election timer → follower nhận snapshot
// lâu tự bầu cử, quấy rối cụm.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 và Hình 13
//     (InstallSnapshot RPC) → leader gửi snapshot cho follower tụt quá xa.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.5 Follower and
//     candidate crashes → lưu currentTerm, votedFor, log trước khi trả lời RPC.
//
// Câu hỏi:
//  1. [bug] Thứ tự đúng giữa SaveSnapshot, CompactTo và FSM.Restore là gì để crash ở
//     bất kỳ đâu cũng khởi động lại được?
//     Đáp:
func (n *Node) HandleInstallSnapshot(args InstallSnapshotArgs) InstallSnapshotReply {
	return InstallSnapshotReply{} // TODO(Quân)
}
