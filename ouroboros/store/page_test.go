package store

// Test slotted page. Trang được dựng bằng BufferPool.NewPage (trang rỗng đã có
// header), nên test cần cả buffer pool. Chạy: go test -run 'Page' -v ./store/
// Đọc kèm: Database Internals Ch3, mục Page Structure › Slotted Pages.

import (
	"bytes"
	"errors"
	"fmt"
	"math/rand"
	"path/filepath"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

func newPoolT(t *testing.T, frames int) (*BufferPool, string) {
	t.Helper()
	path := filepath.Join(t.TempDir(), "data.db")
	bp, err := NewBufferPool(path, 4096, frames)
	if err != nil {
		t.Fatalf("NewBufferPool: %v", err)
	}
	t.Cleanup(func() { bp.Close() })
	return bp, path
}

func newPageT(t *testing.T) *Page {
	t.Helper()
	bp, _ := newPoolT(t, 4)
	p, err := bp.NewPage()
	if err != nil {
		t.Fatalf("NewPage: %v", err)
	}
	return p
}

var pageTestFuncs = with(pageFuncs, "store:NewBufferPool", "store:BufferPool.NewPage")

// insertSorted chèn qua SearchSlot giống cách BTree làm.
func insertSorted(p *Page, k, v []byte) error {
	idx, found := p.SearchSlot(k)
	if found {
		return fmt.Errorf("key %q đã có", k)
	}
	return p.InsertCell(idx, k, v)
}

func pageKeys(t *testing.T, p *Page, n int) [][]byte {
	t.Helper()
	var out [][]byte
	for i := 0; i < n; i++ {
		k, _, err := p.Cell(i)
		if err != nil {
			t.Fatalf("Cell(%d): %v", i, err)
		}
		out = append(out, append([]byte(nil), k...))
	}
	return out
}

func TestPageInsertSearchOrder(t *testing.T) {
	todotest.Requires(t, pageTestFuncs...)
	p := newPageT(t)
	rng := rand.New(rand.NewSource(1))
	n := 20
	for _, i := range rng.Perm(n) {
		k := []byte(fmt.Sprintf("k%03d", i))
		if err := insertSorted(p, k, []byte(fmt.Sprintf("v%d", i))); err != nil {
			t.Fatalf("chèn %s: %v", k, err)
		}
	}
	keys := pageKeys(t, p, n)
	for i := 0; i < n; i++ {
		if want := fmt.Sprintf("k%03d", i); string(keys[i]) != want {
			t.Fatalf("slot %d có key %q, muốn %q: slot phải theo thứ tự key", i, keys[i], want)
		}
		idx, found := p.SearchSlot([]byte(fmt.Sprintf("k%03d", i)))
		if !found || idx != i {
			t.Fatalf("SearchSlot(k%03d) = (%d, %v), muốn (%d, true)", i, idx, found, i)
		}
		_, v, _ := p.Cell(i)
		if want := fmt.Sprintf("v%d", i); string(v) != want {
			t.Fatalf("Cell(%d).val = %q, muốn %q", i, v, want)
		}
	}
	// Không có: trả vị trí chèn đúng.
	if idx, found := p.SearchSlot([]byte("k005x")); found || idx != 6 {
		t.Fatalf("SearchSlot(k005x) = (%d, %v), muốn (6, false)", idx, found)
	}
	if idx, found := p.SearchSlot([]byte("a")); found || idx != 0 {
		t.Fatalf("SearchSlot(a) = (%d, %v), muốn (0, false)", idx, found)
	}
	if idx, found := p.SearchSlot([]byte("z")); found || idx != n {
		t.Fatalf("SearchSlot(z) = (%d, %v), muốn (%d, false)", idx, found, n)
	}
	if err := p.InsertCell(n+5, []byte("zz"), nil); err == nil {
		t.Fatal("InsertCell với idx ngoài [0, nSlots] phải lỗi")
	}
}

// TestPageFullThenCompact: chèn tới khi đầy, xóa một nửa, rồi chèn lại đúng chừng ấy
// phải thành công (InsertCell tự Compact khi tổng chỗ trống đủ).
func TestPageFullThenCompact(t *testing.T) {
	todotest.Requires(t, pageTestFuncs...)
	p := newPageT(t)
	val := bytes.Repeat([]byte("v"), 100)
	n := 0
	for {
		err := insertSorted(p, []byte(fmt.Sprintf("key-%011d", n)), val)
		if errors.Is(err, ErrPageFull) {
			break
		}
		if err != nil {
			t.Fatalf("chèn thứ %d: %v", n, err)
		}
		n++
		if n > 1000 {
			t.Fatal("trang 4 KB không thể chứa 1000 cell 116 byte: InsertCell không báo ErrPageFull")
		}
	}
	// 4096 byte, mỗi cell ~ 116 B dữ liệu + slot 4 B + đầu cell: phải được ít nhất 25.
	if n < 25 {
		t.Fatalf("trang chỉ chứa %d cell, quá ít: kiểm lại cách tính chỗ trống", n)
	}
	// Xóa các slot chẵn (từ cuối về để chỉ số không trôi).
	deleted := 0
	for i := n - 1; i >= 0; i-- {
		if i%2 == 0 {
			if err := p.DeleteCell(i); err != nil {
				t.Fatalf("DeleteCell(%d): %v", i, err)
			}
			deleted++
		}
	}
	for i := 0; i < deleted; i++ {
		if err := insertSorted(p, []byte(fmt.Sprintf("new-%011d", i)), val); err != nil {
			t.Fatalf("chèn lại %d/%d sau khi xóa: %v (lỗ do xóa phải dùng lại được)", i, deleted, err)
		}
	}
	// Các cell lẻ cũ vẫn nguyên.
	for i := 1; i < n; i += 2 {
		k := []byte(fmt.Sprintf("key-%011d", i))
		idx, found := p.SearchSlot(k)
		if !found {
			t.Fatalf("mất %s sau khi Compact", k)
		}
		_, v, _ := p.Cell(idx)
		if !bytes.Equal(v, val) {
			t.Fatalf("value của %s hỏng sau Compact", k)
		}
	}
	// Compact gọi trực tiếp cũng không được làm mất gì.
	p.Compact()
	if _, found := p.SearchSlot([]byte(fmt.Sprintf("key-%011d", 1))); !found {
		t.Fatal("Compact làm mất cell")
	}
}

func TestPageChecksum(t *testing.T) {
	todotest.Requires(t, with(pageTestFuncs, checksumFuncs...)...)
	p := newPageT(t)
	if err := insertSorted(p, []byte("k"), []byte("v")); err != nil {
		t.Fatal(err)
	}
	p.SealChecksum()
	if err := p.VerifyChecksum(); err != nil {
		t.Fatalf("vừa Seal xong mà Verify lỗi: %v", err)
	}
	for _, off := range []int{4, len(p.Data) / 2, len(p.Data) - 1} {
		p.Data[off] ^= 0x01
		if err := p.VerifyChecksum(); err == nil {
			t.Fatalf("lật 1 bit ở byte %d mà VerifyChecksum không phát hiện", off)
		}
		p.Data[off] ^= 0x01
	}
}
