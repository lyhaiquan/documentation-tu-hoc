package netgo

import (
	"errors"
	"io"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

const (
	Magic      uint32 = 0x4F55524F // "OURO"
	Version    uint8  = 1
	HeaderSize        = 4 + 1 + 1 + 8 + 4
	MaxPayload        = 16 << 20 // 16 MiB — quá thì từ chối, chống cấp phát bừa
)

// Opcode là loại thao tác.
type Opcode uint8

const (
	OpGet Opcode = iota + 1
	OpPut
	OpDelete
	OpScan
	OpPing
	OpResponse = 0x80 // bit cao bật: đây là frame trả lời
	OpError    = 0x81
)

var (
	ErrBadMagic   = errors.New("netgo: magic sai")
	ErrBadVersion = errors.New("netgo: version không hỗ trợ")
	ErrTooLarge   = errors.New("netgo: payload vượt MaxPayload")
)

// Frame là một thông điệp trên dây.
type Frame struct {
	Op      Opcode
	ReqID   uint64
	Payload []byte
}

// ReadFrame đọc đúng một frame từ r.
//
// TODO(Quân): ReadFrame
//
// Làm gì: io.ReadFull đúng HeaderSize byte; giải mã các trường bằng
// encoding/binary (bạn chọn endian — ghi lý do); kiểm magic, version, len <=
// MaxPayload; cấp phát (hoặc lấy từ pool) payload, io.ReadFull đủ len byte.
//
// Nhận: r (thường là bufio.Reader bọc net.Conn). Trả: Frame, lỗi.
//
// Luồng: Server.handleConn() → ReadFrame() → handler → WriteFrame().
//
// Lỗi phải bắt: partial read (Read trả ít byte hơn — io.ReadFull lo); EOF sạch
// giữa hai frame (client đóng bình thường) khác io.ErrUnexpectedEOF giữa frame;
// timeout từ deadline (net.Error.Timeout()); len khổng lồ.
//
// Hiệu năng: 0 cấp phát cho header (mảng [HeaderSize]byte trên stack). Payload
// lấy từ sync.Pool theo lớp kích thước. Đo BenchmarkReadFrame -benchmem.
//
// Đọc: Network Programming with Go Ch3 (TCP: deadline, đọc đủ byte) và Ch4
// (gửi dữ liệu TCP: mã hóa kiểu TLV, binary.Read), CSAPP Ch2.1 (byte order),
// UNP Ch3 (readn/writen — cùng ý với io.ReadFull), TCP/IP Illustrated Ch12–13.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] TCP là dòng byte, không có "thông điệp". Vì sao trường len là thứ
//     duy nhất cho bạn biết một frame kết thúc ở đâu?
//     Đáp:
//  2. [bug] Dùng r.Read(buf) một lần thay vì io.ReadFull: test trên localhost luôn
//     pass, lên mạng thật thì hỏng. Vì sao?
//     Đáp:
//  3. [bug] Trả Payload từ sync.Pool rồi handler giữ slice đó sau khi trả về pool
//     → bug gì, test nào bắt được (go test -race có bắt không)?
//     Đáp:
//  4. [phương pháp] Big endian ("network byte order") hay little endian? x86 và ARM
//     đều little endian — chọn big thì tốn gì?
//     Đáp:
func ReadFrame(r io.Reader) (Frame, error) {
	return Frame{}, todo.ErrNotImplemented // TODO(Quân)
}

// WriteFrame ghi f ra w (header + payload) trong đúng một lần gọi Write nếu được.
//
// TODO(Quân): WriteFrame
//
// Lỗi phải bắt: short write; hai goroutine cùng WriteFrame lên một conn → byte hai
// frame đan xen nhau (cần mutex hoặc một goroutine ghi duy nhất).
//
// Đọc: TCP/IP Illustrated Ch19 phần Nagle; net.TCPConn.SetNoDelay; writev
// (net.Buffers) để gửi header và payload không cần copy.
//
// Câu hỏi:
//  1. [bug] Gọi Write hai lần (header rồi payload) với Nagle bật và delayed ACK ở
//     phía kia → độ trễ tăng tới ~40 ms. Giải thích bằng tcpdump.
//     Đáp:
//  2. [phương pháp] net.Buffers (writev) vs copy vào một buffer liền rồi Write một
//     lần — đo cả hai với payload 64 B và 64 KB.
//     Đáp:
func WriteFrame(w io.Writer, f Frame) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
