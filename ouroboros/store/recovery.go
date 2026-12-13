package store

import "github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"

// Recover đưa index về đúng trạng thái đã ack: đọc LSN checkpoint gần nhất, Replay
// WAL từ đó, áp từng bản ghi vào index.
//
// TODO(Quân): Recover
//
// Làm gì: from = LSN checkpoint (lưu trong header trang 0 hoặc file CHECKPOINT);
// w.Replay(from, func(r) { OpPut → idx.Insert; OpDelete → idx.Remove }).
// Với BTree, chỉ áp bản ghi có LSN > pageLSN của trang đích (redo idempotent).
//
// Luồng: Open() → OpenWAL() → OpenBTree()/OpenLSM() → Recover() → Store sẵn sàng.
//
// Lỗi phải bắt: Remove key không tồn tại trong lúc replay (không phải lỗi);
// checkpoint trỏ quá cuối log (file CHECKPOINT mới hơn log → log bị cắt?).
//
// Hiệu năng: thời gian khởi động tỉ lệ với độ dài log sau checkpoint. Đo: 1 triệu
// Put không checkpoint → thời gian Open. Mục tiêu đặt ra: Open < 2 s.
//
// Kiểm thử bắt buộc (SPEC "Xong khi"): 1000 lần kill -9 ngẫu nhiên giữa lúc ghi →
// không mất dữ liệu đã ack, không hỏng file. Viết tests/crash: tiến trình con ghi
// và in ra key đã ack, tiến trình cha giết nó ngẫu nhiên rồi mở lại và đối chiếu.
//
// Đọc:
//   - Database Internals (Petrov), Ch5, mục Recovery › ARIES → ba pha analysis,
//     redo, undo; redo phải lặp lại được nhiều lần.
//   - OSTEP, Ch42 “Crash Consistency: FSCK and Journaling”, §42.3 Journaling
//     (or Write-Ahead Logging) → ghi log trước, checkpoint sau, replay khi khởi
//     động.
//   - PostgreSQL 14 Internals (Rogov), Ch10, §10.4 Recovery → đọc từ
//     checkpoint, phát lại WAL tới hết.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Replay cùng một bản ghi hai lần có sao không? "Redo idempotent"
//     nghĩa là gì, pageLSN giúp thế nào?
//     Đáp:
//  2. [bug] Checkpoint: ghi LSN checkpoint TRƯỚC rồi mới FlushAll trang dirty.
//     Crash ở giữa thì mất gì?
//     Đáp:
//  3. [phương pháp] Test crash bằng kill -9 chỉ giết tiến trình, không mô phỏng mất
//     điện (page cache của kernel vẫn còn). Mô phỏng mất điện thật bằng cách nào
//     (dm-flakey, LazyFS, hay tự chặn fsync)?
//     Đáp:
func Recover(w *WAL, idx index) error {
	return todo.ErrNotImplemented // TODO(Quân)
}

// Checkpoint: FlushAll trang dirty, fsync, rồi mới ghi LSN checkpoint, rồi có thể
// cắt phần WAL trước LSN đó.
//
// TODO(Quân): Checkpoint
//
// Đọc:
//   - PostgreSQL 14 Internals (Rogov), Ch10, §10.3 Checkpoint → checkpoint xả
//     trang bẩn và ghi điểm bắt đầu khôi phục.
//   - Database Internals (Petrov), Ch5, mục Recovery › ARIES → ba pha analysis,
//     redo, undo; redo phải lặp lại được nhiều lần.
//   - OSTEP, Ch43 “Log-structured File Systems”, §43.6 The Checkpoint Region →
//     con trỏ checkpoint ghi ở chỗ cố định, cập nhật nguyên tử.
//   - TLPI (Kerrisk), Ch18, §18.4 Changing the Name of a File: rename() →
//     rename nguyên tử trong cùng hệ thống file.
func Checkpoint(w *WAL, pool *BufferPool) (LSN, error) {
	return 0, todo.ErrNotImplemented // TODO(Quân)
}
