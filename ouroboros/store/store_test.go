package store

// Test mức Store (KV công khai), chạy cho cả hai engine. Mỗi test khai bằng
// todotest.Requires các hàm cần; còn hàm trống → báo CHƯA LÀM, không đỏ CI.
// Chạy: go test -run 'Store|Reopen' -v ./store/

import (
	"bytes"
	"fmt"
	"math/rand"
	"sort"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

var engines = []struct {
	name string
	e    Engine
}{{"btree", EngineBTree}, {"lsm", EngineLSM}}

func openTemp(tb testing.TB, e Engine) *Store {
	tb.Helper()
	todotest.Requires(tb, engineFuncs(e)...)
	return openDir(tb, tb.TempDir(), e)
}

func openDir(tb testing.TB, dir string, e Engine) *Store {
	tb.Helper()
	opts := DefaultOptions()
	opts.Engine = e
	s, err := Open(dir, opts)
	if err != nil {
		tb.Fatalf("Open: %v", err)
	}
	tb.Cleanup(func() { s.Close() })
	return s
}

func TestPutGetDelete(t *testing.T) {
	for _, en := range engines {
		t.Run(en.name, func(t *testing.T) {
			s := openTemp(t, en.e)
			if err := s.Put([]byte("a"), []byte("1")); err != nil {
				t.Fatal(err)
			}
			v, err := s.Get([]byte("a"))
			if err != nil || !bytes.Equal(v, []byte("1")) {
				t.Fatalf("Get = %q, %v", v, err)
			}
			if err := s.Put([]byte("a"), []byte("22")); err != nil {
				t.Fatal(err)
			}
			if v, _ := s.Get([]byte("a")); string(v) != "22" {
				t.Fatalf("ghi đè: Get = %q, muốn 22", v)
			}
			if err := s.Delete([]byte("a")); err != nil {
				t.Fatal(err)
			}
			if _, err := s.Get([]byte("a")); err != ErrNotFound {
				t.Fatalf("sau Delete, Get trả %v", err)
			}
			if err := s.Delete([]byte("không-có")); err != nil && err != ErrNotFound {
				t.Fatalf("Delete key không có: muốn nil hoặc ErrNotFound, được %v", err)
			}
		})
	}
}

// model là bản đối chiếu trong RAM.
type model map[string]string

func (m model) sortedKeys(from, to string) []string {
	var ks []string
	for k := range m {
		if k >= from && k < to {
			ks = append(ks, k)
		}
	}
	sort.Strings(ks)
	return ks
}

func checkScan(t *testing.T, s *Store, m model, from, to string) {
	t.Helper()
	it, err := s.Scan([]byte(from), []byte(to))
	if err != nil {
		t.Fatalf("Scan[%q, %q): %v", from, to, err)
	}
	defer it.Close()
	want := m.sortedKeys(from, to)
	i := 0
	for it.Next() {
		if i >= len(want) {
			t.Fatalf("Scan[%q, %q) trả thừa key %q", from, to, it.Key())
		}
		if string(it.Key()) != want[i] || string(it.Value()) != m[want[i]] {
			t.Fatalf("Scan[%q, %q) phần tử %d = (%q, %q), muốn (%q, %q)",
				from, to, i, it.Key(), it.Value(), want[i], m[want[i]])
		}
		i++
	}
	if err := it.Err(); err != nil {
		t.Fatalf("Scan: %v", err)
	}
	if i != len(want) {
		t.Fatalf("Scan[%q, %q) trả %d key, muốn %d", from, to, i, len(want))
	}
}

func checkAll(t *testing.T, s *Store, m model, keys int) {
	t.Helper()
	for i := 0; i < keys; i++ {
		k := fmt.Sprintf("k%05d", i)
		v, err := s.Get([]byte(k))
		want, ok := m[k]
		switch {
		case ok && (err != nil || string(v) != want):
			t.Fatalf("Get(%s) = %q, %v; muốn %q", k, v, err, want)
		case !ok && err != ErrNotFound:
			t.Fatalf("Get(%s) = %q, %v; muốn ErrNotFound", k, v, err)
		}
	}
	checkScan(t, s, m, "", "\xff")
}

// TestStoreModel: 4000 thao tác ngẫu nhiên (đủ để B-Tree tách trang nhiều lần, LSM
// đẩy memtable xuống đĩa), đối chiếu với map sau mỗi chặng, đóng rồi mở lại.
func TestStoreModel(t *testing.T) {
	for _, en := range engines {
		t.Run(en.name, func(t *testing.T) {
			todotest.Requires(t, engineFuncs(en.e)...)
			dir := t.TempDir()
			s := openDir(t, dir, en.e)
			m := model{}
			rng := rand.New(rand.NewSource(42))
			const keys = 600
			for op := 0; op < 4000; op++ {
				k := fmt.Sprintf("k%05d", rng.Intn(keys))
				switch r := rng.Intn(10); {
				case r < 7:
					v := fmt.Sprintf("v%d-%s", op, bytes.Repeat([]byte("x"), rng.Intn(120)))
					if err := s.Put([]byte(k), []byte(v)); err != nil {
						t.Fatalf("op %d Put: %v", op, err)
					}
					m[k] = v
				default:
					if err := s.Delete([]byte(k)); err != nil && err != ErrNotFound {
						t.Fatalf("op %d Delete: %v", op, err)
					}
					delete(m, k)
				}
				if op%1000 == 999 {
					checkAll(t, s, m, keys)
					checkScan(t, s, m, "k00100", "k00200")
				}
			}
			if err := s.Close(); err != nil {
				t.Fatalf("Close: %v", err)
			}
			s2 := openDir(t, dir, en.e)
			checkAll(t, s2, m, keys)
		})
	}
}

// TestReopen: dữ liệu đã ack phải còn sau khi đóng và mở lại.
func TestReopen(t *testing.T) {
	todotest.Requires(t, btreeStoreFuncs...)
	dir := t.TempDir()
	s := openDir(t, dir, EngineBTree)
	for i := 0; i < 1000; i++ {
		if err := s.Put([]byte(fmt.Sprintf("k%05d", i)), []byte("v")); err != nil {
			t.Fatal(err)
		}
	}
	s.Close()
	s = openDir(t, dir, EngineBTree)
	for _, i := range []int{0, 500, 999} {
		if _, err := s.Get([]byte(fmt.Sprintf("k%05d", i))); err != nil {
			t.Fatalf("mất key k%05d sau khi mở lại: %v", i, err)
		}
	}
}

func TestStoreClosed(t *testing.T) {
	s := openTemp(t, EngineBTree)
	s.Close()
	if err := s.Put([]byte("a"), nil); err != ErrClosed {
		t.Fatalf("Put sau Close = %v, muốn ErrClosed", err)
	}
}

func FuzzDecodeRecord(f *testing.F) {
	f.Add([]byte{0, 0, 0, 0})
	f.Fuzz(func(t *testing.T, b []byte) {
		todotest.Requires(t, codecFuncs...)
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
