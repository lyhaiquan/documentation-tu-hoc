package store

import (
	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/internal/todo"
)

// KeySize là độ dài khóa AES-256.
const KeySize = 32

// LoadOrCreateKey đọc khóa máy ở path, chưa có thì sinh ngẫu nhiên và ghi với quyền
// 0600.
//
// TODO(Quân): LoadOrCreateKey
//
// Làm gì: đọc tệp; đúng 32 byte → trả. Không có → crypto/rand 32 byte, ghi O_EXCL
// 0600. Tệp có quyền rộng hơn 0600 → từ chối (ai đó có thể đã đọc).
//
// Lỗi phải bắt: hai tiến trình cùng tạo (O_EXCL thất bại → đọc lại); tệp sai độ dài.
//
// Đọc:
//   - Network Security (Kaufman, Perlman, Speciner), Ch9 “Authentication of People”
//     → lưu bí mật trên máy người dùng và giới hạn của nó (mục con cần kiểm lại).
//
// Câu hỏi (dễ → khó):
//  1. [phương pháp] Khóa nằm cạnh dữ liệu đã mã hóa trên cùng đĩa. Vậy mã hóa chống
//     được điều gì, không chống được điều gì? Keychain/libsecret của hệ điều hành
//     khác gì?
//     Đáp:
func LoadOrCreateKey(path string) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Seal mã hóa plaintext bằng AES-256-GCM: kết quả = nonce(12) || ciphertext||tag.
//
// TODO(Quân): Seal
//
// Làm gì: aes.NewCipher(key) → cipher.NewGCM → nonce ngẫu nhiên 12 byte →
// gcm.Seal(nonce, nonce, plaintext, aad). aad = ID hồ sơ, để không bê mật khẩu của
// hồ sơ này gán sang hồ sơ khác được.
//
// Đọc:
//   - Network Security (Kaufman, Perlman, Speciner), Ch4 “Modes of Operation” (cần
//     kiểm lại tên chương) → vì sao nonce không bao giờ được lặp với cùng khóa.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Dùng nonce cố định toàn số 0 cho mọi mật khẩu. Kẻ có tệp profiles.json
//     biết được gì?
//     Đáp:
//  2. [phương pháp] aad là gì và vì sao gắn ID hồ sơ vào đó?
//     Đáp:
func Seal(key, plaintext, aad []byte) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}

// Open giải mã kết quả của Seal. Sai khóa, sai aad hoặc dữ liệu bị sửa → lỗi.
//
// TODO(Quân): Open
func Open(key, sealed, aad []byte) ([]byte, error) {
	return nil, todo.ErrNotImplemented // TODO(Quân)
}
