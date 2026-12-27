package raft

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// FileStorage ghi trạng thái Raft xuống đĩa. Hình 2 bắt buộc: currentTerm,
// votedFor và log phải BỀN (đã fsync) TRƯỚC khi trả lời RPC.
//
// Bố cục gợi ý trong thư mục dir:
//
//	dir/state      term + votedFor + CRC, ghi đè nguyên tử (tệp tạm → fsync → rename → fsync thư mục)
//	dir/log        bản ghi nối đuôi: [len][crc][index][term][cmd]  (có thể dùng lại store.WAL)
//	dir/snapshot   Snapshot + CRC, ghi đè nguyên tử như state
//
// Câu hỏi cấp kiểu:
//  1. [luồng] Leader nhận Propose: theo Hình 2, fsync ở đâu là bắt buộc trước khi
//     gửi AppendEntries? Còn follower phải fsync trước khi trả Success?
//     Đáp:
//  2. [bug] Ghi state bằng os.WriteFile đè thẳng lên tệp cũ, mất điện giữa chừng →
//     tệp rỗng hoặc nửa cũ nửa mới → khởi động lại với term 0 → node bỏ phiếu hai
//     lần trong một term. Vì sao điều này phá an toàn của Raft?
//     Đáp:
//  3. [phương pháp] Dùng lại store.WAL cho dir/log hay viết riêng? So sánh: TruncateFrom
//     (cắt đuôi) có trong WAL của mình chưa?
//     Đáp:
type FileStorage struct {
	dir string
	// TODO(Quân): tệp đang mở, chỉ mục index → vị trí trong tệp log, snapshot hiện tại.
}

var _ Storage = (*FileStorage)(nil)

