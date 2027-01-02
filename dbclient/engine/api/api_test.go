package api

import (
	"bytes"
	"encoding/binary"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

// decodeBatch là bộ giải mã THAM CHIẾU của DBCB, viết sẵn để test EncodeBatch. Phía
// Rust (crate grid) phải cho cùng kết quả trên api/fixtures/batch-*.bin.
func decodeBatch(b []byte) (ncols, nrows int, cells [][]*string, err error) {
	if len(b) < 16 || string(b[:4]) != BatchMagic || b[4] != BatchVersion {
		return 0, 0, nil, errors.New("header sai")
	}
	ncols = int(binary.LittleEndian.Uint32(b[8:]))
	nrows = int(binary.LittleEndian.Uint32(b[12:]))
	p := 16
	cells = make([][]*string, nrows)
	for i := range cells {
		cells[i] = make([]*string, ncols)
	}
	for c := 0; c < ncols; c++ {
		nm := (nrows + 7) / 8
		if p+nm+4*(nrows+1)+4 > len(b) {
			return 0, 0, nil, errors.New("thiếu byte")
		}
		nullmap := b[p : p+nm]
		p += nm
		offs := make([]uint32, nrows+1)
		for i := range offs {
			offs[i] = binary.LittleEndian.Uint32(b[p:])
			p += 4
		}
		dl := int(binary.LittleEndian.Uint32(b[p:]))
		p += 4
		if dl != int(offs[nrows]) || p+dl > len(b) {
			return 0, 0, nil, errors.New("datalen sai")
		}
		data := b[p : p+dl]
		p += dl
		for i := 0; i < nrows; i++ {
			if nullmap[i/8]&(1<<(i%8)) != 0 {
				continue
			}
			s := string(data[offs[i]:offs[i+1]])
			cells[i][c] = &s
		}
	}
	if p != len(b) {
		return 0, 0, nil, errors.New("thừa byte")
	}
	return
}

func tv(s string) driver.Value { return driver.Value{Text: []byte(s)} }

func TestEncodeBatchRoundTrip(t *testing.T) {
	todotest.Requires(t, "api:EncodeBatch")
	page := &driver.Page{Rows: [][]driver.Value{
		{tv("1"), tv("An"), {Null: true}},
		{tv("2"), tv(""), tv("Hà Nội")},
		{tv("3"), {Null: true}, tv("x")},
	}}
	b, err := EncodeBatch(nil, 3, page)
	if err != nil {
		t.Fatal(err)
	}
	nc, nr, cells, err := decodeBatch(b)
	if err != nil || nc != 3 || nr != 3 {
		t.Fatalf("giải mã: %v nc=%d nr=%d", err, nc, nr)
	}
	if *cells[1][2] != "Hà Nội" || cells[0][2] != nil || *cells[1][1] != "" || cells[2][1] != nil {
		t.Errorf("ô sai: rỗng và NULL phải khác nhau")
	}
	if _, err := EncodeBatch(nil, 2, page); err == nil {
		t.Error("số ô khác ncols phải lỗi")
	}
}

// TestBatchFixture so với tệp mẫu dùng chung với Rust. Tệp chưa có thì sinh ra bằng
// DBC_WRITE_FIXTURES=1 go test ./api -run Fixture (sau khi EncodeBatch xong).
func TestBatchFixture(t *testing.T) {
	todotest.Requires(t, "api:EncodeBatch")
	page := &driver.Page{Rows: [][]driver.Value{{tv("1"), tv("An")}, {tv("2"), {Null: true}}}}
	b, err := EncodeBatch(nil, 2, page)
	if err != nil {
		t.Fatal(err)
	}
	p := filepath.Join("..", "..", "api", "fixtures", "batch-2x2.bin")
	if os.Getenv("DBC_WRITE_FIXTURES") == "1" {
		os.WriteFile(p, b, 0o644)
	}
	want, err := os.ReadFile(p)
	if err != nil {
		t.Skipf("chưa có %s", p)
	}
	if !bytes.Equal(b, want) {
		t.Errorf("khác tệp mẫu dùng chung với Rust")
	}
}

// TestEventFixtures: mọi tệp api/fixtures/event-*.json phải giải mã được thành Event
// và mã hóa lại không mất trường. Không phụ thuộc hàm trống nào.
func TestEventFixtures(t *testing.T) {
	files, _ := filepath.Glob(filepath.Join("..", "..", "api", "fixtures", "event-*.json"))
	for _, f := range files {
		raw, _ := os.ReadFile(f)
		var ev Event
		dec := json.NewDecoder(bytes.NewReader(raw))
		dec.DisallowUnknownFields()
		if err := dec.Decode(&ev); err != nil {
			t.Errorf("%s: %v", filepath.Base(f), err)
		}
		if ev.Type == "" || ev.Seq == 0 {
			t.Errorf("%s: thiếu type hoặc seq", filepath.Base(f))
		}
	}
}

func TestSSEFormat(t *testing.T) {
	todotest.Requires(t, "api:NewSSE", "api:SSEWriter.Send")
	rec := httptest.NewRecorder()
	s, err := NewSSE(rec)
	if err != nil {
		t.Fatal(err)
	}
	s.Send(Event{Seq: 7, Type: "done", Tag: "SELECT 1\nmalicious: x"})
	body := rec.Body.String()
	if rec.Header().Get("Content-Type") != "text/event-stream" {
		t.Errorf("Content-Type sai")
	}
	if !strings.HasPrefix(body, "id: 7\nevent: done\ndata: {") || !strings.HasSuffix(body, "}\n\n") {
		t.Errorf("khung SSE sai:\n%q", body)
	}
	if strings.Count(body, "\n") != 4 {
		t.Errorf("xuống dòng trong dữ liệu phải được escape:\n%q", body)
	}
}

func TestAuth(t *testing.T) {
	todotest.Requires(t, "api:Server.auth")
	srv := New("bí-mật", nil, nil, nil)
	do := func(host, tok string) int {
		r := httptest.NewRequest("GET", "/v1/history", nil)
		r.Host = host
		if tok != "" {
			r.Header.Set("Authorization", "Bearer "+tok)
		}
		w := httptest.NewRecorder()
		srv.ServeHTTP(w, r)
		return w.Code
	}
	if c := do("127.0.0.1:47800", ""); c != http.StatusUnauthorized {
		t.Errorf("không token: muốn 401, được %d", c)
	}
	if c := do("evil.example:47800", "bí-mật"); c != http.StatusUnauthorized {
		t.Errorf("Host lạ: muốn 401, được %d", c)
	}
	if c := do("127.0.0.1:47800", "bí-mật"); c == http.StatusUnauthorized {
		t.Errorf("đúng token mà vẫn 401")
	}
}

func TestHealth(t *testing.T) {
	srv := New("x", nil, nil, nil)
	w := httptest.NewRecorder()
	srv.ServeHTTP(w, httptest.NewRequest("GET", "/v1/health", nil))
	var h Health
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &h) != nil || h.API != Version {
		t.Errorf("health sai: %d %s", w.Code, w.Body.String())
	}
}

func BenchmarkEncodeBatch(b *testing.B) {
	todotest.Requires(b, "api:EncodeBatch")
	page := &driver.Page{Rows: make([][]driver.Value, 500)}
	for i := range page.Rows {
		row := make([]driver.Value, 20)
		for c := range row {
			row[c] = tv("12345")
		}
		page.Rows[i] = row
	}
	buf := make([]byte, 0, 1<<20)
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		buf, _ = EncodeBatch(buf[:0], 20, page)
	}
}
