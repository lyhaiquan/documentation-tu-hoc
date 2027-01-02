package store

// Test WAL và định dạng bản ghi. Chạy: go test -run 'WAL|Record' -v ./store/
// Đọc kèm comment của OpenWAL, Replay, encodeRecord.

import (
	"bytes"
	"errors"
	"io"
	"os"
	"path/filepath"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

func sampleRecords() []Record {
	return []Record{
		{Op: OpPut, Key: []byte("a"), Value: []byte("1")},
		{Op: OpPut, Key: []byte("khóa-dài-hơn"), Value: bytes.Repeat([]byte("v"), 300)},
		{Op: OpDelete, Key: []byte("a")},
		{Op: OpPut, Key: []byte("rỗng"), Value: nil},
	}
}

func sameRecord(a, b Record) bool {
	return a.Op == b.Op && bytes.Equal(a.Key, b.Key) && bytes.Equal(a.Value, b.Value)
}

func TestRecordRoundTrip(t *testing.T) {
	todotest.Requires(t, codecFuncs...)
	var buf []byte
	recs := sampleRecords()
	for _, r := range recs {
		buf = encodeRecord(buf, r)
	}
	// encodeRecord phải NỐI vào dst, không ghi đè.
	if got := encodeRecord([]byte("xy"), recs[0]); !bytes.HasPrefix(got, []byte("xy")) || len(got) <= 2 {
		t.Fatalf("encodeRecord(dst=\"xy\") phải nối sau dst, được %q", got)
	}
	for i, want := range recs {
		got, n, err := decodeRecord(buf)
		if err != nil {
			t.Fatalf("bản ghi %d: %v", i, err)
		}
		if !sameRecord(got, want) {
			t.Fatalf("bản ghi %d: được %+v, muốn %+v", i, got, want)
		}
		buf = buf[n:]
	}
	if _, _, err := decodeRecord(buf); !errors.Is(err, io.EOF) {
		t.Fatalf("hết dữ liệu đúng ranh giới bản ghi phải trả io.EOF, được %v", err)
	}
}

// TestRecordTornAndCorrupt: mọi phần đầu dở dang và mọi byte bị lật đều phải bị
// phát hiện (lỗi), không panic, không trả bản ghi sai.
func TestRecordTornAndCorrupt(t *testing.T) {
	todotest.Requires(t, codecFuncs...)
	full := encodeRecord(nil, sampleRecords()[1])
	for i := 1; i < len(full); i++ {
		_, _, err := decodeRecord(full[:i])
		if err == nil {
			t.Fatalf("chỉ có %d/%d byte mà decode không lỗi", i, len(full))
		}
		if errors.Is(err, io.EOF) {
			t.Fatalf("%d/%d byte là đuôi hỏng, không phải hết file sạch: đừng trả io.EOF (dùng io.ErrUnexpectedEOF)", i, len(full))
		}
	}
	for i := range full {
		bad := append([]byte(nil), full...)
		bad[i] ^= 0xFF
		if r, _, err := decodeRecord(bad); err == nil {
			t.Fatalf("lật byte %d mà decode vẫn nhận: %+v (CRC phải bắt)", i, r)
		}
	}
}

func openWALT(t *testing.T, path string) *WAL {
	t.Helper()
	opts := DefaultOptions()
	opts.SyncEveryWrite = true
	w, err := OpenWAL(path, opts)
	if err != nil {
		t.Fatalf("OpenWAL: %v", err)
	}
	return w
}

func replayAll(t *testing.T, w *WAL, from LSN) []Record {
	t.Helper()
	var out []Record
	if err := w.Replay(from, func(r Record) error {
		out = append(out, Record{Op: r.Op, Key: append([]byte(nil), r.Key...), Value: append([]byte(nil), r.Value...)})
		return nil
	}); err != nil {
		t.Fatalf("Replay(%d): %v", from, err)
	}
	return out
}

func TestWALAppendReplay(t *testing.T) {
	todotest.Requires(t, walFuncs...)
	path := filepath.Join(t.TempDir(), "wal.log")
	w := openWALT(t, path)
	var lsns []LSN
	for _, r := range sampleRecords() {
		lsn, err := w.AppendRecord(r)
		if err != nil {
			t.Fatal(err)
		}
		lsns = append(lsns, lsn)
	}
	if lsns[0] != 0 {
		t.Fatalf("LSN đầu tiên của log mới = %d, muốn 0 (LSN là vị trí byte)", lsns[0])
	}
	for i := 1; i < len(lsns); i++ {
		if lsns[i] <= lsns[i-1] {
			t.Fatalf("LSN phải tăng: %v", lsns)
		}
	}
	if err := w.Sync(); err != nil {
		t.Fatal(err)
	}
	if err := w.Close(); err != nil {
		t.Fatal(err)
	}

	w = openWALT(t, path)
	defer w.Close()
	got := replayAll(t, w, 0)
	if len(got) != 4 {
		t.Fatalf("Replay được %d bản ghi, muốn 4", len(got))
	}
	for i, want := range sampleRecords() {
		if !sameRecord(got[i], want) {
			t.Fatalf("bản ghi %d sau khi mở lại: %+v, muốn %+v", i, got[i], want)
		}
	}
	// Replay từ giữa log (LSN của bản ghi thứ 3) chỉ trả bản ghi 3, 4.
	if tail := replayAll(t, w, lsns[2]); len(tail) != 2 || !sameRecord(tail[0], sampleRecords()[2]) {
		t.Fatalf("Replay(LSN bản ghi 3) = %d bản ghi, muốn 2 bắt đầu bằng bản ghi 3", len(tail))
	}
	// fn trả lỗi thì Replay dừng và trả đúng lỗi đó.
	stop := errors.New("dừng")
	if err := w.Replay(0, func(Record) error { return stop }); !errors.Is(err, stop) {
		t.Fatalf("fn trả lỗi thì Replay phải trả lỗi đó, được %v", err)
	}
}

// TestWALTornTail: sau crash, đuôi file có nửa bản ghi. Mở lại phải cắt đuôi đó
// (không lỗi), và bản ghi ghi tiếp phải đọc lại được ở lần mở sau.
func TestWALTornTail(t *testing.T) {
	todotest.Requires(t, walFuncs...)
	path := filepath.Join(t.TempDir(), "wal.log")
	w := openWALT(t, path)
	for _, r := range sampleRecords()[:2] {
		if _, err := w.AppendRecord(r); err != nil {
			t.Fatal(err)
		}
	}
	if err := w.Sync(); err != nil {
		t.Fatal(err)
	}
	w.Close()

	half := encodeRecord(nil, sampleRecords()[1])
	f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := f.Write(half[:len(half)/2]); err != nil {
		t.Fatal(err)
	}
	f.Close()

	w = openWALT(t, path) // đuôi hỏng là bình thường, không được lỗi
	if got := replayAll(t, w, 0); len(got) != 2 {
		t.Fatalf("sau đuôi hỏng: Replay được %d bản ghi, muốn 2", len(got))
	}
	if _, err := w.AppendRecord(sampleRecords()[3]); err != nil {
		t.Fatal(err)
	}
	if err := w.Sync(); err != nil {
		t.Fatal(err)
	}
	w.Close()

	w = openWALT(t, path)
	defer w.Close()
	got := replayAll(t, w, 0)
	if len(got) != 3 || !sameRecord(got[2], sampleRecords()[3]) {
		t.Fatalf("bản ghi ghi sau đuôi hỏng bị mất hoặc sai: được %d bản ghi", len(got))
	}
}
