package pgwire

import (
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// Mã con của tin 'R' (Authentication*).
const (
	authOK           = 0
	authCleartext    = 3
	authMD5          = 5
	authSASL         = 10
	authSASLContinue = 11
	authSASLFinal    = 12
)

// scram giữ trạng thái một lần xác thực SCRAM-SHA-256 (RFC 5802, RFC 7677).
type scram struct {
	user, password  string
	clientNonce     string // base64 của 18 byte ngẫu nhiên từ crypto/rand
	clientFirstBare string // "n=<user>,r=<clientNonce>"
	serverFirst     string
	authMessage     string
	saltedPassword  []byte // giữ lại để kiểm chữ ký server ở lượt cuối
}

// hi là hàm Hi() của SCRAM, tức PBKDF2-HMAC-SHA256 lấy đúng 32 byte.
//
// TODO(Quân): hi
//
// Làm gì: U1 = HMAC(password, salt ‖ INT(1)), Ui = HMAC(password, U(i−1)),
// kết quả = U1 XOR U2 XOR … XOR Ui (i = iterations). INT(1) là 4 byte big endian
// 00 00 00 01. Chỉ dùng crypto/hmac, crypto/sha256 (go.mod ghi Go 1.22, chưa có
// crypto/pbkdf2).
//
// Nhận: password, salt, số vòng. Trả: 32 byte.
//
// Luồng: scram.clientFinal → hi → ClientKey, StoredKey, ServerKey.
//
// Lỗi phải bắt: iterations < 1 (server lạ) phải từ chối, không trả bừa.
//
// Hiệu năng: 4096 vòng là cố ý chậm (chống dò mật khẩu). Mục tiêu: không cấp phát
// trong vòng lặp (tạo một hmac.New rồi Reset), đo bằng BenchmarkHi.
//
// Đọc:
//   - Network Security 3rd Ed (Kaufman và cộng sự), Ch5 “Cryptographic Hashes” →
//     HMAC dựng từ hàm băm thế nào (mục con cần kiểm lại).
//   - Network Security 3rd Ed (Kaufman và cộng sự), Ch9 “Authentication of
//     People” → làm chậm việc dò mật khẩu bằng băm lặp, salt (cần kiểm lại mục).
//   - RFC 5802 “SCRAM”, §2.2 Notation → định nghĩa Hi(), HMAC, XOR. (ngoài kho sách)
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Salt do ai sinh, lưu ở đâu? Vì sao hai người cùng mật khẩu vẫn có
//     SaltedPassword khác nhau?
//     Đáp:
//  2. [phương pháp] Kẻ lấy được bảng pg_authid (chứa StoredKey, ServerKey) có đăng
//     nhập được ngay không? Họ còn phải làm gì?
//     Đáp:
func hi(password, salt []byte, iterations int) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// clientFirst tạo client-first-message.
//
// TODO(Quân): scram.clientFirst
//
// Làm gì: sinh clientNonce (crypto/rand, 18 byte, base64 chuẩn), ghép
// clientFirstBare = "n=" + tên đã thoát + ",r=" + nonce, trả "n,," + clientFirstBare
// ("n,," là GS2 header: không dùng channel binding). Postgres bỏ qua tên trong SCRAM
// và dùng tên ở StartupMessage, nên gửi tên rỗng cũng được; khung gửi s.user để test
// so được với RFC 7677.
//
// Nhận: không (dùng s.user). Trả: chuỗi gửi trong SASLInitialResponse.
//
// Luồng: Connect nhận 'R' mã 10 (danh sách cơ chế có "SCRAM-SHA-256") → clientFirst
// → gửi 'p' SASLInitialResponse(tên cơ chế, độ dài, dữ liệu).
//
// Lỗi phải bắt: tên có ',' hoặc '=' phải thoát thành "=2C" và "=3D"; rand lỗi.
//
// Hiệu năng: không quan trọng.
//
// Đọc:
//   - PostgreSQL docs, Ch54, §54.3 SASL Authentication và §54.3.1 SCRAM-SHA-256
//     Authentication → Postgres dùng SCRAM ra sao, vì sao bỏ qua tên.
//   - RFC 5802 “SCRAM”, §5.1 SCRAM Attributes, §7 Formal Syntax. (ngoài kho sách)
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao nonce phải từ crypto/rand mà không phải math/rand?
//     Đáp:
//  2. [phương pháp] Channel binding (tls-server-end-point) chống được tấn công nào
//     mà "n,," không chống được?
//     Đáp:
func (s *scram) clientFirst() (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

// clientFinal nhận server-first-message, trả client-final-message.
//
// TODO(Quân): scram.clientFinal
//
// Làm gì: tách r=, s=, i= từ serverFirst; kiểm r bắt đầu bằng clientNonce;
// SaltedPassword = hi(password, salt, i); ClientKey = HMAC(SaltedPassword,
// "Client Key"); StoredKey = SHA256(ClientKey); withoutProof = "c=biws,r=" + r;
// AuthMessage = clientFirstBare + "," + serverFirst + "," + withoutProof;
// ClientSignature = HMAC(StoredKey, AuthMessage); proof = ClientKey XOR
// ClientSignature; trả withoutProof + ",p=" + base64(proof).
//
// Nhận: serverFirst. Trả: chuỗi gửi trong SASLResponse.
//
// Luồng: 'R' mã 11 (SASLContinue) → clientFinal → gửi 'p' SASLResponse.
//
// Lỗi phải bắt: nonce server không nối tiếp nonce mình (dấu hiệu bị chen giữa) →
// dừng; thiếu s= hay i=; base64 hỏng; có thuộc tính m= (mở rộng bắt buộc chưa hỗ trợ).
//
// Hiệu năng: chi phí nằm ở hi().
//
// Đọc:
//   - RFC 5802 “SCRAM”, §3 SCRAM Algorithm Overview → công thức từng khóa. (ngoài kho sách)
//   - RFC 7677 “SCRAM-SHA-256”, §3 Test Vector → dùng trong TestSCRAMVector.
//     (ngoài kho sách)
//   - Network Security 3rd Ed (Kaufman và cộng sự), Ch11 “Communication Session
//     Establishment” → thử thách và trả lời, chống phát lại (cần kiểm lại mục).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] "biws" là base64 của chuỗi nào? Vì sao nó cố định?
//     Đáp:
//  2. [bug] So sánh nonce bằng strings.HasPrefix có đủ chưa nếu server gửi
//     r= đúng bằng nonce của mình (không thêm gì)?
//     Đáp:
func (s *scram) clientFinal(serverFirst string) (string, error) {
	return "", todo.ErrNotImplemented // TODO(Quân)
}

// verifyServerFinal kiểm chữ ký của server ở server-final-message ("v=...").
//
// TODO(Quân): scram.verifyServerFinal
//
// Làm gì: ServerKey = HMAC(SaltedPassword, "Server Key"); ServerSignature =
// HMAC(ServerKey, AuthMessage); so với base64-decode của v= bằng hmac.Equal.
// Nếu server gửi "e=..." thì trả lỗi kèm nội dung.
//
// Nhận: serverFinal. Trả: nil nếu server thật sự biết mật khẩu.
//
// Luồng: 'R' mã 12 (SASLFinal) → verifyServerFinal → chờ 'R' mã 0 (AuthenticationOk).
//
// Lỗi phải bắt: chữ ký sai = có thể đang nói chuyện với server giả → đóng kết nối,
// KHÔNG chạy truy vấn nào.
//
// Hiệu năng: không quan trọng.
//
// Đọc:
//   - RFC 5802 “SCRAM”, §3 SCRAM Algorithm Overview, đoạn về ServerSignature.
//     (ngoài kho sách)
//   - Learning Go 2nd Ed (Bodner), Ch9 “Errors”, mục Wrapping Errors → bọc lỗi giữ
//     nguyên nguyên nhân.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Vì sao dùng hmac.Equal mà không dùng bytes.Equal?
//     Đáp:
//  2. [phương pháp] Xác thực hai chiều này bảo vệ gì khi không có TLS, và không bảo
//     vệ gì (gợi ý: dữ liệu truy vấn sau đó)?
//     Đáp:
func (s *scram) verifyServerFinal(serverFinal string) error {
	return todo.ErrNotImplemented // TODO(Quân)
}
