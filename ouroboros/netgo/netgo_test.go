package netgo

// Test cho ouro-net bản Go: mã hóa frame, server (pipelining, panic, idle, giới hạn
// kết nối, tắt êm) và client (multiplex theo ReqID, timeout, kết nối chết).
// Phần kiểm tra là thước đo, viết đầy đủ; hàm còn trống thì test báo "CHƯA LÀM".
//
// Test giả định thứ tự trường trong header như doc.go (magic, ver, opcode, req_id,
// len) nhưng KHÔNG giả định endian: hỏng magic hay len được tạo bằng cách lật byte
// của một frame do chính WriteFrame của bạn sinh ra.
//
// Đọc:
//   - Learning Go 2e (Bodner), Ch15 “Writing Tests”, mục Fuzzing → go test
//     -fuzz=FuzzReadFrame tìm đầu vào làm ReadFrame panic hoặc cấp phát bừa.
//   - Network Programming with Go (Woodbeck), Ch3 “Reliable TCP Data Streams”,
//     mục Implementing Deadlines → SetDeadline để kết nối im lặng không giữ
//     goroutine mãi.

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"math/rand"
	"net"
	"sync"
	"sync/atomic"
	"testing"
	"testing/iotest"
	"time"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/perf"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todotest"
)

var (
	wireFuncs   = []string{"netgo:ReadFrame", "netgo:WriteFrame"}
	serverFuncs = append([]string{"netgo:Server.Serve", "netgo:Server.handleConn", "netgo:Server.Shutdown"}, wireFuncs...)
	clientFuncs = append([]string{"netgo:Dial", "netgo:Client.Do"}, wireFuncs...)
)

func encode(t testing.TB, f Frame) []byte {
	t.Helper()
	var buf bytes.Buffer
	if err := WriteFrame(&buf, f); err != nil {
		t.Fatalf("WriteFrame: %v", err)
	}
	return buf.Bytes()
}

// ───────────────────────── ReadFrame, WriteFrame ─────────────────────────

func TestFrameRoundTrip(t *testing.T) {
	todotest.Requires(t, wireFuncs...)
	cases := []Frame{
		{Op: OpPut, ReqID: 42, Payload: []byte("hello")},
		{Op: OpPing, ReqID: 0, Payload: nil},
		{Op: OpResponse, ReqID: 1<<64 - 1, Payload: bytes.Repeat([]byte{0xAB}, 70000)},
	}
	var stream bytes.Buffer
	for _, in := range cases {
		b := encode(t, in)
		if len(b) != HeaderSize+len(in.Payload) {
			t.Fatalf("frame %d byte payload phải dài %d byte, được %d", len(in.Payload), HeaderSize+len(in.Payload), len(b))
		}
		stream.Write(b)
	}
	for i, in := range cases { // nhiều frame nối liền trên một dòng byte
		out, err := ReadFrame(&stream)
		if err != nil {
			t.Fatalf("frame %d: %v", i, err)
		}
		if out.Op != in.Op || out.ReqID != in.ReqID || !bytes.Equal(out.Payload, in.Payload) {
			t.Fatalf("frame %d round trip sai: Op %v ReqID %d len %d", i, out.Op, out.ReqID, len(out.Payload))
		}
	}
	if _, err := ReadFrame(&stream); err != io.EOF {
		t.Fatalf("hết dòng đúng ranh giới frame phải trả io.EOF sạch, được %v", err)
	}
}

// Mạng thật trả từng mẩu: ReadFrame phải gom đủ (io.ReadFull).
func TestReadFrameOneByteAtATime(t *testing.T) {
	todotest.Requires(t, wireFuncs...)
	in := Frame{Op: OpGet, ReqID: 7, Payload: []byte("từng byte một")}
	b := encode(t, in)
	out, err := ReadFrame(iotest.OneByteReader(bytes.NewReader(b)))
	if err != nil || out.ReqID != 7 || !bytes.Equal(out.Payload, in.Payload) {
		t.Fatalf("đọc từng byte: %+v, %v", out, err)
	}
	out, err = ReadFrame(iotest.HalfReader(bytes.NewReader(b)))
	if err != nil || !bytes.Equal(out.Payload, in.Payload) {
		t.Fatalf("đọc nửa một: %+v, %v", out, err)
	}
}

