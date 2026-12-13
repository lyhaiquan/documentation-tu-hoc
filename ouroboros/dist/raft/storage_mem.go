package raft

import (
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// MemStorage giữ mọi thứ trong RAM, cho test. Mất hết khi tiến trình chết — test
// "khởi động lại node" thì giữ lại con trỏ MemStorage và tạo Node mới với nó.
//
// Gợi ý cấu trúc: log []Entry với log[0] là entry giả mang (snap.LastIndex,
// snap.LastTerm) — mẹo của etcd/raft giúp PrevLogTerm ở biên snapshot khỏi trường
// hợp đặc biệt. Index của log[i] = snap.LastIndex + i.
//
// Câu hỏi cấp kiểu:
//  1. [luồng] Với mẹo log[0] giả, FirstIndex và LastIndex tính thế nào?
//     Đáp:
//  2. [bug] Entry trả Entry theo giá trị nhưng Cmd là slice → người gọi sửa Cmd
//     làm hỏng log. Có cần chép không?
//     Đáp:
type MemStorage struct {
	mu       sync.Mutex
	term     uint64
	votedFor string
	log      []Entry
	snap     Snapshot
}

var _ Storage = (*MemStorage)(nil)

// NewMemStorage viết sẵn.
func NewMemStorage() *MemStorage { return &MemStorage{log: []Entry{{}}} }

// SaveState / LoadState viết sẵn (chỉ là gán biến).
func (m *MemStorage) SaveState(term uint64, votedFor string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.term, m.votedFor = term, votedFor
	return nil
}

func (m *MemStorage) LoadState() (uint64, string, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.term, m.votedFor, nil
}

// TODO(Quân): Append — entries phải nối tiếp đúng LastIndex+1, không thì lỗi.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.1 Raft basics và
//     Hình 2 → ba vai trò, term, hai RPC.
//   - Learning Go 2e (Bodner), Ch3 “Composite Types”, mục Slices (append,
//     Slicing Slices) → slice chia chung mảng nền, cắt xong vẫn giữ bộ nhớ.
func (m *MemStorage) Append(entries []Entry) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): Entry — index < snap.LastIndex → ErrCompacted; index == snap.LastIndex
// → entry giả log[0] = {Index: snap.LastIndex, Term: snap.LastTerm} (Entry(0) của log
// mới là {0, 0}, nhờ vậy PrevLogTerm ở biên snapshot không cần trường hợp riêng);
// > LastIndex → lỗi.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Learning Go 2e (Bodner), Ch9 “Errors”, mục Sentinel Errors và Wrapping
//     Errors → errors.Is và lỗi mẫu như ErrCompacted.
func (m *MemStorage) Entry(index uint64) (Entry, error) {
	return Entry{}, todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): FirstIndex / LastIndex
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
func (m *MemStorage) FirstIndex() uint64 {
	return 0 // TODO(Quân)
}

// LastIndex trả chỉ số mục cuối cùng trong log (tính cả phần đã nén vào
// snapshot). Xem ghi chú chung ở FirstIndex.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.1 Raft basics và
//     Hình 2 → ba vai trò, term, hai RPC.
func (m *MemStorage) LastIndex() uint64 {
	return 0 // TODO(Quân)
}

// TODO(Quân): TruncateFrom — không được cắt vào phần đã snapshot.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.3 Log
//     replication, Hình 2 (AppendEntries RPC) và Hình 7 → kiểm prevLogIndex,
//     prevLogTerm; xóa đoạn xung đột rồi nối.
//   - Learning Go 2e (Bodner), Ch3 “Composite Types”, mục Slices (append,
//     Slicing Slices) → slice chia chung mảng nền, cắt xong vẫn giữ bộ nhớ.
func (m *MemStorage) TruncateFrom(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): CompactTo — giữ entry ở index làm log[0] giả (xem chú thích kiểu).
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Learning Go 2e (Bodner), Ch3 “Composite Types”, mục Slices (append,
//     Slicing Slices) → slice chia chung mảng nền, cắt xong vẫn giữ bộ nhớ.
func (m *MemStorage) CompactTo(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): SaveSnapshot / LoadSnapshot
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
func (m *MemStorage) SaveSnapshot(s Snapshot) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// LoadSnapshot trả snapshot đã lưu gần nhất. Cặp với SaveSnapshot, xem ghi chú
// chung ở đó.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 và Hình 13
//     (InstallSnapshot RPC) → leader gửi snapshot cho follower tụt quá xa.
func (m *MemStorage) LoadSnapshot() (Snapshot, error) {
	return Snapshot{}, todo.ErrNotImplemented // TODO(Quân)
}
