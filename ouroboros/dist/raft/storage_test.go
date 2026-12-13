package raft_test

// Test hợp đồng Storage (types.go), chạy chung cho MemStorage và FileStorage.
// Hàm nào còn trống thì test báo CHƯA LÀM. Chạy riêng:
//
//	go test -run 'Storage' -v ./dist/raft/
//
// Đọc kèm: bài báo Raft §5.3 (Hình 2, Hình 7) và §7 (Hình 12) cho chỗ biên snapshot.

import (
	"errors"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/dist/raft"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

var memStorageFuncs = []string{
	"dist/raft:MemStorage.Append", "dist/raft:MemStorage.Entry",
	"dist/raft:MemStorage.FirstIndex", "dist/raft:MemStorage.LastIndex",
	"dist/raft:MemStorage.TruncateFrom",
}

var memSnapFuncs = with(memStorageFuncs,
	"dist/raft:MemStorage.CompactTo", "dist/raft:MemStorage.SaveSnapshot", "dist/raft:MemStorage.LoadSnapshot",
)

var fileStorageFuncs = []string{
	"dist/raft:OpenFileStorage", "dist/raft:FileStorage.SaveState", "dist/raft:FileStorage.LoadState",
	"dist/raft:FileStorage.Append", "dist/raft:FileStorage.Entry",
	"dist/raft:FileStorage.FirstIndex", "dist/raft:FileStorage.LastIndex",
	"dist/raft:FileStorage.TruncateFrom",
}

var fileSnapFuncs = with(fileStorageFuncs,
	"dist/raft:FileStorage.CompactTo", "dist/raft:FileStorage.SaveSnapshot", "dist/raft:FileStorage.LoadSnapshot",
)

func ents(from uint64, terms ...uint64) []raft.Entry {
	var out []raft.Entry
	for i, t := range terms {
		out = append(out, raft.Entry{Index: from + uint64(i), Term: t, Cmd: []byte{byte(from) + byte(i)}})
	}
	return out
}

func mustTerm(t *testing.T, s raft.Storage, index, want uint64) {
	t.Helper()
	e, err := s.Entry(index)
	if err != nil {
		t.Fatalf("Entry(%d): %v", index, err)
	}
	if e.Index != index || e.Term != want {
		t.Fatalf("Entry(%d) = {Index %d, Term %d}, muốn {Index %d, Term %d}", index, e.Index, e.Term, index, want)
	}
}

func mustBounds(t *testing.T, s raft.Storage, first, last uint64) {
	t.Helper()
	if f, l := s.FirstIndex(), s.LastIndex(); f != first || l != last {
		t.Fatalf("FirstIndex, LastIndex = %d, %d; muốn %d, %d", f, l, first, last)
	}
}

// storageLog kiểm phần log không có snapshot.
func storageLog(t *testing.T, mk func() raft.Storage) {
	s := mk()
	// Log mới: chưa có entry nào, Entry(0) là entry giả {0, 0}.
	mustBounds(t, s, 1, 0)
	mustTerm(t, s, 0, 0)
	if _, err := s.Entry(1); err == nil {
		t.Fatal("Entry(1) trên log rỗng phải lỗi")
	}

	if err := s.Append(ents(1, 1, 1, 2)); err != nil {
		t.Fatalf("Append 1..3: %v", err)
	}
	mustBounds(t, s, 1, 3)
	mustTerm(t, s, 1, 1)
	mustTerm(t, s, 3, 2)
	if e, _ := s.Entry(2); len(e.Cmd) != 1 || e.Cmd[0] != 2 {
		t.Fatalf("Entry(2).Cmd = %v, muốn [2]", e.Cmd)
	}
	if _, err := s.Entry(4); err == nil {
		t.Fatal("Entry(4) > LastIndex phải lỗi")
	}

	// Không nối tiếp → lỗi, log giữ nguyên.
	if err := s.Append(ents(5, 2)); err == nil {
		t.Fatal("Append index 5 khi LastIndex = 3 phải lỗi (để hở lỗ)")
	}
	mustBounds(t, s, 1, 3)

	// Cắt đuôi rồi ghi đè bằng term khác (tình huống xung đột ở Hình 7).
	if err := s.TruncateFrom(2); err != nil {
		t.Fatalf("TruncateFrom(2): %v", err)
	}
	mustBounds(t, s, 1, 1)
	if err := s.Append(ents(2, 3, 3)); err != nil {
		t.Fatalf("Append sau khi cắt: %v", err)
	}
	mustTerm(t, s, 2, 3)
	mustTerm(t, s, 3, 3)
	// Cắt sau LastIndex: không có gì để cắt, không được lỗi.
	if err := s.TruncateFrom(10); err != nil {
		t.Fatalf("TruncateFrom(10) khi LastIndex = 3: %v", err)
	}
	mustBounds(t, s, 1, 3)
}

// storageSnapshot kiểm CompactTo, SaveSnapshot, LoadSnapshot và biên snapshot.
func storageSnapshot(t *testing.T, mk func() raft.Storage) {
	s := mk()
	if snap, err := s.LoadSnapshot(); err != nil || snap.LastIndex != 0 {
		t.Fatalf("LoadSnapshot lúc chưa có = %+v, %v; muốn Snapshot{}, nil", snap, err)
	}
	if err := s.Append(ents(1, 1, 1, 2, 2, 3)); err != nil {
		t.Fatalf("Append 1..5: %v", err)
	}
	if err := s.SaveSnapshot(raft.Snapshot{LastIndex: 3, LastTerm: 2, Data: []byte("kv@3")}); err != nil {
		t.Fatalf("SaveSnapshot: %v", err)
	}
	if err := s.CompactTo(3); err != nil {
		t.Fatalf("CompactTo(3): %v", err)
	}
	snap, err := s.LoadSnapshot()
	if err != nil || snap.LastIndex != 3 || snap.LastTerm != 2 || string(snap.Data) != "kv@3" {
		t.Fatalf("LoadSnapshot = %+v, %v", snap, err)
	}
	// Sau khi nén tới 3: còn 4, 5; Entry(3) là entry giả mang term 2.
	mustBounds(t, s, 4, 5)
	mustTerm(t, s, 3, 2)
	mustTerm(t, s, 4, 2)
	mustTerm(t, s, 5, 3)
	if _, err := s.Entry(2); !errors.Is(err, raft.ErrCompacted) {
		t.Fatalf("Entry(2) đã nén phải ErrCompacted, được %v", err)
	}
	// Không được cắt vào phần đã nén.
	if err := s.TruncateFrom(3); err == nil {
		t.Fatal("TruncateFrom(3) cắt vào snapshot phải lỗi")
	}
	// Vẫn nối tiếp được sau biên.
	if err := s.Append(ents(6, 4)); err != nil {
		t.Fatalf("Append 6 sau khi nén: %v", err)
	}
	mustBounds(t, s, 4, 6)
	// Nén hết log: FirstIndex = LastIndex + 1, Entry(LastIndex) vẫn đọc được term.
	if err := s.CompactTo(6); err != nil {
		t.Fatalf("CompactTo(6): %v", err)
	}
	mustBounds(t, s, 7, 6)
	mustTerm(t, s, 6, 4)
}

func TestMemStorageLog(t *testing.T) {
	todotest.Requires(t, memStorageFuncs...)
	storageLog(t, func() raft.Storage { return raft.NewMemStorage() })
}

func TestMemStorageSnapshot(t *testing.T) {
	todotest.Requires(t, memSnapFuncs...)
	storageSnapshot(t, func() raft.Storage { return raft.NewMemStorage() })
}

func TestMemStorageState(t *testing.T) {
	s := raft.NewMemStorage()
	if err := s.SaveState(7, "n2"); err != nil {
		t.Fatal(err)
	}
	if term, voted, err := s.LoadState(); err != nil || term != 7 || voted != "n2" {
		t.Fatalf("LoadState = %d, %q, %v", term, voted, err)
	}
}

func openFile(t *testing.T, dir string) raft.Storage {
	t.Helper()
	s, err := raft.OpenFileStorage(dir)
	if err != nil {
		t.Fatalf("OpenFileStorage: %v", err)
	}
	return s
}

func TestFileStorageLog(t *testing.T) {
	todotest.Requires(t, fileStorageFuncs...)
	storageLog(t, func() raft.Storage { return openFile(t, t.TempDir()) })
}

func TestFileStorageSnapshot(t *testing.T) {
	todotest.Requires(t, fileSnapFuncs...)
	storageSnapshot(t, func() raft.Storage { return openFile(t, t.TempDir()) })
}

// TestFileStorageReopen: thứ đã trả lời "ok" phải còn sau khi mở lại thư mục (máy
// khởi động lại). Test sập máy thật (kill -9 giữa lúc ghi) nằm ở store/.
func TestFileStorageReopen(t *testing.T) {
	todotest.Requires(t, fileSnapFuncs...)
	dir := t.TempDir()
	s := openFile(t, dir)
	if err := s.SaveState(4, "n1"); err != nil {
		t.Fatal(err)
	}
	if err := s.Append(ents(1, 1, 2, 2, 4)); err != nil {
		t.Fatal(err)
	}
	if err := s.TruncateFrom(4); err != nil {
		t.Fatal(err)
	}
	if err := s.SaveSnapshot(raft.Snapshot{LastIndex: 2, LastTerm: 2, Data: []byte("s")}); err != nil {
		t.Fatal(err)
	}
	if err := s.CompactTo(2); err != nil {
		t.Fatal(err)
	}
	if c, ok := s.(interface{ Close() error }); ok {
		_ = c.Close()
	}

	r := openFile(t, dir)
	if term, voted, err := r.LoadState(); err != nil || term != 4 || voted != "n1" {
		t.Fatalf("sau khi mở lại LoadState = %d, %q, %v", term, voted, err)
	}
	mustBounds(t, r, 3, 3)
	mustTerm(t, r, 2, 2)
	mustTerm(t, r, 3, 2)
	if snap, err := r.LoadSnapshot(); err != nil || snap.LastIndex != 2 || string(snap.Data) != "s" {
		t.Fatalf("sau khi mở lại LoadSnapshot = %+v, %v", snap, err)
	}
}
