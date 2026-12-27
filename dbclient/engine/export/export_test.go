package export

import (
	"bytes"
	"context"
	"encoding/json"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

// fakeCursor trả các trang cố định.
type fakeCursor struct {
	cols  []driver.Column
	pages []driver.Page
	i     int
}

func (f *fakeCursor) Columns() []driver.Column { return f.cols }
func (f *fakeCursor) Next(ctx context.Context) (*driver.Page, bool, error) {
	if f.i >= len(f.pages) {
		return &driver.Page{}, true, nil
	}
	p := &f.pages[f.i]
	f.i++
	return p, f.i >= len(f.pages), nil
}
func (f *fakeCursor) Tag() string  { return "SELECT 3" }
func (f *fakeCursor) Close() error { return nil }

func val(s string) driver.Value { return driver.Value{Text: []byte(s)} }

func sample() *fakeCursor {
	return &fakeCursor{
		cols: []driver.Column{{Name: "id"}, {Name: "ghi_chu"}},
		pages: []driver.Page{
			{Rows: [][]driver.Value{{val("1"), val("a,b")}, {val("2"), val(`nói "chào"`)}}},
			{Rows: [][]driver.Value{{val("3"), {Null: true}}}},
		},
	}
}

func TestWriteCSV(t *testing.T) {
	todotest.Requires(t, "export:WriteCSV")
	var b bytes.Buffer
	n, err := WriteCSV(context.Background(), &b, sample(), "")
	if err != nil || n != 3 {
		t.Fatalf("n=%d err=%v", n, err)
	}
	want := "id,ghi_chu\n1,\"a,b\"\n2,\"nói \"\"chào\"\"\"\n3,\n"
	if b.String() != want {
		t.Errorf("được\n%q\nmuốn\n%q", b.String(), want)
	}
}

func TestWriteJSON(t *testing.T) {
	todotest.Requires(t, "export:WriteJSON")
	var b bytes.Buffer
	if _, err := WriteJSON(context.Background(), &b, sample()); err != nil {
		t.Fatal(err)
	}
	var got []map[string]*string
	if err := json.Unmarshal(b.Bytes(), &got); err != nil {
		t.Fatalf("JSON không hợp lệ: %v\n%s", err, b.String())
	}
	if len(got) != 3 || *got[1]["ghi_chu"] != `nói "chào"` || got[2]["ghi_chu"] != nil {
		t.Errorf("nội dung sai: %s", b.String())
	}
}
