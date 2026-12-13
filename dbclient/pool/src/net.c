// net.c: mở socket lắng nghe và nối không chặn tới backend.
//
// Đọc:
//   - Unix Network Programming, Vol 1 (Stevens, Fenner, Rudoff), Ch4 “Elementary TCP
//     Sockets” (socket, bind, listen, accept) và Ch16 “Nonblocking I/O”, §16.3
//     Nonblocking connect.
//   - The Linux Programming Interface (Kerrisk), Ch59 “Sockets: Internet Domains”
//     → getaddrinfo (số mục cần kiểm lại).
#include "dbc_pool.h"

// net_listen mở socket TCP lắng nghe, không chặn.
//
// Làm gì: getaddrinfo(host, port, AI_PASSIVE) → socket(SOCK_STREAM | SOCK_NONBLOCK |
// SOCK_CLOEXEC) → setsockopt SO_REUSEADDR → bind → listen(backlog). Trả fd hoặc
// DBC_ESYS (giữ errno). Đóng fd nếu bước nào hỏng.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Bỏ SO_REUSEADDR, khởi động lại dbc-pool ngay sau khi tắt. Vì sao bind báo
//     EADDRINUSE? (gợi ý: TIME_WAIT)
//     Đáp:
int net_listen(const char *host, uint16_t port, int backlog)
{
	(void)host;
	(void)port;
	(void)backlog;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}

// net_connect_nb bắt đầu nối tới backend mà không chặn.
//
// Làm gì: socket không chặn → connect. Trả fd khi connect trả 0 hoặc errno == EINPROGRESS
// (người gọi đăng ký EPOLLOUT, khi ghi được thì đọc SO_ERROR để biết nối thành công hay
// không). Lỗi khác → DBC_ESYS.
//
// Lỗi phải bắt: quên đọc SO_ERROR (EPOLLOUT báo cả khi nối thất bại); backend chết khi
// đang nối (ECONNREFUSED trong SO_ERROR); bật TCP_NODELAY sau khi nối (tin nhắn nhỏ).
//
// Hiệu năng: không bao giờ chặn vòng lặp; một backend chậm không được làm treo mọi client.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao connect không chặn trả EINPROGRESS thay vì 0?
//     Đáp:
//  2. [phương pháp] Đặt hạn nối (ví dụ 3 giây) bằng gì khi không có luồng riêng?
//     (gợi ý: timerfd hoặc thời hạn trong vòng lặp)
//     Đáp:
int net_connect_nb(const char *host, uint16_t port)
{
	(void)host;
	(void)port;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}
