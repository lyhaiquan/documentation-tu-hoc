package store

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// BTree là B+-Tree trên các trang của BufferPool: trang trong (internal) chứa
// (key tách, PageID con), trang lá chứa (key, value) và con trỏ sang lá kế bên
// để Scan đi ngang không cần quay lên gốc.
type BTree struct {
	pool *BufferPool
	root PageID
}

var _ index = (*BTree)(nil)

// OpenBTree đọc PageID gốc từ trang 0 (header file); file mới thì tạo một lá rỗng làm gốc.
//
// TODO(Quân): OpenBTree
func OpenBTree(pool *BufferPool) (*BTree, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Lookup tìm key: đi từ gốc xuống lá, mỗi tầng một SearchSlot.
//
// TODO(Quân): Lookup
//
// Làm gì: id=root; lặp: Fetch(id) → nếu lá: SearchSlot, thấy thì COPY value ra,
// Unpin, trả; không thì ErrNotFound. Nếu trang trong: chọn con theo SearchSlot,
// Unpin trang hiện tại, id=con.
//
// Lỗi phải bắt: quên Unpin trên MỌI nhánh trả về (kể cả nhánh lỗi) → rò pin, pool
// cạn frame sau vài nghìn lần gọi. Dùng defer cẩn thận trong vòng lặp (defer chạy
// cuối HÀM, không cuối vòng).
//
// Hiệu năng: chiều cao cây h = log_fanout(N). 10 triệu key, fanout ~200 → h ≈ 3–4.
// Mỗi Lookup ≈ h lần Fetch. Đo BenchmarkGet với cache ấm và cache lạnh.
//
// Đọc: DB Internals Ch2 (B-Tree basics, lookup), Ch4 (Implementing B-Trees),
// OSTEP Ch26–28 nếu làm latch crabbing ở Phase 2.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Với 10 triệu key, mỗi Lookup chạm bao nhiêu trang? Trang nào gần như
//     luôn nằm trong buffer pool?
//     Đáp:
//  2. [bug] Viết `defer bp.Unpin(p)` bên trong vòng for đi xuống cây thì chuyện gì
//     xảy ra với số pin khi cây cao 4?
//     Đáp:
//  3. [phương pháp] Phase 2 cho nhiều reader + một writer dùng latch từng trang.
//     "Latch crabbing" là gì, vì sao giữ latch cha cho tới khi chắc con không split?
//     Đáp:
func (t *BTree) Lookup(key []byte) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Insert chèn hoặc ghi đè key.
//
// TODO(Quân): Insert
//
// Làm gì: đi xuống lá như Lookup nhưng nhớ đường đi (stack PageID cha). Lá có key
// thì thay value; không thì InsertCell. ErrPageFull → split(lá) → đẩy key tách lên
// cha → cha đầy thì split tiếp → tới gốc thì tạo gốc mới (cây cao thêm 1).
//
// Luồng: Store.Put() → [WAL xong] → Insert() → descend() → InsertCell()
// → (đầy) split() → insertIntoParent() → (gốc đầy) newRoot().
//
// Lỗi phải bắt: key đã có và value mới dài hơn (xóa cũ rồi chèn, có thể gây split);
// split giữa chừng gặp lỗi I/O → cây ở trạng thái nửa vời (WAL phải cứu được);
// cập nhật root trong header trang 0.
//
// Hiệu năng: chèn tuần tự luôn split lá phải nhất → lá chỉ đầy 50%. Mẹo "split
// lệch phải" khi chèn ở cuối (Postgres làm thế, DB Internals Ch6 phần B+-Tree
// right-only appends). Đo kích thước file sau 1 triệu key tuần tự vs ngẫu nhiên.
//
// Đọc: DB Internals Ch2 (node splits), Ch4 (propagating splits, rebalancing),
// Ch6 (B-Tree variants: copy-on-write, lazy, Bw-Tree — đọc để biết, chưa làm).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vẽ cây trước và sau khi chèn làm split cả lá lẫn gốc.
//     Đáp:
//  2. [bug] Split lá xong quên cập nhật con trỏ "lá kế bên" → Scan sai ở đâu?
//     Đáp:
//  3. [bug] Key tách đẩy lên cha là key đầu của lá phải hay key cuối của lá trái?
//     Chọn sai thì Lookup sai với đúng key nào?
//     Đáp:
//  4. [phương pháp] Kiểm tra bất biến cây sau mỗi thao tác trong test (mọi lá cùng
//     độ sâu, key trong mỗi trang tăng dần, key con nằm giữa hai key tách của cha).
//     Viết hàm checkInvariants() và chạy nó trong test 100k thao tác ngẫu nhiên.
//     Đáp:
func (t *BTree) Insert(key, val []byte) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// split tách trang đầy làm hai, trả key tách và PageID trang phải mới.
//
// TODO(Quân): split
func (t *BTree) split(p *Page) (sepKey []byte, right PageID, err error) {
	return nil, 0, todo.ErrNotImplemented // TODO(Quân)
}

// Remove xóa key. Bản đầu có thể KHÔNG merge trang thiếu (lazy delete) — ghi rõ
// trong docs/ là chọn vậy và đo hậu quả.
//
// TODO(Quân): Remove
//
// Câu hỏi:
//  1. [phương pháp] Không merge thì sau khi xóa 90% key, file và chiều cao cây ra
//     sao? Khi nào đáng làm merge/rebalance (DB Internals Ch4)?
//     Đáp:
func (t *BTree) Remove(key []byte) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Range trả iterator đi ngang các lá từ from tới trước to.
//
// TODO(Quân): Range (và kiểu btreeIter cài Iterator)
//
// Câu hỏi:
//  1. [bug] Iterator giữ pin một lá trong khi người gọi chậm rãi xử lý → writer
//     muốn split đúng lá đó thì sao? Phase 2 xử lý thế nào?
//     Đáp:
func (t *BTree) Range(from, to []byte) (Iterator, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Close đóng buffer pool bên dưới.
func (t *BTree) Close() error { return t.pool.Close() }
