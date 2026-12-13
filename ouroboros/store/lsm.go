package store

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// LSM là engine thứ hai, giữ để benchmark đối đầu với BTree (SPEC Phase 1).
//
//	Put → memtable (RAM, có thứ tự) ──đầy──▶ flush ra SSTable L0 (bất biến)
//	                                         │
//	                         compaction gộp L0→L1→... bỏ bản cũ và tombstone
//	Get → memtable → các SSTable mới→cũ (bloom filter để bỏ qua nhanh)
type LSM struct {
	dir    string
	mem    *memtable
	tables []*sstable // mới nhất ở đầu
	opts   Options
}

var _ index = (*LSM)(nil)

type memtable struct{} // TODO(Quân): skip list hoặc cây cân bằng; ghi rõ lý do chọn
type sstable struct{}  // TODO(Quân): data block + index block + bloom + footer

// OpenLSM liệt kê các SSTable trong dir, mở chúng theo thứ tự.
//
// TODO(Quân): OpenLSM
func OpenLSM(dir string, opts Options) (*LSM, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Insert ghi vào memtable; memtable vượt ngưỡng thì flush.
//
// TODO(Quân): Insert / Remove (Remove = Insert một tombstone)
//
// Đọc: DB Internals Ch7 (LSM Trees: memtable, SSTable, tombstones), DDIA Ch3
// (SSTables and LSM-Trees).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao xóa trong LSM lại là GHI thêm? Tombstone bị bỏ khi nào?
//     Đáp:
//  2. [bug] Đang flush memtable cũ ra đĩa thì Put mới tới — ghi vào đâu? Get lúc
//     đó phải nhìn mấy memtable?
//     Đáp:
//  3. [phương pháp] Memtable là skip list hay B-Tree trong RAM? Skip list dễ làm
//     lock-free hơn — có cần không khi Store đã có mu?
//     Đáp:
func (l *LSM) Insert(key, val []byte) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

func (l *LSM) Remove(key []byte) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Lookup tìm memtable → SSTable mới tới cũ.
//
// TODO(Quân): Lookup
//
// Câu hỏi:
//  1. [phương pháp] Bloom filter 10 bit/key cho tỉ lệ dương tính giả ~1%. Tính số
//     lần đọc đĩa trung bình cho key KHÔNG tồn tại khi có 10 SSTable, có và không có bloom.
//     Đáp:
func (l *LSM) Lookup(key []byte) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Range gộp (merge) iterator của memtable và mọi SSTable, bản mới thắng.
//
// TODO(Quân): Range — dùng container/heap cho k-way merge.
func (l *LSM) Range(from, to []byte) (Iterator, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// compact gộp các SSTable theo chiến lược leveled hoặc size-tiered.
//
// TODO(Quân): compact
//
// Hiệu năng: đo write amplification = byte ghi ra đĩa / byte người dùng Put.
// Leveled thường 10–30x, size-tiered thấp hơn nhưng tốn chỗ hơn. Đo cả hai.
//
// Câu hỏi:
//  1. [bug] Compaction xong, xóa SSTable cũ TRƯỚC khi ghi xong và fsync bảng mới
//     (cùng file MANIFEST) → crash ở giữa mất gì?
//     Đáp:
//  2. [phương pháp] Read/write/space amplification: không thể tối ưu cả ba
//     (RUM conjecture). Engine bạn ưu tiên cái nào, vì sao?
//     Đáp:
func (l *LSM) compact() error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Close flush memtable và đóng các file.
func (l *LSM) Close() error { return nil }
