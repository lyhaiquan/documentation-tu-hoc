package pgwire

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/binary"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todotest"
)

// frame ghép một tin backend để làm dữ liệu test.
func frame(typ byte, body []byte) []byte {
	out := []byte{typ, 0, 0, 0, 0}
	binary.BigEndian.PutUint32(out[1:], uint32(len(body)+4))
	return append(out, body...)
}

func TestReadMessage(t *testing.T) {
	todotest.Requires(t, "pgwire:Reader.ReadMessage")
	in := append(frame('Z', []byte{'I'}), frame('C', []byte("SELECT 1\x00"))...)
	r := NewReader(bytes.NewReader(in))
	typ, body, err := r.ReadMessage()
	if err != nil || typ != 'Z' || string(body) != "I" {
		t.Fatalf("tin 1 = %q %q %v", typ, body, err)
	}
	typ, body, err = r.ReadMessage()
	if err != nil || typ != 'C' || string(body) != "SELECT 1\x00" {
		t.Fatalf("tin 2 = %q %q %v", typ, body, err)
	}
	// Đuôi bị cắt: phải là lỗi, không được panic.
	r = NewReader(bytes.NewReader(frame('D', make([]byte, 10))[:8]))
	if _, _, err := r.ReadMessage(); err == nil {
		t.Fatal("tin bị cắt cụt phải trả lỗi")
	}
	// Độ dài < 4 là lỗi giao thức.
	r = NewReader(bytes.NewReader([]byte{'D', 0, 0, 0, 2}))
	if _, _, err := r.ReadMessage(); err == nil {
		t.Fatal("độ dài < 4 phải trả lỗi")
	}
}

func TestStartupBytes(t *testing.T) {
	todotest.Requires(t, "pgwire:Builder.Startup")
	var b Builder
	if err := b.Startup("quan", "app", nil); err != nil {
		t.Fatal(err)
	}
	out := b.Out()
	if int(binary.BigEndian.Uint32(out)) != len(out) {
		t.Fatalf("độ dài khai %d, thật %d", binary.BigEndian.Uint32(out), len(out))
	}
	if binary.BigEndian.Uint32(out[4:]) != protocolVersion {
		t.Fatal("sai phiên bản giao thức")
	}
	if !bytes.Contains(out, []byte("user\x00quan\x00")) || !bytes.Contains(out, []byte("database\x00app\x00")) {
		t.Fatalf("thiếu cặp user/database: %q", out)
	}
	if out[len(out)-1] != 0 {
		t.Fatal("phải kết thúc bằng byte 0")
	}
	b.Reset()
	if err := b.Startup("a\x00b", "", nil); err == nil {
		t.Fatal("tên có byte 0 phải bị từ chối")
	}
}

func TestParseRowDescriptionAndDataRow(t *testing.T) {
	todotest.Requires(t, "pgwire:parseRowDescription", "pgwire:parseDataRow")
	var rd []byte
	rd = binary.BigEndian.AppendUint16(rd, 2)
	for _, c := range []struct {
		name string
		oid  uint32
	}{{"id", 23}, {"ten", 25}} {
		rd = append(append(rd, c.name...), 0)
		rd = binary.BigEndian.AppendUint32(rd, 16384) // OID bảng
		rd = binary.BigEndian.AppendUint16(rd, 1)
		rd = binary.BigEndian.AppendUint32(rd, c.oid)
		rd = binary.BigEndian.AppendUint16(rd, 0xffff)
		rd = binary.BigEndian.AppendUint32(rd, 0xffffffff)
		rd = binary.BigEndian.AppendUint16(rd, 0)
	}
	cols, err := parseRowDescription(rd)
	if err != nil || len(cols) != 2 || cols[1].Name != "ten" || cols[1].TypeName != "text" || cols[0].TableOID != 16384 {
		t.Fatalf("cột = %+v, %v", cols, err)
	}
	if _, err := parseRowDescription(rd[:len(rd)-3]); err == nil {
		t.Fatal("thân bị cắt phải trả lỗi")
	}

	var dr []byte
	dr = binary.BigEndian.AppendUint16(dr, 2)
	dr = binary.BigEndian.AppendUint32(dr, 1)
	dr = append(dr, '7')
	dr = binary.BigEndian.AppendUint32(dr, 0xffffffff) // NULL
	row, _, err := parseDataRow(dr, nil, nil)
	if err != nil || len(row) != 2 || string(row[0].Text) != "7" || !row[1].Null {
		t.Fatalf("dòng = %+v, %v", row, err)
	}
	// body bị ghi đè sau đó: ô phải đã được copy.
	dr[6] = 'X'
	if string(row[0].Text) != "7" {
		t.Fatal("ô còn trỏ vào body, phải copy ra arena")
	}
}

