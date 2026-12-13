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
// Đọc: TLPI Ch13 (fsync, fdatasync), Ch5 (rename nguyên tử); OSTEP Ch42 (crash
// consistency); Database Internals Ch5 (WAL, recovery); Raft thesis §10.2.1
// (ghi log song song với gửi cho follower).
//
// Câu hỏi:
//  1. [bug] Viết test giả lập torn write: ghi 100 entry, cắt cụt tệp log ở byte
//     ngẫu nhiên, mở lại → LastIndex phải là entry nguyên vẹn cuối cùng.
//     Đáp:
func OpenFileStorage(dir string) (*FileStorage, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): SaveState — ghi đè nguyên tử dir/state rồi fsync (xem bố cục).
func (f *FileStorage) SaveState(term uint64, votedFor string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

func (f *FileStorage) LoadState() (uint64, string, error) {
	return 0, "", todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): Append — nối đuôi, fsync một lần cho cả lô entries.
func (f *FileStorage) Append(entries []Entry) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

func (f *FileStorage) Entry(index uint64) (Entry, error) {
	return Entry{}, todo.ErrNotImplemented // TODO(Quân)
}

func (f *FileStorage) FirstIndex() uint64 {
	return 0 // TODO(Quân)
}
func (f *FileStorage) LastIndex() uint64 {
	return 0 // TODO(Quân)
}

// TODO(Quân): TruncateFrom — os.File.Truncate tới offset của index rồi fsync.
func (f *FileStorage) TruncateFrom(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// TODO(Quân): CompactTo — viết tệp log mới chỉ gồm phần sau index rồi rename, hoặc
// chia log thành nhiều segment và xóa segment cũ (cách của etcd, Kafka).
func (f *FileStorage) CompactTo(index uint64) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

func (f *FileStorage) SaveSnapshot(s Snapshot) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
func (f *FileStorage) LoadSnapshot() (Snapshot, error) {
	return Snapshot{}, todo.ErrNotImplemented // TODO(Quân)
}
