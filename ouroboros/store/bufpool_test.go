package store

// Test buffer pool: dữ liệu phải sống sót qua việc bị đá ra đĩa và qua lần mở lại.
// Chạy: go test -run 'Pool' -v ./store/
// Đọc kèm: Database Internals Ch5, mục Buffer Management; OSTEP Ch22 (CLOCK).

import (
	"fmt"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

// writeMarker ghi một cell đánh dấu vào trang rồi Unpin dirty.
func writeMarker(t *testing.T, bp *BufferPool, p *Page, tag string) {
	t.Helper()
	if err := p.InsertCell(0, []byte("marker"), []byte(tag)); err != nil {
		t.Fatalf("InsertCell vào trang %d: %v", p.ID, err)
	}
	bp.Unpin(p, true)
}

func readMarker(t *testing.T, bp *BufferPool, id PageID) string {
	t.Helper()
	p, err := bp.Fetch(id)
	if err != nil {
		t.Fatalf("Fetch(%d): %v", id, err)
	}
	defer bp.Unpin(p, false)
	if p.ID != id {
		t.Fatalf("Fetch(%d) trả trang ID %d", id, p.ID)
	}
	_, v, err := p.Cell(0)
	if err != nil {
		t.Fatalf("trang %d: Cell(0): %v", id, err)
	}
	return string(v)
}

// TestPoolEvictKeepsData: 3 frame, 12 trang → buộc phải đá trang bẩn ra đĩa; đọc lại
// mọi trang phải đúng nội dung.
func TestPoolEvictKeepsData(t *testing.T) {
	todotest.Requires(t, poolFuncs...)
	bp, _ := newPoolT(t, 3)
	ids := map[PageID]string{}
	for i := 0; i < 12; i++ {
		p, err := bp.NewPage()
		if err != nil {
			t.Fatalf("NewPage thứ %d (3 frame, trang trước đã Unpin): %v", i, err)
		}
		if p.ID == 0 {
			t.Fatal("trang 0 dành cho header file, NewPage không được trả ID 0")
		}
		if _, dup := ids[p.ID]; dup {
			t.Fatalf("NewPage trả trùng ID %d", p.ID)
		}
		tag := fmt.Sprintf("trang-%d", i)
		ids[p.ID] = tag
		writeMarker(t, bp, p, tag)
	}
	for id, tag := range ids {
		if got := readMarker(t, bp, id); got != tag {
			t.Fatalf("trang %d có %q, muốn %q: trang bẩn bị đá ra mà không ghi xuống đĩa?", id, got, tag)
		}
	}
	st := bp.Stats()
	if st.Evictions == 0 || st.Misses == 0 {
		t.Fatalf("12 trang qua 3 frame mà Stats = %+v: phải có Evictions và Misses", st)
	}
	// Đọc lại một trang vừa đọc → hit.
	var any PageID
	for id := range ids {
		any = id
		break
	}
	readMarker(t, bp, any)
	before := bp.Stats().Hits
	readMarker(t, bp, any)
	if bp.Stats().Hits <= before {
		t.Fatal("đọc lại trang đang nằm trong RAM phải tăng Hits")
	}
}

// TestPoolReopen: FlushAll rồi đóng, mở lại file → còn đủ trang.
func TestPoolReopen(t *testing.T) {
	todotest.Requires(t, poolFuncs...)
	bp, path := newPoolT(t, 4)
	ids := map[PageID]string{}
	for i := 0; i < 6; i++ {
		p, err := bp.NewPage()
		if err != nil {
			t.Fatal(err)
		}
		tag := fmt.Sprintf("bền-%d", i)
		ids[p.ID] = tag
		writeMarker(t, bp, p, tag)
	}
	if err := bp.FlushAll(); err != nil {
		t.Fatalf("FlushAll: %v", err)
	}
	if err := bp.Close(); err != nil {
		t.Fatal(err)
	}
	bp2, err := NewBufferPool(path, 4096, 4)
	if err != nil {
		t.Fatalf("mở lại: %v", err)
	}
	defer bp2.Close()
	for id, tag := range ids {
		if got := readMarker(t, bp2, id); got != tag {
			t.Fatalf("sau khi mở lại trang %d có %q, muốn %q", id, got, tag)
		}
	}
	// Trang mới sau khi mở lại không được trùng trang cũ.
	p, err := bp2.NewPage()
	if err != nil {
		t.Fatal(err)
	}
	if _, dup := ids[p.ID]; dup {
		t.Fatalf("NewPage sau khi mở lại trả ID %d trùng trang cũ (nPages không được lưu?)", p.ID)
	}
	bp2.Unpin(p, false)
}

// TestPoolWrongPageSize: mở file đã tạo với pageSize khác → phải lỗi (comment
// NewBufferPool, "Lỗi phải bắt").
func TestPoolWrongPageSize(t *testing.T) {
	todotest.Requires(t, poolFuncs...)
	bp, path := newPoolT(t, 2)
	if err := bp.FlushAll(); err != nil {
		t.Fatal(err)
	}
	bp.Close()
	if bp2, err := NewBufferPool(path, 8192, 2); err == nil {
		bp2.Close()
		t.Fatal("file tạo với trang 4096 mà mở với 8192 không lỗi")
	}
}
