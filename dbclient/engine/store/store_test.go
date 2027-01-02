package store

import (
	"bytes"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

func TestProfilesRoundTrip(t *testing.T) {
	todotest.Requires(t, "store:OpenFileStore", "store:FileStore.SaveProfile", "store:FileStore.Profile", "store:FileStore.Profiles", "store:FileStore.Close")
	dir := t.TempDir()
	s, err := OpenFileStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	p := Profile{ID: "p1", Name: "local", Driver: "postgres", Host: "127.0.0.1", Port: 5432, CreatedAt: time.Now().UTC()}
	if err := s.SaveProfile(p); err != nil {
		t.Fatal(err)
	}
	s.Close()
	fi, err := os.Stat(filepath.Join(dir, "profiles.json"))
	if err != nil || fi.Mode().Perm() != 0o600 {
		t.Errorf("profiles.json phải có quyền 0600: %v %v", fi, err)
	}
	s2, _ := OpenFileStore(dir)
	defer s2.Close()
	got, err := s2.Profile("p1")
	if err != nil || got.Host != "127.0.0.1" {
		t.Fatalf("đọc lại sai: %+v %v", got, err)
	}
	if _, err := s2.Profile("không-có"); err != ErrNotFound {
		t.Errorf("muốn ErrNotFound, được %v", err)
	}
}

func TestHistoryConcurrentAndTornLine(t *testing.T) {
	todotest.Requires(t, "store:OpenFileStore", "store:FileStore.AppendHistory", "store:FileStore.SearchHistory", "store:FileStore.Close")
	dir := t.TempDir()
	s, err := OpenFileStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	for g := 0; g < 8; g++ {
		wg.Add(1)
		go func(g int) {
			defer wg.Done()
			for i := 0; i < 100; i++ {
				s.AppendHistory(HistoryEntry{ProfileID: "p1", SQL: fmt.Sprintf("select %d -- g%d", i, g)})
			}
		}(g)
	}
	wg.Wait()
	s.Close()
	// Giả lập tắt máy giữa lúc ghi: dòng cuối dở dang.
	f, _ := os.OpenFile(filepath.Join(dir, "history.jsonl"), os.O_APPEND|os.O_WRONLY, 0)
	f.WriteString(`{"id":999,"sql":"sel`)
	f.Close()
	s2, err := OpenFileStore(dir)
	if err != nil {
		t.Fatalf("dòng cuối hỏng không được làm hỏng cả kho: %v", err)
	}
	defer s2.Close()
	all, _ := s2.SearchHistory("p1", "SELECT", 10000)
	if len(all) != 800 {
		t.Errorf("muốn 800 dòng, được %d", len(all))
	}
	id, _ := s2.AppendHistory(HistoryEntry{ProfileID: "p1", SQL: "x"})
	if id != 801 {
		t.Errorf("ID tiếp theo muốn 801, được %d", id)
	}
	top, _ := s2.SearchHistory("p1", "", 1)
	if len(top) != 1 || top[0].SQL != "x" {
		t.Errorf("mới nhất phải đứng đầu: %+v", top)
	}
}

func TestSealOpen(t *testing.T) {
	todotest.Requires(t, "store:Seal", "store:Open", "store:LoadOrCreateKey")
	dir := t.TempDir()
	k, err := LoadOrCreateKey(filepath.Join(dir, "key"))
	if err != nil || len(k) != KeySize {
		t.Fatalf("khóa: %v %d", err, len(k))
	}
	k2, _ := LoadOrCreateKey(filepath.Join(dir, "key"))
	if !bytes.Equal(k, k2) {
		t.Fatal("lần hai phải đọc lại đúng khóa cũ")
	}
	a, _ := Seal(k, []byte("mật-khẩu"), []byte("p1"))
	b, _ := Seal(k, []byte("mật-khẩu"), []byte("p1"))
	if bytes.Equal(a, b) {
		t.Error("hai lần Seal giống hệt nhau: nonce bị lặp")
	}
	if pt, err := Open(k, a, []byte("p1")); err != nil || string(pt) != "mật-khẩu" {
		t.Errorf("Open sai: %q %v", pt, err)
	}
	if _, err := Open(k, a, []byte("p2")); err == nil {
		t.Error("sai aad phải lỗi")
	}
	a[len(a)-1] ^= 1
	if _, err := Open(k, a, []byte("p1")); err == nil {
		t.Error("dữ liệu bị sửa phải lỗi")
	}
}

func BenchmarkAppendHistory(b *testing.B) {
	todotest.Requires(b, "store:OpenFileStore", "store:FileStore.AppendHistory")
	s, _ := OpenFileStore(b.TempDir())
	defer s.Close()
	e := HistoryEntry{ProfileID: "p1", SQL: "select * from users where id = 1"}
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		s.AppendHistory(e)
	}
}
