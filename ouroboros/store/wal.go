package store

import (
	"os"
	"sync"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Op là loại thao tác trong một bản ghi WAL.
type Op uint8

const (
	OpPut    Op = 1
	OpDelete Op = 2
)

// LSN (log sequence number) là vị trí byte của bản ghi trong file WAL.
type LSN int64

// Record là một bản ghi logic. Định dạng trên đĩa do Quân thiết kế trong
// encodeRecord; gợi ý tối thiểu:
//
//	┌──────────┬────────┬────┬─────────┬─────────┬─────┬───────┐
//	│ crc32 4B │ len 4B │op 1│ klen 4B │ vlen 4B │ key │ value │
//	└──────────┴────────┴────┴─────────┴─────────┴─────┴───────┘
//	crc32 tính trên mọi byte phía sau nó.
type Record struct {
	LSN   LSN
	Op    Op
	Key   []byte
	Value []byte
}

// WAL là file log chỉ ghi nối đuôi (append-only).
type WAL struct {
	mu      sync.Mutex
	f       *os.File
	opts    Options
	nextLSN LSN    // vị trí sẽ ghi bản ghi kế tiếp
	synced  LSN    // mọi bản ghi < synced đã fsync xong
	pending int    // số bản ghi đã write() nhưng chưa fsync
	buf     []byte // bộ đệm gom bản ghi trước khi write()
}

// OpenWAL mở file log, tìm cuối hợp lệ của log, đặt nextLSN.
//
// TODO(Quân): OpenWAL
//
// Làm gì: mở (O_CREAT|O_RDWR|O_APPEND hoặc tự quản offset) file WAL, quét từ đầu
// để tìm bản ghi hợp lệ cuối cùng, cắt (truncate) phần đuôi hỏng, đặt nextLSN.
//
// Nhận: path của file log, opts. Trả: *WAL sẵn sàng ghi, hoặc lỗi.
//
// Luồng: Open() → OpenWAL() → (quét) decodeRecord() lặp tới khi hết file hoặc gặp
// CRC sai → Truncate(offset cuối hợp lệ) → trả *WAL. Sau đó Open() gọi Recover().
//
// Lỗi phải bắt: file không tồn tại (tạo mới), không có quyền, đuôi file bị ghi dở
// (len vượt quá kích thước file, CRC sai) — đây KHÔNG phải lỗi, là trạng thái bình
// thường sau crash, phải cắt bỏ chứ không trả lỗi.
//
// Hiệu năng: quét tuần tự một lần, O(kích thước log). Mục tiêu: mở log 1 GB dưới 3 s
// trên SSD. Đo bằng BenchmarkOpenWAL với log sinh sẵn.
//
// Đọc: DB Internals Ch5 (Recovery: log semantics), TLPI Ch4–5 (open, flags,
// O_APPEND), TLPI Ch13.3 (fsync/fdatasync), OSTEP Ch42.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao phải quét cả log mới biết nextLSN, không lưu sẵn một con số ở
//     đầu file được à? Lưu sẵn thì vấn đề gì xảy ra?
//     Đáp:
//  2. [bug] Đuôi log có 3 byte rác sau crash. Nếu không truncate, lần ghi kế tiếp
//     nối sau 3 byte đó thì lần mở sau chuyện gì xảy ra?
//     Đáp:
//  3. [bug] CRC đúng nhưng len quá lớn (ví dụ 2 GB) vì byte len bị hỏng trước khi
//     CRC kịp được kiểm. Thứ tự kiểm nào tránh cấp phát 2 GB?
//     Đáp:
//  4. [phương pháp] Sau Truncate có cần fsync file và fsync cả thư mục cha không?
//     Khi nào cần fsync thư mục? (gợi ý: lúc file vừa được TẠO)
//     Đáp:
func OpenWAL(path string, opts Options) (*WAL, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// AppendRecord ghi một bản ghi vào cuối WAL (chưa chắc đã xuống đĩa).
//
// TODO(Quân): AppendRecord
//
// Làm gì: gán LSN = nextLSN, mã hóa bản ghi bằng encodeRecord, đưa vào buf (hoặc
// write() thẳng), tăng nextLSN và pending. KHÔNG fsync ở đây — tách riêng Sync()
// để gom nhóm được.
//
// Nhận: rec (Op, Key, Value; LSN do hàm này gán). Trả: LSN đã gán, hoặc lỗi.
//
// Luồng: Store.Put() → AppendRecord() → encodeRecord() → write(2) vào page cache
// của kernel → (sau đó) Store.Put() gọi Sync() → fsync(2) → đĩa.
//
// Lỗi phải bắt: ENOSPC (đĩa đầy) — sau lỗi này WAL có thể có nửa bản ghi ở đuôi,
// phải làm gì? Short write (write trả ít byte hơn yêu cầu). Key rỗng, key/value
// vượt giới hạn kích thước bạn đặt ra.
//
// Hiệu năng: không cấp phát mới mỗi lần gọi (tái dùng buf). Mục tiêu: ≥ 1 triệu
// AppendRecord/giây khi chưa fsync, đo bằng BenchmarkWALAppend với -benchmem
// (allocs/op phải là 0 khi buf đủ lớn).
//
// Đọc: DB Internals Ch5 (WAL, LSN), Rogov PG14 Internals Part II (WAL record
// structure), CSAPP Ch2.1 (endianness khi mã hóa số nguyên), TLPI Ch5 (write ngắn).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] AppendRecord trả về rồi mà máy mất điện: bản ghi còn không? Còn nếu
//     chỉ tiến trình bị kill -9?
//     Đáp:
//  2. [bug] Hai goroutine cùng gọi AppendRecord: nếu chỉ khóa quanh write() mà gán
//     LSN ngoài khóa thì hỏng gì?
//     Đáp:
//  3. [bug] Lỗi ENOSPC giữa bản ghi: nên đánh dấu WAL "hỏng, chỉ đọc" hay thử lại?
//     Postgres làm gì khi WAL ghi lỗi (PANIC)? Vì sao họ chọn vậy?
//     Đáp:
//  4. [phương pháp] Little hay big endian cho len và klen? Có quan trọng không khi
//     file chỉ đọc bằng chính chương trình này?
//     Đáp:
func (w *WAL) AppendRecord(rec Record) (LSN, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}

// Sync đảm bảo mọi bản ghi đã Append đều nằm trên đĩa (group commit).
//
// TODO(Quân): Sync
//
// Làm gì: nếu SyncEveryWrite thì fsync ngay. Nếu không, gom: nhiều goroutine gọi
// Sync cùng lúc chỉ cần MỘT lần fsync; goroutine tới sau chờ lần fsync đang chạy
// nếu bản ghi của nó đã nằm trong đợt đó. Cập nhật w.synced.
//
// Nhận: không. Trả: nil khi mọi bản ghi trước lúc gọi đã bền vững.
//
// Luồng: Store.Put() → AppendRecord() → Sync() → [chờ leader của nhóm] →
// leader gọi f.Sync() (fsync) → đánh thức cả nhóm → Put trả về cho client.
//
// Lỗi phải bắt: fsync trả lỗi (EIO). Chú ý "fsyncgate" 2018: sau khi fsync lỗi,
// kernel có thể đã bỏ trang dirty — gọi fsync lại sẽ trả nil dù dữ liệu đã mất.
//
// Hiệu năng: fsync trên SSD tốn ~0,1–2 ms. Ghi mỗi lần fsync: ~1–5k Put/s. Gom
// nhóm: mục tiêu ≥ 50k Put/s với 64 goroutine. Đo BenchmarkPutParallel, vẽ biểu đồ
// throughput theo GroupCommitMax (1, 8, 64, 256) và độ trễ p99 tương ứng.
//
// Đọc: DB Internals Ch5 (group commit), TLPI Ch13.3 (fsync vs fdatasync),
// OSTEP Ch42 (crash consistency), OSTEP Ch30 (condition variable — dùng sync.Cond).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vẽ thời gian cho 3 goroutine cùng Put: ai gọi fsync, ai chờ, ai trả
//     về trước?
//     Đáp:
//  2. [bug] Goroutine B append SAU khi leader A đã bắt đầu fsync. B có được thức
//     dậy cùng nhóm A không? Nếu có thì bug gì?
//     Đáp:
//  3. [bug] fsync trả lỗi một lần, lần sau trả nil. Vì sao không được tin lần sau?
//     Đáp:
//  4. [phương pháp] Gom nhóm tăng throughput nhưng tăng độ trễ từng Put. Chọn
//     GroupCommitMax và thời gian chờ tối đa thế nào? Cho số liệu.
//     Đáp:
func (w *WAL) Sync() error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Replay đọc lại mọi bản ghi hợp lệ từ LSN from, gọi fn cho từng bản ghi.
//
// TODO(Quân): Replay
//
// Làm gì: mở file ở chế độ đọc, nhảy tới from, decodeRecord lặp đến hết hoặc tới
// bản ghi hỏng đầu tiên, gọi fn(rec). fn trả lỗi thì dừng và trả lỗi đó.
//
// Nhận: from (thường là LSN của checkpoint gần nhất), fn. Trả: lỗi.
//
// Luồng: Open() → Recover() → Replay(checkpointLSN, áp vào index).
//
// Lỗi phải bắt: bản ghi hỏng ở GIỮA log (không phải đuôi) — khác hẳn đuôi hỏng,
// vì sao? Bộ nhớ: không đọc cả file vào RAM.
//
// Hiệu năng: đọc tuần tự bằng bufio.Reader 64 KB+. Mục tiêu ≥ 500 MB/s trên SSD.
//
// Đọc: DB Internals Ch5 (ARIES: analysis/redo/undo), OSTEP Ch42 (journaling,
// redo log), DDIA Ch3 (phần hash index + log).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Replay từ đầu log mỗi lần mở thì sao? Checkpoint giúp gì?
//     Đáp:
//  2. [bug] Bản ghi Put(k,v1) rồi Delete(k) rồi Put(k,v2): replay sai thứ tự thì
//     kết quả cuối là gì?
//     Đáp:
//  3. [phương pháp] Engine này chỉ có redo, không có undo. Vì sao đủ? Khi nào cần
//     undo (gợi ý: transaction nhiều key, ghi trang trước khi commit)?
//     Đáp:
func (w *WAL) Replay(from LSN, fn func(Record) error) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// encodeRecord ghi rec vào cuối dst theo định dạng ở comment của Record, trả slice mới.
//
// TODO(Quân): encodeRecord / decodeRecord
//
// Làm gì: encode — nối header + key + value, tính CRC32 (hash/crc32, bảng
// Castagnoli) trên phần sau trường crc. decode — đọc header, kiểm giới hạn len,
// đọc phần thân, kiểm CRC, trả Record và số byte đã đọc.
//
// Lỗi phải bắt: len vượt giới hạn, CRC sai, thiếu byte (io.ErrUnexpectedEOF).
// Phân biệt "hết file sạch" (io.EOF đúng ranh giới bản ghi) với "đuôi hỏng".
//
// Hiệu năng: encode không cấp phát khi dst đủ cap. Fuzz test: FuzzDecodeRecord —
// mọi chuỗi byte ngẫu nhiên đều không được làm panic.
//
// Đọc: CSAPP Ch2.1 (byte order), encoding/binary trong Learning Go (chương thư
// viện chuẩn), Network Programming with Go Ch4 (mã hóa kiểu TLV).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao CRC đặt ĐẦU bản ghi chứ không ở cuối? Đặt cuối có lợi gì?
//     Đáp:
//  2. [bug] decode tin vào klen mà không kiểm klen <= len → bug gì? Fuzz có bắt được?
//     Đáp:
//  3. [phương pháp] CRC32 phát hiện lỗi ngẫu nhiên, không chống sửa có chủ đích.
//     Ở đây có cần SHA-256 không? Vì sao?
//     Đáp:
func encodeRecord(dst []byte, rec Record) []byte {
	return dst // TODO(Quân)
}

func decodeRecord(b []byte) (Record, int, error) {
	return Record{}, 0, todo.ErrNotImplemented // TODO(Quân)
}

// Close flush buf còn lại, fsync, đóng file. Viết sẵn phần khung.
func (w *WAL) Close() error {
	if w == nil || w.f == nil {
		return nil
	}
	return w.f.Close()
}
