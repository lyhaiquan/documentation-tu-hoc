// pgproto.c: đọc đúng phần giao thức Postgres v3 mà một bộ định tuyến cần: gói đầu tiên
// (StartupMessage, SSLRequest, CancelRequest), BackendKeyData của backend, và viết
// ErrorResponse để từ chối. Phần còn lại của phiên chỉ chuyển byte, không phân tích.
//
// Luồng:
//   client ─gói đầu─▶ pg_parse_first ─▶ SSL? trả 'N' rồi đọc gói đầu lần nữa
//                                    ─▶ CANCEL? tìm backend theo (pid, secret), chuyển tiếp
//                                    ─▶ STARTUP? route_lookup(database) ─▶ nối backend
//   backend ─▶ pg_find_backend_key (nhớ pid/secret cho cancel) ─▶ chuyển hết cho client
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Vì sao bộ định tuyến chỉ cần hiểu gói ĐẦU mà không cần hiểu SCRAM
//     (xác thực đi thẳng giữa client và backend)? Mất gì so với PgBouncer (tự xác thực)?
//     Đáp:
//  2. [bug] Client gửi CancelRequest tới dbc-pool. Không nhớ BackendKeyData thì dbc-pool
//     gửi hủy cho backend nào?
//     Đáp:
//
// Đọc:
//   - PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.2.1 Start-up, §54.2.8
//     Canceling Requests in Progress và §54.7 Message Formats.
//   - PostgreSQL 14 Internals (Rogov), Ch1 “Introduction”, §1.3 Clients and the
//     Client-Server Protocol.
//   - Computer Systems: A Programmer's Perspective (Bryant, O'Hallaron), Ch2, §2.1.3
//     Addressing and Byte Ordering → Int32 big-endian, ntohl.
#include <arpa/inet.h>
#include <string.h>

#include "dbc_pool.h"

// pg_parse_first đọc gói đầu tiên của một kết nối client.
//
// Làm gì: cần ít nhất 8 byte (Int32 độ dài, Int32 mã). Độ dài < 8 hoặc >
// PG_MAX_STARTUP → DBC_EPROTO. Chưa đủ `len` byte → DBC_EAGAIN. Theo mã:
// PG_SSL_REQUEST, PG_GSSENC_REQUEST (len phải = 8); PG_CANCEL_REQUEST (len = 16, đọc
// pid, secret); PG_PROTOCOL_V3 → đọc các cặp chuỗi kết thúc '\0' tới chuỗi rỗng, lấy
// "user" và "database" (cắt nếu dài hơn chỗ chứa → DBC_EPROTO, không cắt âm thầm).
// Mã khác (ví dụ 2.0) → DBC_EPROTO.
//
// Nhận: p, n (byte đang có), out. Trả: DBC_OK, DBC_EAGAIN hoặc DBC_EPROTO; out->len là
// số byte của gói để người gọi buf_consume.
//
// Lỗi phải bắt: cặp chuỗi thiếu '\0' cuối; độ dài khai báo lớn hơn số byte chuỗi; tên
// database có '\0' giữa chừng; đọc quá n (luôn kiểm trước khi đọc).
//
// Hiệu năng: chạy một lần mỗi kết nối; ưu tiên đúng và an toàn hơn nhanh.
//
// Đọc:
//   - PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.7 Message Formats, mục
//     StartupMessage, SSLRequest, CancelRequest.
//   - The Linux Programming Interface (Kerrisk), Ch61 “Sockets: Advanced Topics”, §61.1
//     Partial Reads and Writes on Stream Sockets (cần kiểm lại số mục).
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao phải trả DBC_EAGAIN chứ không coi gói thiếu byte là lỗi?
//     Đáp:
//  2. [bug] Kẻ xấu gửi độ dài 2^31 rồi im lặng. Nếu bạn cấp phát theo độ dài khai báo
//     thì sao? Vì sao có PG_MAX_STARTUP?
//     Đáp:
int pg_parse_first(const uint8_t *p, size_t n, struct pg_first *out)
{
	(void)p;
	(void)n;
	(void)out;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}

// pg_error_response nối một ErrorResponse ('E') vào out để từ chối client trước khi
// đóng (ví dụ database không có tuyến: SQLSTATE 3D000).
//
// Làm gì: 'E', Int32 độ dài, các trường 'S' "FATAL", 'V' "FATAL", 'C' sqlstate,
// 'M' msg, mỗi trường kết thúc '\0', cuối cùng một '\0'. Độ dài tính sau khi ghi xong
// (ghi chỗ trống rồi điền lại).
//
// Đọc:
//   - PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.8 Error and Notice Message
//     Fields.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao từ chối bằng ErrorResponse thay vì đóng socket ngay? Người dùng
//     thấy gì khác trong DataGrip/psql?
//     Đáp:
int pg_error_response(struct buf *out, const char *sqlstate, const char *msg)
{
	(void)out;
	(void)sqlstate;
	(void)msg;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}

// pg_find_backend_key tìm BackendKeyData ('K', độ dài 12) trong luồng byte backend gửi
// về lúc khởi động, để nhớ (pid, secret) → backend phục vụ CancelRequest.
//
// Làm gì: duyệt các tin nhắn hoàn chỉnh trong [p, p+n): 1 byte loại + Int32 độ dài.
// Gặp 'K' → đọc pid, secret, trả DBC_OK. Gặp 'Z' (ReadyForQuery) mà chưa thấy 'K' →
// DBC_EPROTO (backend không gửi, hiếm). Tin nhắn chưa đủ byte → DBC_EAGAIN.
//
// Đọc:
//   - PostgreSQL docs, Ch54 “Frontend/Backend Protocol”, §54.2.1 Start-up (thứ tự
//     AuthenticationOk, ParameterStatus, BackendKeyData, ReadyForQuery).
//
// Câu hỏi (dễ → khó):
//  1. [phương pháp] Postgres 17/18 đổi độ dài secret (protocol 3.2 cho phép secret dài
//     hơn 4 byte). Hàm này hỏng chỗ nào? (cần kiểm lại với docs bản mới)
//     Đáp:
int pg_find_backend_key(const uint8_t *p, size_t n, uint32_t *pid, uint32_t *secret)
{
	(void)p;
	(void)n;
	(void)pid;
	(void)secret;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}
