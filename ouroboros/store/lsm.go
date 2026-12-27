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
//
// Đọc:
//   - Database Internals (Petrov), Ch7 “Log-Structured Storage”, mục LSM Trees
//     › LSM Tree Structure → memtable trong RAM, đầy thì xả thành bảng bất biến
//     trên đĩa.
//   - Database Internals (Petrov), Ch7, mục Implementation Details › Sorted
//     String Tables → bố cục SSTable: khối dữ liệu, chỉ mục, footer.
//   - DDIA (Kleppmann), Ch3 “Storage and Retrieval”, mục SSTables and LSM-Trees
//     → memtable, xả SSTable, trộn và compaction.
func OpenLSM(dir string, opts Options) (*LSM, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Insert ghi vào memtable; memtable vượt ngưỡng thì flush.
//
// TODO(Quân): Insert / Remove (Remove = Insert một tombstone)
//
// Đọc:
//   - Database Internals (Petrov), Ch7 “Log-Structured Storage”, mục LSM Trees
//     › LSM Tree Structure → memtable trong RAM, đầy thì xả thành bảng bất biến
//     trên đĩa.
//   - Database Internals (Petrov), Ch7, mục Implementation Details › Skiplist →
//     cấu trúc sắp xếp thường dùng cho memtable.
//   - DDIA (Kleppmann), Ch3 “Storage and Retrieval”, mục SSTables and LSM-Trees
//     → memtable, xả SSTable, trộn và compaction.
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

// Remove xóa một khóa bằng cách ghi tombstone vào memtable. Xem ghi chú chung ở
// Insert.
//
// Đọc:
//   - Database Internals (Petrov), Ch7, mục Updates and Deletes → xóa là ghi
//     tombstone, dữ liệu thật chỉ mất khi compaction.
func (l *LSM) Remove(key []byte) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Lookup tìm memtable → SSTable mới tới cũ.
//
// TODO(Quân): Lookup
//
// Đọc:
//   - Database Internals (Petrov), Ch7, mục LSM Tree Lookups → đọc từ memtable
//     rồi từ bảng mới nhất đến cũ nhất, bản mới thắng.
//   - Database Internals (Petrov), Ch7, mục Implementation Details › Bloom
//     Filters → bỏ qua bảng chắc chắn không chứa khóa, chấp nhận dương tính
//     giả.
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
//
// Đọc:
//   - Database Internals (Petrov), Ch7, mục Merge-Iteration và Reconciliation →
//     trộn nhiều nguồn đã sắp xếp bằng heap, gộp các phiên bản cùng khóa.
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
// Đọc:
//   - Database Internals (Petrov), Ch7, mục Maintenance in LSM Trees →
//     compaction theo tầng (leveled) hay theo kích thước (size-tiered).
//   - Database Internals (Petrov), Ch7, mục Read, Write, and Space
//     Amplification và RUM Conjecture → không tối ưu được cả đọc, ghi và chỗ
//     chứa cùng lúc.
//   - DDIA (Kleppmann), Ch3, mục Comparing B-Trees and LSM-Trees → khuếch đại
//     ghi và thông lượng của hai cách.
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