// Đứt giữa frame là io.ErrUnexpectedEOF; đứt đúng ranh giới là io.EOF.
func TestReadFrameTruncated(t *testing.T) {
	todotest.Requires(t, wireFuncs...)
	b := encode(t, Frame{Op: OpPut, ReqID: 9, Payload: []byte("0123456789")})
	if _, err := ReadFrame(bytes.NewReader(nil)); err != io.EOF {
		t.Fatalf("0 byte: muốn io.EOF, được %v", err)
	}
	for n := 1; n < len(b); n++ {
		_, err := ReadFrame(bytes.NewReader(b[:n]))
		if !errors.Is(err, io.ErrUnexpectedEOF) {
			t.Fatalf("cắt còn %d/%d byte: muốn io.ErrUnexpectedEOF, được %v", n, len(b), err)
		}
	}
}

func TestReadFrameRejects(t *testing.T) {
	todotest.Requires(t, wireFuncs...)
	good := encode(t, Frame{Op: OpPut, ReqID: 1, Payload: []byte("x")})
	flip := func(i int, v byte) []byte {
		b := append([]byte(nil), good...)
		b[i] ^= v
		return b
	}
	if _, err := ReadFrame(bytes.NewReader(flip(0, 0xFF))); !errors.Is(err, ErrBadMagic) {
		t.Fatalf("magic hỏng: muốn ErrBadMagic, được %v", err)
	}
	if _, err := ReadFrame(bytes.NewReader(flip(4, 0x7F))); !errors.Is(err, ErrBadVersion) {
		t.Fatalf("version lạ: muốn ErrBadVersion, được %v", err)
	}
	huge := append([]byte(nil), good[:HeaderSize]...)
	copy(huge[14:18], []byte{0xFF, 0xFF, 0xFF, 0xFF}) // len = 4 GiB với mọi endian
	r := &countingReader{r: bytes.NewReader(huge)}
	if _, err := ReadFrame(r); !errors.Is(err, ErrTooLarge) {
		t.Fatalf("len 4 GiB: muốn ErrTooLarge, được %v", err)
	}
	if r.n > HeaderSize {
		t.Fatalf("len quá lớn phải bị từ chối ngay sau header, đã đọc %d byte", r.n)
	}
}

type countingReader struct {
	r io.Reader
	n int
}

func (c *countingReader) Read(p []byte) (int, error) {
	n, err := c.r.Read(p)
	c.n += n
	return n, err
}

// Bất kỳ dãy byte nào: không panic, không cấp phát quá MaxPayload; đọc được thì ghi
// lại phải ra đúng các byte đó (mã hóa một-một).
func FuzzReadFrame(f *testing.F) {
	todotest.Requires(f, wireFuncs...)
	var seed bytes.Buffer
	_ = WriteFrame(&seed, Frame{Op: OpGet, ReqID: 3, Payload: []byte("k")})
	f.Add(seed.Bytes())
	f.Add([]byte{})
	f.Add(make([]byte, HeaderSize))
	f.Fuzz(func(t *testing.T, b []byte) {
		fr, err := ReadFrame(bytes.NewReader(b))
		if err != nil {
			return
		}
		if len(fr.Payload) > MaxPayload {
			t.Fatalf("payload %d byte vượt MaxPayload", len(fr.Payload))
		}
		again := encode(t, fr)
		if !bytes.Equal(again, b[:len(again)]) {
			t.Fatalf("đọc rồi ghi lại không ra đúng byte gốc")
		}
	})
}

