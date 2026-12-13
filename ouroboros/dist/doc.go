// Package dist là ouro-dist (Phase 5): đồng thuận Raft, phát hiện máy chết kiểu
// SWIM, và bọc ouro-store sau Raft log để có store 3 node.
//
//	client ─▶ leader ─AppendEntries─▶ follower 1
//	            │      ─AppendEntries─▶ follower 2
//	            │  đa số ack → commit → apply vào FSM (store.KV)
//	            ▼
//	         trả lời client
//
// Thư mục con:
//   - raft/    thuật toán Raft (bầu leader, nhân bản log, snapshot)
//   - gossip/  danh sách thành viên và phát hiện máy chết (SWIM)
//
// Luật SPEC: đọc Distributed Services with Go và gõ thử ở scratch/ (không commit);
// code ở đây viết lại từ đầu với sách ĐÓNG.
//
// CÂU HỎI CẤP MODULE (dễ → khó):
//
//  1. [luồng] Cụm 3 node chịu được mấy node chết? Cụm 4 node thì sao — vì sao số
//     node chẵn không đáng?
//     Đáp:
//  2. [bug] Mạng chia đôi: leader cũ ở phía thiểu số vẫn nhận Put. Các Put đó đi
//     đâu khi mạng nối lại? Client của chúng đã được trả "OK" chưa?
//     Đáp:
//  3. [phương pháp] Đọc từ leader có chắc linearizable không? (leader cũ chưa biết
//     mình bị thay — đọc về ReadIndex/lease trong luận án Raft §6.4)
//     Đáp:
//  4. [phương pháp] Kiểm tính nhất quán kiểu Jepsen: ghi lịch sử thao tác, chèn lỗi
//     mạng ngẫu nhiên, rồi kiểm lịch sử bằng gì? (Porcupine cho Go)
//     Đáp:
package dist
