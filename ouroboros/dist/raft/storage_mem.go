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
func (m *MemStorage) Append(entries []Entry) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): Entry — index <= snap.LastIndex → ErrCompacted; > LastIndex → lỗi.
func (m *MemStorage) Entry(index uint64) (Entry, error) {
	return Entry{}, todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): FirstIndex / LastIndex
func (m *MemStorage) FirstIndex() uint64 {
	return 0 // TODO(Quân)
}
func (m *MemStorage) LastIndex() uint64 {
	return 0 // TODO(Quân)
}

// TODO(Quân): TruncateFrom — không được cắt vào phần đã snapshot.
func (m *MemStorage) TruncateFrom(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): CompactTo — giữ entry ở index làm log[0] giả (xem chú thích kiểu).
func (m *MemStorage) CompactTo(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): SaveSnapshot / LoadSnapshot
func (m *MemStorage) SaveSnapshot(s Snapshot) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
func (m *MemStorage) LoadSnapshot() (Snapshot, error) {
	return Snapshot{}, todo.ErrNotImplemented // TODO(Quân)
}