func TestParseError(t *testing.T) {
	todotest.Requires(t, "pgwire:parseError")
	body := []byte("SERROR\x00C42P01\x00Mrelation \"x\" does not exist\x00P15\x00\x00")
	e, err := parseError(body)
	if err != nil || e.Code != "42P01" || e.Position != 15 || !strings.Contains(e.Message, "does not exist") {
		t.Fatalf("lỗi = %+v, %v", e, err)
	}
}

// TestSCRAMVector dùng đúng vector của RFC 7677 §3 (user "user", mật khẩu "pencil").
func TestSCRAMVector(t *testing.T) {
	todotest.Requires(t, "pgwire:hi", "pgwire:scram.clientFinal", "pgwire:scram.verifyServerFinal")
	s := &scram{user: "user", password: "pencil",
		clientNonce:     "rOprNGfwEbeRWgbNEkqO",
		clientFirstBare: "n=user,r=rOprNGfwEbeRWgbNEkqO"}
	final, err := s.clientFinal("r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0,s=W22ZaJ0SNY7soEsUEjb6gQ==,i=4096")
	if err != nil {
		t.Fatal(err)
	}
	want := "c=biws,r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0,p=dHzbZapWIk4jUhN+Ute9ytag9zjfMHgsqmmiz7AndVQ="
	if final != want {
		t.Fatalf("client-final\n got %s\nwant %s", final, want)
	}
	if err := s.verifyServerFinal("v=6rriTRBi23WpRR/wtup+mMhUZUn/dB5nLTJRsjl95G4="); err != nil {
		t.Fatalf("chữ ký server đúng mà bị từ chối: %v", err)
	}
	if err := s.verifyServerFinal("v=" + base64.StdEncoding.EncodeToString(make([]byte, 32))); err == nil {
		t.Fatal("chữ ký server sai mà vẫn nhận")
	}
	if _, err := s.clientFinal("r=NONCE_KHAC,s=W22ZaJ0SNY7soEsUEjb6gQ==,i=4096"); err == nil {
		t.Fatal("nonce server không nối tiếp nonce client phải bị từ chối")
	}
}

func TestClientFirstEscapes(t *testing.T) {
	todotest.Requires(t, "pgwire:scram.clientFirst")
	s := &scram{user: "a,b=c"}
	msg, err := s.clientFirst()
	if err != nil || !strings.HasPrefix(msg, "n,,n=a=2Cb=3Dc,r=") || len(s.clientNonce) < 16 {
		t.Fatalf("client-first = %q, %v", msg, err)
	}
}

// ---- Test cần Postgres thật: make pg-test DBC_PG_DSN=postgres://u:p@host:port/db ----

func pgConfig(t *testing.T) driver.Config {
	dsn := os.Getenv("DBC_PG_DSN")
	if dsn == "" {
		t.Skip("bỏ qua: chưa đặt DBC_PG_DSN")
	}
	cfg, err := ParseDSN(dsn)
	if err != nil {
		t.Fatal(err)
	}
	return cfg
}

func TestPGSelectOne(t *testing.T) {
	cfg := pgConfig(t)
	todotest.Requires(t, "pgwire:Connect", "pgwire:Conn.SimpleQuery")
	c, err := Connect(context.Background(), cfg)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	res, err := c.SimpleQuery(context.Background(), "SELECT 1 AS mot")
	if err != nil || len(res) != 1 || string(res[0].Rows[0][0].Text) != "1" {
		t.Fatalf("SELECT 1 = %+v, %v", res, err)
	}
}

