package store

import (
	"errors"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// ErrPageFull: trang không đủ chỗ kể cả sau Compact, BTree phải split.
var ErrPageFull = errors.New("store: trang đầy")

// PageID đánh số trang trong file data.db. Trang 0 dành cho header của file.
type PageID uint32

// Page là một slotted page. Bố cục gợi ý (DB Internals Ch3):
//
//	┌────────────────────── header ─────────────────────┐
//	│ crc32 │ pageLSN │ kind(lá/trong) │ nSlots │ freeLo │ freeHi │
//	├──────────────────────────────────────────────────────────────┤
//	│ slot[0] slot[1] ... →            (mỗi slot: offset 2B, len 2B)│
//	│                 vùng trống                                    │
//	│                   ← ... cell[1] cell[0]  (cell: klen, vlen, k, v)│
//	└──────────────────────────────────────────────────────────────┘
//	Slot mọc từ trên xuống, cell mọc từ dưới lên, gặp nhau là đầy.
type Page struct {
	ID    PageID
	Data  []byte // đúng PageSize byte
	Dirty bool
	pin   int // số người đang dùng; >0 thì buffer pool không được đá ra
}

// InsertCell chèn cặp (key, val) vào trang tại vị trí slot idx (giữ thứ tự key).
//
// TODO(Quân): InsertCell
//
// Làm gì: kiểm còn đủ chỗ (4 byte slot + kích thước cell); nếu thiếu nhưng tổng
// chỗ trống (kể cả lỗ do xóa) đủ thì gọi Compact rồi thử lại; ghi cell vào đáy vùng
// trống, dời mảng slot từ idx sang phải 1 ô, ghi slot mới, cập nhật header, Dirty=true.
//
// Nhận: idx (vị trí slot, do BTree tìm bằng nhị phân), key, val.
// Trả: ErrPageFull nếu không đủ chỗ kể cả sau Compact → BTree sẽ split trang.
//
// Luồng: BTree.Insert() → tìm trang lá → Page.SearchSlot() → InsertCell() →
// (ErrPageFull) → BTree.split().
//
// Lỗi phải bắt: tràn số khi cộng offset uint16; cell lớn hơn nửa trang (cần
// overflow page — tạm thời từ chối bằng lỗi rõ ràng); idx ngoài [0, nSlots].
//
// Hiệu năng: dời slot bằng copy() (memmove), O(nSlots). Đo BenchmarkInsertCell:
// trang 4 KB, key 16 B, value 100 B — mục tiêu < 200 ns/lần.
//
// Đọc: DB Internals Ch3 (Slotted pages, Cell layout), Ch4 (Binary search trong
// trang), CSAPP Ch6 (vì sao dồn dữ liệu vào một khối liền nhau lại nhanh).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao slot giữ thứ tự key mà cell thì không cần?
//     Đáp:
//  2. [bug] Xóa cell giữa trang để lại một "lỗ". Không Compact thì sau nhiều lần
//     xóa/chèn chuyện gì xảy ra với freeLo/freeHi?
//     Đáp:
//  3. [phương pháp] Offset 2 byte giới hạn trang tối đa bao nhiêu? Muốn trang 64 KB
//     thì đổi gì?
//     Đáp:
func (p *Page) InsertCell(idx int, key, val []byte) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// SearchSlot tìm nhị phân vị trí của key trong mảng slot.
//
// TODO(Quân): SearchSlot
//
// Làm gì: tìm nhị phân trên slot (so sánh bytes.Compare với key của từng cell).
// Trả (idx, true) nếu thấy; (idx chèn, false) nếu không.
//
// Đọc: DB Internals Ch4 (Binary search, Indirection pointers).
//
// Câu hỏi:
//  1. [bug] Lỗi "off-by-one" kinh điển của tìm nhị phân: (lo+hi)/2 tràn số khi nào
//     (gợi ý: Go int 64 bit — có còn lo không)? Trả idx chèn sai lệch 1 thì B-Tree hỏng ra sao?
//     Đáp:
//  2. [phương pháp] Lưu prefix 4 byte của key ngay trong slot để so sánh không cần
//     nhảy tới cell — được gì về cache miss? Đo bằng perf stat -e cache-misses.
//     Đáp:
func (p *Page) SearchSlot(key []byte) (int, bool) {
	return 0, false // TODO(Quân)
}

// Cell đọc cặp key/value ở slot idx (slice trỏ thẳng vào p.Data, không copy).
//
// TODO(Quân): Cell
//
// Câu hỏi:
//  1. [bug] Trả slice trỏ vào p.Data rồi người gọi giữ slice sau khi Unpin trang.
//     Trang bị đá ra, nạp trang khác vào cùng frame — người gọi đọc phải gì?
//     Store.Get phải copy ở đâu?
//     Đáp:
func (p *Page) Cell(idx int) (key, val []byte, err error) {
	return nil, nil, todo.ErrNotImplemented // TODO(Quân)
}

// DeleteCell gỡ slot idx (cell để lại lỗ, Compact dọn sau).
//
// TODO(Quân): DeleteCell
func (p *Page) DeleteCell(idx int) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Compact dồn mọi cell còn sống xuống đáy trang, xóa lỗ (defragmentation).
//
// TODO(Quân): Compact
//
// Làm gì: copy các cell sống sang trang tạm theo thứ tự slot, ghi lại offset, copy
// trang tạm về. Dùng một trang tạm tái sử dụng (sync.Pool) để không cấp phát.
//
// Câu hỏi:
//  1. [phương pháp] Compact mỗi lần xóa hay chỉ khi InsertCell thiếu chỗ? Đo cả hai.
//     Đáp:
func (p *Page) Compact() {
	// TODO(Quân)
}

// SealChecksum tính CRC32 trên trang (trừ 4 byte đầu) và ghi vào header,
// gọi ngay trước khi ghi trang xuống đĩa. VerifyChecksum kiểm khi đọc lên.
//
// TODO(Quân): SealChecksum / VerifyChecksum
//
// Câu hỏi:
//  1. [bug] Đĩa ghi được 2 KB đầu của trang 4 KB thì mất điện (torn page). CRC
//     phát hiện được không? Phát hiện rồi thì sửa bằng gì? (gợi ý: WAL, hoặc
//     full-page write của Postgres — Rogov Part II)
//     Đáp:
func (p *Page) SealChecksum() {
	// TODO(Quân)
}

func (p *Page) VerifyChecksum() error {
	return todo.ErrNotImplemented // TODO(Quân)
}