// OpenFileStorage mở (hoặc tạo) thư mục và nạp lại trạng thái sau crash.
//
// TODO(Quân): OpenFileStorage
//
// Làm gì: MkdirAll; đọc state (thiếu → term 0); đọc snapshot; quét log từ đầu, kiểm
// CRC từng bản ghi, dừng ở bản ghi hỏng đầu tiên và CẮT đuôi hỏng (torn write);
// dựng chỉ mục index → offset.
//
// Lỗi phải bắt: bản ghi hỏng ở GIỮA log (không phải đuôi) — đĩa hỏng, không phải
// crash: báo lỗi to, không im lặng cắt; tệp tạm còn sót từ lần ghi dở.
//
// Hiệu năng: mỗi Append một fsync → vài trăm lệnh/giây trên SSD thường. Leader gom
// nhiều Propose vào một lần Append + fsync (group commit) thì lên bao nhiêu? Đo
// bằng scope/bench với 1, 16, 128 client.
//
// Đọc:
//   - Distributed Services with Go (Jeffery), Ch3 “Write a Log Package”, mục
//     Build a Log → tách store, index, segment; index ánh xạ offset sang vị trí
//     byte.
//   - TLPI (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel
//     Buffering of File I/O → fsync và fdatasync khác nhau ở metadata.
//   - TLPI (Kerrisk), Ch18, §18.4 Changing the Name of a File: rename() →
//     rename nguyên tử trong cùng hệ thống file.
//   - OSTEP, Ch42 “Crash Consistency: FSCK and Journaling”, §42.3 Journaling
//     (or Write-Ahead Logging) → ghi log trước, checkpoint sau, replay khi khởi
//     động.
//   - Database Internals (Petrov), Ch5 “Transaction Processing and Recovery”,
//     mục Recovery › Log Semantics → log chỉ ghi nối đuôi, mỗi bản ghi có LSN;
//     đuôi ghi dở sau crash là bình thường.
//
// Câu hỏi:
//  1. [bug] Viết test giả lập torn write: ghi 100 entry, cắt cụt tệp log ở byte
//     ngẫu nhiên, mở lại → LastIndex phải là entry nguyên vẹn cuối cùng.
//     Đáp:
func OpenFileStorage(dir string) (*FileStorage, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): SaveState — ghi đè nguyên tử dir/state rồi fsync (xem bố cục).
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), Hình 2, phần
//     Persistent state on all servers → ba thứ phải ghi bền trước khi trả lời.
//   - TLPI (Kerrisk), Ch18, §18.4 Changing the Name of a File: rename() →
//     rename nguyên tử trong cùng hệ thống file.
//   - OSTEP, Ch39, §39.7 Renaming Files → ghi file tạm, fsync, rename để thay
//     nguyên tử.
//   - TLPI (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel
//     Buffering of File I/O → fsync và fdatasync khác nhau ở metadata.
func (f *FileStorage) SaveState(term uint64, votedFor string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// LoadState đọc lại currentTerm và votedFor khi nút khởi động. Cặp với
// SaveState, xem ghi chú chung ở đó.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), Hình 2, phần
//     Persistent state on all servers → ba thứ phải ghi bền trước khi trả lời.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.5 Follower and
//     candidate crashes → lưu currentTerm, votedFor, log trước khi trả lời RPC.
func (f *FileStorage) LoadState() (uint64, string, error) {
	return 0, "", todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): Append — nối đuôi, fsync một lần cho cả lô entries.
//
// Đọc:
//   - Distributed Services with Go (Jeffery), Ch3 “Write a Log Package”, mục
//     Build a Log → tách store, index, segment; index ánh xạ offset sang vị trí
//     byte.
//   - TLPI (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel
//     Buffering of File I/O → fsync và fdatasync khác nhau ở metadata.
//   - Database Internals (Petrov), Ch5 “Transaction Processing and Recovery”,
//     mục Recovery › Log Semantics → log chỉ ghi nối đuôi, mỗi bản ghi có LSN;
//     đuôi ghi dở sau crash là bình thường.
func (f *FileStorage) Append(entries []Entry) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Entry đọc một mục log theo chỉ số, trả ErrCompacted nếu mục đã bị nén. Xem
// ghi chú chung ở Append.
//
// Đọc:
//   - Distributed Services with Go (Jeffery), Ch3 “Write a Log Package”, mục
//     Build a Log → tách store, index, segment; index ánh xạ offset sang vị trí
//     byte.
//   - TLPI (Kerrisk), Ch5, §5.6 File I/O at a Specified Offset: pread() and
//     pwrite() → đọc theo vị trí mà không đổi con trỏ file, an toàn khi nhiều
//     luồng.
//   - Learning Go 2e (Bodner), Ch9 “Errors”, mục Sentinel Errors và Wrapping
//     Errors → errors.Is và lỗi mẫu như ErrCompacted.
func (f *FileStorage) Entry(index uint64) (Entry, error) {
	return Entry{}, todo.ErrNotImplemented // TODO(Quân)
}

// FirstIndex trả chỉ số mục đầu tiên còn trong log (sau lần nén gần nhất). Xem
// ghi chú chung ở Append.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Distributed Services with Go (Jeffery), Ch3 “Write a Log Package”, mục
//     Build a Log → tách store, index, segment; index ánh xạ offset sang vị trí
//     byte.
func (f *FileStorage) FirstIndex() uint64 {
	return 0 // TODO(Quân)
}

// LastIndex trả chỉ số mục cuối cùng của log. Xem ghi chú chung ở Append.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Distributed Services with Go (Jeffery), Ch3 “Write a Log Package”, mục
//     Build a Log → tách store, index, segment; index ánh xạ offset sang vị trí
//     byte.
func (f *FileStorage) LastIndex() uint64 {
	return 0 // TODO(Quân)
}

// TODO(Quân): TruncateFrom — os.File.Truncate tới offset của index rồi fsync.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §5.3 Log
//     replication, Hình 2 (AppendEntries RPC) và Hình 7 → kiểm prevLogIndex,
//     prevLogTerm; xóa đoạn xung đột rồi nối.
//   - TLPI (Kerrisk), Ch5, §5.8 Truncating a File: truncate() and ftruncate() →
//     cắt đuôi file về một độ dài.
//   - TLPI (Kerrisk), Ch13 “File I/O Buffering”, §13.3 Controlling Kernel
//     Buffering of File I/O → fsync và fdatasync khác nhau ở metadata.
func (f *FileStorage) TruncateFrom(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): CompactTo — viết tệp log mới chỉ gồm phần sau index rồi rename, hoặc
// chia log thành nhiều segment và xóa segment cũ (cách của etcd, Kafka).
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Distributed Services with Go (Jeffery), Ch3 “Write a Log Package”, mục
//     Build a Log → tách store, index, segment; index ánh xạ offset sang vị trí
//     byte.
//   - TLPI (Kerrisk), Ch18 “Directories and Links”, §18.3 Creating and Removing
//     (Hard) Links: link() and unlink() → xóa tên file và khi nào dữ liệu thật
//     sự mất.
func (f *FileStorage) CompactTo(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// SaveSnapshot ghi bền snapshot mới (ghi tệp tạm, fsync, rename). Xem ghi chú
// chung ở CompactTo.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - TLPI (Kerrisk), Ch18, §18.4 Changing the Name of a File: rename() →
//     rename nguyên tử trong cùng hệ thống file.
//   - OSTEP, Ch39, §39.7 Renaming Files → ghi file tạm, fsync, rename để thay
//     nguyên tử.
func (f *FileStorage) SaveSnapshot(s Snapshot) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// LoadSnapshot đọc snapshot mới nhất khi khởi động. Cặp với SaveSnapshot.
//
// Đọc:
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 Log compaction và
//     Hình 12 → snapshot thay đoạn đầu log, nhớ lastIncludedIndex và
//     lastIncludedTerm.
//   - Bài báo Raft (Ongaro, Ousterhout 2014, bản mở rộng), §7 và Hình 13
//     (InstallSnapshot RPC) → leader gửi snapshot cho follower tụt quá xa.
func (f *FileStorage) LoadSnapshot() (Snapshot, error) {
	return Snapshot{}, todo.ErrNotImplemented // TODO(Quân)
}