func BenchmarkReadFrame(b *testing.B) {
	todotest.Requires(b, wireFuncs...)
	raw := encode(b, Frame{Op: OpPut, ReqID: 1, Payload: make([]byte, 100)})
	r := bytes.NewReader(raw)
	b.ReportAllocs()
	b.SetBytes(int64(len(raw)))
	for i := 0; i < b.N; i++ {
		r.Reset(raw)
		if _, err := ReadFrame(r); err != nil {
			b.Fatal(err)
		}
	}
}

func BenchmarkWriteFrame(b *testing.B) {
	todotest.Requires(b, wireFuncs...)
	f := Frame{Op: OpPut, ReqID: 1, Payload: make([]byte, 100)}
	b.ReportAllocs()
	for i := 0; i < b.N; i++ {
		if err := WriteFrame(io.Discard, f); err != nil {
			b.Fatal(err)
		}
	}
}

// ───────────────────────── Server ─────────────────────────

// freeAddr lấy một cổng trống (Server không có hàm trả địa chỉ đang nghe).
func freeAddr(t testing.TB) string {
	t.Helper()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	a := ln.Addr().String()
	ln.Close()
	return a
}

// echo trả lại payload, Op = OpResponse, cùng ReqID. Payload "panic" làm handler
// panic; "sleep" ngủ 200 ms.
var echo = HandlerFunc(func(ctx context.Context, req Frame) Frame {
	switch string(req.Payload) {
	case "panic":
		panic("handler giả panic")
	case "sleep":
		time.Sleep(200 * time.Millisecond)
	}
	return Frame{Op: OpResponse, ReqID: req.ReqID, Payload: append([]byte(nil), req.Payload...)}
})

type testServer struct {
	*Server
	addr  string
	serve chan error
}

func startServer(t *testing.T, cfg Config, h Handler) *testServer {
	t.Helper()
	cfg.Addr = freeAddr(t)
	if cfg.IdleTimeout == 0 {
		cfg.IdleTimeout = 5 * time.Second
	}
	if cfg.WriteTimeout == 0 {
		cfg.WriteTimeout = 5 * time.Second
	}
	s := &testServer{Server: NewServer(cfg, h), addr: cfg.Addr, serve: make(chan error, 1)}
	go func() { s.serve <- s.Serve() }()
	deadline := time.Now().Add(2 * time.Second)
	for { // chờ listener mở
		c, err := net.DialTimeout("tcp", s.addr, 100*time.Millisecond)
		if err == nil {
			c.Close()
			break
		}
		select {
		case err := <-s.serve:
			t.Fatalf("Serve thoát ngay: %v", err)
		default:
		}
		if time.Now().After(deadline) {
			t.Fatalf("sau 2 s chưa nghe ở %s", s.addr)
		}
		time.Sleep(5 * time.Millisecond)
	}
	t.Cleanup(func() {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		if p, done := shutdownWithin(s.Server, ctx, 3*time.Second); !done {
			t.Error("Shutdown khi dọn test treo quá 3 s")
		} else if p != nil {
			t.Errorf("Shutdown khi dọn test panic: %v", p)
		}
	})
	return s
}

// shutdownWithin gọi Shutdown trong goroutine riêng: panic hay treo cũng không kéo
// cả bộ test treo theo.
func shutdownWithin(s *Server, ctx context.Context, d time.Duration) (panicked any, done bool) {
	ch := make(chan any, 1)
	go func() {
		defer func() { ch <- recover() }()
		_ = s.Shutdown(ctx)
	}()
	select {
	case p := <-ch:
		return p, true
	case <-time.After(d):
		return nil, false
	}
}

func rawDial(t *testing.T, addr string) net.Conn {
	t.Helper()
	c, err := net.DialTimeout("tcp", addr, time.Second)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { c.Close() })
	return c
}

