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
// Đọc:
//   - Database Internals (Petrov), Ch5 “Transaction Processing and Recovery”,
//     mục Recovery › Log Semantics → log chỉ ghi nối đuôi, mỗi bản ghi có LSN;
//     đuôi ghi dở sau crash là bình thường.
//   - TLPI (Kerrisk), Ch4 “File I/O: The Universal I/O Model”, §4.3 Opening a
//     File: open() → các cờ O_CREAT, O_EXCL, O_APPEND.
//   - TLPI (Kerrisk), Ch5, §5.8 Truncating a File: truncate() and ftruncate() →
//     cắt đuôi file về một độ dài.
//   - OSTEP, Ch42 “Crash Consistency: FSCK and Journaling”, §42.3 Journaling
//     (or Write-Ahead Logging) → ghi log trước, checkpoint sau, replay khi khởi
//     động.
//   - OSTEP, Ch44 “Data Integrity and Protection”, §44.3 Detecting Corruption:
//     The Checksum → chọn hàm checksum và lưu ở đâu.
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
// Đọc:
//   - Database Internals (Petrov), Ch5 “Transaction Processing and Recovery”,
//     mục Recovery › Log Semantics → log chỉ ghi nối đuôi, mỗi bản ghi có LSN;
//     đuôi ghi dở sau crash là bình thường.
//   - Database Internals (Petrov), Ch5, mục Recovery › Operation Versus Data
//     Log → ghi thao tác logic hay ghi ảnh trang vật lý, mỗi cách đổi lại điều
//     gì.
//   - PostgreSQL 14 Internals (Rogov), Ch10 “Write-Ahead Log”, §10.2 WAL
//     Structure → bản ghi WAL có header, LSN, CRC.
//   - TLPI (Kerrisk), Ch4, §4.5 Writing to a File: write() → write có thể ghi
//     một phần.
//   - CSAPP 3e, Ch2 “Representing and Manipulating Information”, §2.1.3
//     Addressing and Byte Ordering → little endian và big endian.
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
// Đọc:
//   - Database Internals (Petrov), Ch5, mục Recovery › Steal and Force Policies
//     → khi nào trang bẩn được ghi xuống, quyết định log cần redo hay undo.
//   - TLPI (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel
//     Buffering of File I/O → fsync và fdatasync khác nhau ở metadata.
//   - OSTEP, Ch39 “Interlude: Files and Directories”, §39.6 Writing Immediately
//     with fsync() → write() chỉ vào page cache, fsync mới xuống đĩa.
//   - PostgreSQL 14 Internals (Rogov), Ch11 “WAL Modes”, §11.1 Performance →
//     commit đồng bộ, commit_delay, đánh đổi độ bền lấy tốc độ.
//   - Linux Kernel Development 3e (Love), Ch16 “The Page Cache and Page
//     Writeback”, mục The Flusher Threads → trang bẩn được ghi xuống theo chu
//     kỳ, không phải ngay.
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
// Đọc:
//   - Database Internals (Petrov), Ch5, mục Recovery › ARIES → ba pha analysis,
//     redo, undo; redo phải lặp lại được nhiều lần.
//   - OSTEP, Ch42 “Crash Consistency: FSCK and Journaling”, §42.3 Journaling
//     (or Write-Ahead Logging) → ghi log trước, checkpoint sau, replay khi khởi
//     động.
//   - PostgreSQL 14 Internals (Rogov), Ch10, §10.4 Recovery → đọc từ
//     checkpoint, phát lại WAL tới hết.
//   - DDIA (Kleppmann), Ch3, mục Hash Indexes → log chỉ nối đuôi cộng chỉ mục
//     trong RAM, dựng lại khi khởi động.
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
// Đọc:
//   - Database Internals (Petrov), Ch3 “File Formats”, mục Binary Encoding →
//     kiểu nguyên thủy, chuỗi độ dài thay đổi, thứ tự byte.
//   - CSAPP 3e, Ch2 “Representing and Manipulating Information”, §2.1.3
//     Addressing and Byte Ordering → little endian và big endian.
//   - Network Programming with Go (Woodbeck), Ch4, mục Dynamically Allocating
//     the Buffer Size → mã hóa kiểu-độ dài-giá trị và giới hạn kích thước.
//   - Learning Go 2e (Bodner), Ch13 “The Standard Library”, mục io and Friends
//     → io.Reader, io.ReadFull, io.LimitReader.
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

// decodeRecord làm ngược encodeRecord: đọc một bản ghi từ b, trả số byte đã
// dùng. Xem ghi chú chung ở encodeRecord.
//
// Đọc:
//   - Database Internals (Petrov), Ch3 “File Formats”, mục Binary Encoding →
//     kiểu nguyên thủy, chuỗi độ dài thay đổi, thứ tự byte.
//   - Database Internals (Petrov), Ch3, mục Checksumming → checksum theo trang
//     hoặc theo bản ghi để phát hiện dữ liệu hỏng.
//   - OSTEP, Ch44 “Data Integrity and Protection”, §44.3 Detecting Corruption:
//     The Checksum → chọn hàm checksum và lưu ở đâu.
//   - CSAPP 3e, Ch2, §2.3 Integer Arithmetic → tràn số khi cộng, nhân.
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