func TestPGPaging(t *testing.T) {
	cfg := pgConfig(t)
	todotest.Requires(t, "pgwire:Connect", "pgwire:Conn.Query", "pgwire:Portal.Next", "pgwire:Portal.Close")
	c, err := Connect(context.Background(), cfg)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	p, err := c.Query(context.Background(), "SELECT g FROM generate_series(1, 1234) g", nil, 500)
	if err != nil {
		t.Fatal(err)
	}
	total, pages := 0, 0
	for {
		pg, done, err := p.Next(context.Background())
		if err != nil {
			t.Fatal(err)
		}
		total += len(pg.Rows)
		pages++
		if done {
			break
		}
	}
	if total != 1234 || pages != 3 {
		t.Fatalf("được %d dòng trong %d trang, muốn 1234 trong 3", total, pages)
	}
	if err := p.Close(); err != nil {
		t.Fatal(err)
	}
	if c.TxStatus() != driver.TxIdle {
		t.Fatalf("sau Close, giao dịch phải đóng (I), đang %q", c.TxStatus())
	}
}

func TestPGCancel(t *testing.T) {
	cfg := pgConfig(t)
	todotest.Requires(t, "pgwire:Connect", "pgwire:Conn.SimpleQuery", "pgwire:SendCancel")
	c, err := Connect(context.Background(), cfg)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	go func() {
		time.Sleep(200 * time.Millisecond)
		_ = SendCancel(context.Background(), cfg.Addr(), c.pid, c.secret)
	}()
	start := time.Now()
	_, err = c.SimpleQuery(context.Background(), "SELECT pg_sleep(30)")
	if err == nil || time.Since(start) > 5*time.Second {
		t.Fatalf("hủy không có tác dụng: %v sau %v", err, time.Since(start))
	}
	if res, err := c.SimpleQuery(context.Background(), "SELECT 2"); err != nil || len(res) != 1 {
		t.Fatalf("sau khi hủy, kết nối phải dùng tiếp được: %v", err)
	}
}

func BenchmarkReadMessage(b *testing.B) {
	todotest.Requires(b, "pgwire:Reader.ReadMessage")
	one := frame('D', bytes.Repeat([]byte{1}, 40))
	in := bytes.Repeat(one, 1024)
	rd := bytes.NewReader(in)
	r := NewReader(rd)
	b.ReportAllocs()
	b.SetBytes(int64(len(one)))
	for i := 0; i < b.N; i++ {
		if i%1024 == 0 {
			rd.Reset(in)
			r = NewReader(rd)
		}
		if _, _, err := r.ReadMessage(); err != nil {
			b.Fatal(err)
		}
	}
}

func BenchmarkHi(b *testing.B) {
	todotest.Requires(b, "pgwire:hi")
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		if _, err := hi([]byte("pencil"), []byte("salt"), 4096); err != nil {
			b.Fatal(err)
		}
	}
}

func BenchmarkParseDataRow(b *testing.B) {
	todotest.Requires(b, "pgwire:parseDataRow")
	var dr []byte
	dr = binary.BigEndian.AppendUint16(dr, 10)
	for i := 0; i < 10; i++ {
		dr = binary.BigEndian.AppendUint32(dr, 8)
		dr = append(dr, "12345678"...)
	}
	var row []driver.Value
	arena := make([]byte, 0, 500*10*8)
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		if i%500 == 0 {
			arena = arena[:0]
		}
		var err error
		if row, arena, err = parseDataRow(dr, row[:0], arena); err != nil {
			b.Fatal(err)
		}
	}
}

func TestParseDSN(t *testing.T) {
	cfg, err := ParseDSN("postgres://u:p%40ss@db.local:6543/app?sslmode=require&options=-c%20search_path%3Dx")
	if err != nil || cfg.Host != "db.local" || cfg.Port != 6543 || cfg.Password != "p@ss" ||
		cfg.Database != "app" || cfg.SSLMode != "require" || cfg.Params["options"] != "-c search_path=x" {
		t.Fatalf("cfg = %+v, %v", cfg, err)
	}
}