func readWithin(t *testing.T, c net.Conn, d time.Duration) (Frame, error) {
	t.Helper()
	_ = c.SetReadDeadline(time.Now().Add(d))
	return ReadFrame(c)
}

// Pipelining: gửi 64 request không chờ, nhận đủ 64 trả lời đúng ReqID.
func TestServerEchoPipelined(t *testing.T) {
	todotest.Requires(t, serverFuncs...)
	s := startServer(t, Config{MaxConns: 10, MaxInFlight: 8}, echo)
	c := rawDial(t, s.addr)
	const n = 64
	for i := 0; i < n; i++ {
		if err := WriteFrame(c, Frame{Op: OpGet, ReqID: uint64(1000 + i), Payload: []byte(fmt.Sprint(i))}); err != nil {
			t.Fatal(err)
		}
	}
	seen := map[uint64]bool{}
	for i := 0; i < n; i++ {
		f, err := readWithin(t, c, 2*time.Second)
		if err != nil {
			t.Fatalf("trả lời thứ %d: %v", i, err)
		}
		if f.Op != OpResponse || string(f.Payload) != fmt.Sprint(f.ReqID-1000) || seen[f.ReqID] {
			t.Fatalf("trả lời sai hoặc lặp: %+v", f)
		}
		seen[f.ReqID] = true
	}
}

// Handler panic: request đó nhận OpError, kết nối và server vẫn sống.
func TestServerHandlerPanic(t *testing.T) {
	todotest.Requires(t, serverFuncs...)
	s := startServer(t, Config{MaxConns: 10, MaxInFlight: 1}, echo)
	c := rawDial(t, s.addr)
	_ = WriteFrame(c, Frame{Op: OpGet, ReqID: 5, Payload: []byte("panic")})
	f, err := readWithin(t, c, 2*time.Second)
	if err != nil || f.Op != OpError || f.ReqID != 5 {
		t.Fatalf("handler panic: muốn OpError cho ReqID 5, được %+v, %v", f, err)
	}
	_ = WriteFrame(c, Frame{Op: OpGet, ReqID: 6, Payload: []byte("ok")})
	if f, err := readWithin(t, c, 2*time.Second); err != nil || f.ReqID != 6 {
		t.Fatalf("sau panic kết nối phải dùng tiếp được: %+v, %v", f, err)
	}
}

// Kết nối im lặng quá IdleTimeout bị server đóng (chống slowloris).
func TestServerIdleTimeout(t *testing.T) {
	todotest.Requires(t, serverFuncs...)
	s := startServer(t, Config{MaxConns: 10, MaxInFlight: 1, IdleTimeout: 150 * time.Millisecond}, echo)
	c := rawDial(t, s.addr)
	start := time.Now()
	_ = c.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, err := c.Read(make([]byte, 1))
	if err == nil || isTimeout(err) {
		t.Fatalf("kết nối im lặng phải bị đóng sau IdleTimeout 150 ms; Read = %v", err)
	}
	if d := time.Since(start); d < 100*time.Millisecond || d > time.Second {
		t.Fatalf("bị đóng sau %v, muốn khoảng 150 ms", d)
	}
}

func isTimeout(err error) bool {
	var ne net.Error
	return errors.As(err, &ne) && ne.Timeout()
}

