package store

import (
	"bytes"
	"fmt"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

// Các test này SKIP cho tới khi Open chạy được. Khi viết xong, chúng thành
// bộ kiểm tra chính của ouro-store. Thêm test của riêng bạn bên dưới.

func openTemp(tb testing.TB, e Engine) *Store {
	tb.Helper()
	opts := DefaultOptions()
	opts.Engine = e
	s, err := Open(tb.TempDir(), opts)
	todo.SkipIfNotImpl(tb, err)
	if err != nil {
		tb.Fatal(err)
	}
	tb.Cleanup(func() { s.Close() })
	return s
}

func TestPutGetDelete(t *testing.T) {
	for _, e := range []Engine{EngineBTree, EngineLSM} {
		s := openTemp(t, e)
		if err := s.Put([]byte("a"), []byte("1")); err != nil {
			t.Fatal(err)
		}
		v, err := s.Get([]byte("a"))
		if err != nil || !bytes.Equal(v, []byte("1")) {
			t.Fatalf("engine %d: Get = %q, %v", e, v, err)
		}
		if err := s.Delete([]byte("a")); err != nil {
			t.Fatal(err)
		}
		if _, err := s.Get([]byte("a")); err != ErrNotFound {
			t.Fatalf("sau Delete, Get trả %v", err)
		}
	}
}

// TestReopen: dữ liệu đã ack phải còn sau khi đóng và mở lại.
func TestReopen(t *testing.T) {
	dir := t.TempDir()
	s, err := Open(dir, DefaultOptions())
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	for i := 0; i < 1000; i++ {
		if err := s.Put([]byte(fmt.Sprintf("k%05d", i)), []byte("v")); err != nil {
			t.Fatal(err)
		}
	}
	s.Close()
	s, err = Open(dir, DefaultOptions())
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	if _, err := s.Get([]byte("k00999")); err != nil {
		t.Fatalf("mất key sau khi mở lại: %v", err)
	}
}

func FuzzDecodeRecord(f *testing.F) {
	f.Add([]byte{0, 0, 0, 0})
	f.Fuzz(func(t *testing.T, b []byte) {
		_, _, _ = decodeRecord(b) // không được panic với bất kỳ đầu vào nào
	})
}

func BenchmarkPutSequential(b *testing.B) {
	s := openTemp(b, EngineBTree)
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		if err := s.Put([]byte(fmt.Sprintf("k%012d", i)), []byte("value-100-bytes")); err != nil {
			b.Fatal(err)
		}
	}
}