// Vượt MaxConns: kết nối mới bị đóng ngay, kết nối cũ vẫn phục vụ.
func TestServerMaxConns(t *testing.T) {
	todotest.Requires(t, serverFuncs...)
	s := startServer(t, Config{MaxConns: 2, MaxInFlight: 1}, echo)
	time.Sleep(50 * time.Millisecond) // kết nối thử của startServer đã đóng hẳn
	a, b := rawDial(t, s.addr), rawDial(t, s.addr)
	for i, c := range []net.Conn{a, b} {
		_ = WriteFrame(c, Frame{Op: OpPing, ReqID: uint64(i)})
		if _, err := readWithin(t, c, 2*time.Second); err != nil {
			t.Fatalf("kết nối %d trong giới hạn: %v", i, err)
		}
	}
	c := rawDial(t, s.addr)
	_ = WriteFrame(c, Frame{Op: OpPing, ReqID: 9})
	if f, err := readWithin(t, c, time.Second); err == nil {
		t.Fatalf("kết nối thứ 3 vượt MaxConns 2 mà vẫn được trả lời %+v", f)
	} else if isTimeout(err) {
		t.Fatal("kết nối thứ 3 phải bị đóng ngay, không phải treo tới timeout")
	}
	a.Close()
	time.Sleep(100 * time.Millisecond)
	d := rawDial(t, s.addr)
	_ = WriteFrame(d, Frame{Op: OpPing, ReqID: 10})
	if _, err := readWithin(t, d, 2*time.Second); err != nil {
		t.Fatalf("một kết nối đã đóng thì phải nhận kết nối mới: %v", err)
	}
}

// Tắt êm: request đang chạy xong và được trả lời, Serve trả nil, không nhận kết nối
// mới, gọi Shutdown hai lần không panic.
func TestServerGracefulShutdown(t *testing.T) {
	todotest.Requires(t, serverFuncs...)
	s := startServer(t, Config{MaxConns: 10, MaxInFlight: 4}, echo)
	busy := rawDial(t, s.addr)
	idle := rawDial(t, s.addr)
	_ = WriteFrame(busy, Frame{Op: OpGet, ReqID: 1, Payload: []byte("sleep")})
	time.Sleep(50 * time.Millisecond) // handler đang ngủ
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	shut := make(chan error, 1)
	go func() { shut <- s.Shutdown(ctx) }()
	f, err := readWithin(t, busy, 2*time.Second)
	if err != nil || f.ReqID != 1 {
		t.Fatalf("request đang chạy lúc Shutdown phải được trả lời: %+v, %v", f, err)
	}
	if err := <-shut; err != nil {
		t.Fatalf("Shutdown: %v", err)
	}
	select {
	case err := <-s.serve:
		if err != nil {
			t.Fatalf("Serve phải trả nil khi tắt êm, được %v", err)
		}
	case <-time.After(time.Second):
		t.Fatal("Serve chưa thoát sau Shutdown")
	}
	if _, err := readWithin(t, idle, time.Second); err == nil || isTimeout(err) {
		t.Fatalf("kết nối rảnh phải bị đóng khi Shutdown, Read = %v", err)
	}
	if c, err := net.DialTimeout("tcp", s.addr, 200*time.Millisecond); err == nil {
		c.Close()
		t.Fatal("sau Shutdown vẫn nhận kết nối mới")
	}
	if p, done := shutdownWithin(s.Server, context.Background(), 2*time.Second); !done {
		t.Fatal("Shutdown lần hai treo")
	} else if p != nil {
		t.Fatalf("Shutdown lần hai panic: %v", p)
	}
}

// Hết hạn ctx mà còn request chưa xong: đóng cứng, Shutdown trả lỗi của ctx.
func TestServerShutdownDeadline(t *testing.T) {
	todotest.Requires(t, serverFuncs...)
	block := make(chan struct{})
	defer close(block)
	h := HandlerFunc(func(ctx context.Context, req Frame) Frame {
		<-block
		return Frame{Op: OpResponse, ReqID: req.ReqID}
	})
	s := startServer(t, Config{MaxConns: 10, MaxInFlight: 1}, h)
	c := rawDial(t, s.addr)
	_ = WriteFrame(c, Frame{Op: OpGet, ReqID: 1})
	time.Sleep(50 * time.Millisecond)
	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()
	start := time.Now()
	err := s.Shutdown(ctx)
	if !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("hết hạn mà còn việc dở: muốn context.DeadlineExceeded, được %v", err)
	}
	if d := time.Since(start); d > time.Second {
		t.Fatalf("Shutdown phải trả về ngay khi ctx hết hạn, mất %v", d)
	}
	if _, err := readWithin(t, c, time.Second); err == nil || isTimeout(err) {
		t.Fatalf("kết nối còn lại phải bị đóng cứng, Read = %v", err)
	}
}

// ───────────────────────── Client ─────────────────────────

// fakeServer là server viết tay trong test (dùng ReadFrame/WriteFrame của bạn),
// cho test điều khiển thứ tự và thời điểm trả lời.
type fakeServer struct {
	ln    net.Listener
	conns chan net.Conn
}

func newFakeServer(t *testing.T) *fakeServer {
	t.Helper()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	f := &fakeServer{ln: ln, conns: make(chan net.Conn, 4)}
	go func() {
		for {
			c, err := ln.Accept()
			if err != nil {
				return
			}
			f.conns <- c
		}
	}()
	t.Cleanup(func() { ln.Close() })
	return f
}

func (f *fakeServer) accept(t *testing.T) net.Conn {
	t.Helper()
	select {
	case c := <-f.conns:
		t.Cleanup(func() { c.Close() })
		return c
	case <-time.After(2 * time.Second):
		t.Fatal("Dial không kết nối tới server")
		return nil
	}
}

func dialClient(t *testing.T, addr string) *Client {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	c, err := Dial(ctx, addr)
	if err != nil {
		t.Fatalf("Dial: %v", err)
	}
	t.Cleanup(func() { c.Close() })
	return c
}

type doResult struct {
	f   Frame
	err error
}

func goDo(c *Client, ctx context.Context, payload string) chan doResult {
	ch := make(chan doResult, 1)
	go func() {
		f, err := c.Do(ctx, Frame{Op: OpGet, Payload: []byte(payload)})
		ch <- doResult{f, err}
	}()
	return ch
}

func waitDo(t *testing.T, ch chan doResult) doResult {
	t.Helper()
	select {
	case r := <-ch:
		return r
	case <-time.After(3 * time.Second):
		t.Fatal("Do không trả về sau 3 s")
		return doResult{}
	}
}

// Hai request, server trả lời NGƯỢC thứ tự: mỗi Do nhận đúng trả lời của mình.
func TestClientOutOfOrder(t *testing.T) {
	todotest.Requires(t, clientFuncs...)
	fs := newFakeServer(t)
	c := dialClient(t, fs.ln.Addr().String())
	conn := fs.accept(t)
	ctx := context.Background()
	ra := goDo(c, ctx, "a")
	r1, err := ReadFrame(conn)
	if err != nil {
		t.Fatal(err)
	}
	rb := goDo(c, ctx, "b")
	r2, err := ReadFrame(conn)
	if err != nil {
		t.Fatal(err)
	}
	if r1.ReqID == r2.ReqID {
		t.Fatalf("hai request đang chờ cùng ReqID %d", r1.ReqID)
	}
	_ = WriteFrame(conn, Frame{Op: OpResponse, ReqID: r2.ReqID, Payload: append([]byte("re:"), r2.Payload...)})
	_ = WriteFrame(conn, Frame{Op: OpResponse, ReqID: r1.ReqID, Payload: append([]byte("re:"), r1.Payload...)})
	if r := waitDo(t, ra); r.err != nil || string(r.f.Payload) != "re:a" {
		t.Fatalf("Do(a) nhận %q, %v", r.f.Payload, r.err)
	}
	if r := waitDo(t, rb); r.err != nil || string(r.f.Payload) != "re:b" {
		t.Fatalf("Do(b) nhận %q, %v", r.f.Payload, r.err)
	}
}

// ctx hết hạn: Do trả lỗi ctx; trả lời tới muộn không làm kẹt client.
func TestClientTimeoutThenLateReply(t *testing.T) {
	todotest.Requires(t, clientFuncs...)
	fs := newFakeServer(t)
	c := dialClient(t, fs.ln.Addr().String())
	conn := fs.accept(t)
	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()
	ra := goDo(c, ctx, "late")
	req, _ := ReadFrame(conn)
	if r := waitDo(t, ra); !errors.Is(r.err, context.DeadlineExceeded) {
		t.Fatalf("server không trả lời: Do phải trả context.DeadlineExceeded, được %v", r.err)
	}
	_ = WriteFrame(conn, Frame{Op: OpResponse, ReqID: req.ReqID, Payload: []byte("muộn")})
	rb := goDo(c, context.Background(), "next")
	req2, err := ReadFrame(conn)
	if err != nil {
		t.Fatal(err)
	}
	_ = WriteFrame(conn, Frame{Op: OpResponse, ReqID: req2.ReqID, Payload: []byte("đúng")})
	if r := waitDo(t, rb); r.err != nil || string(r.f.Payload) != "đúng" {
		t.Fatalf("sau một trả lời muộn, Do kế tiếp nhận %q, %v", r.f.Payload, r.err)
	}
}

// Kết nối chết giữa chừng: Do đang chờ và Do sau đó đều trả lỗi, không treo.
func TestClientConnDies(t *testing.T) {
	todotest.Requires(t, clientFuncs...)
	fs := newFakeServer(t)
	c := dialClient(t, fs.ln.Addr().String())
	conn := fs.accept(t)
	ra := goDo(c, context.Background(), "x")
	_, _ = ReadFrame(conn)
	conn.Close()
	if r := waitDo(t, ra); r.err == nil {
		t.Fatal("kết nối chết mà Do đang chờ không nhận lỗi")
	}
	if r := waitDo(t, goDo(c, context.Background(), "y")); r.err == nil {
		t.Fatal("Do trên kết nối đã chết phải trả lỗi")
	}
}

// Client thật nói chuyện với Server thật: 16 goroutine cùng Do trên một kết nối.
func TestClientServerConcurrent(t *testing.T) {
	todotest.Requires(t, append(clientFuncs, serverFuncs...)...)
	jitter := HandlerFunc(func(ctx context.Context, req Frame) Frame {
		time.Sleep(time.Duration(rand.Intn(300)) * time.Microsecond)
		return Frame{Op: OpResponse, ReqID: req.ReqID, Payload: req.Payload}
	})
	s := startServer(t, Config{MaxConns: 10, MaxInFlight: 16}, jitter)
	c := dialClient(t, s.addr)
	var wg sync.WaitGroup
	var bad atomic.Int64
	for g := 0; g < 16; g++ {
		wg.Add(1)
		go func(g int) {
			defer wg.Done()
			for i := 0; i < 200; i++ {
				want := fmt.Sprintf("%d-%d", g, i)
				ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
				f, err := c.Do(ctx, Frame{Op: OpGet, Payload: []byte(want)})
				cancel()
				if err != nil || string(f.Payload) != want {
					bad.Add(1)
				}
			}
		}(g)
	}
	wg.Wait()
	if n := bad.Load(); n > 0 {
		t.Fatalf("%d/3200 lời gọi lỗi hoặc nhận nhầm trả lời của người khác", n)
	}
}

// ───────────────────────── Hiệu năng ─────────────────────────

// TestNetPerfEcho: 8 goroutine dùng chung một Client, payload 100 byte.
func TestNetPerfEcho(t *testing.T) {
	perf.Skip(t)
	todotest.Requires(t, append(clientFuncs, serverFuncs...)...)
	s := startServer(t, Config{MaxConns: 100, MaxInFlight: 64}, echo)
	c := dialClient(t, s.addr)
	payload := make([]byte, 100)
	r := perf.Measure(100000, 8, func(int) error {
		_, err := c.Do(context.Background(), Frame{Op: OpGet, Payload: payload})
		return err
	})
	perf.Check(t, "net_echo", r, 2*time.Millisecond, 20000)
}
