// loop.c: vòng lặp sự kiện epoll, một luồng, chuyển byte giữa client và backend.
//
// Trạng thái mỗi cặp kết nối:
//   READ_FIRST ─SSL─▶ (ghi 'N') ─▶ READ_FIRST
//   READ_FIRST ─CANCEL─▶ chuyển tiếp hủy ─▶ CLOSED
//   READ_FIRST ─STARTUP─▶ route_lookup ─không có─▶ ErrorResponse 3D000 ─▶ CLOSED
//                                       ─có─▶ CONNECTING ─SO_ERROR=0─▶ RELAY ─EOF/lỗi─▶ CLOSED
//
// CÂU HỎI CẤP MODULE:
//  1. [phương pháp] Một luồng + epoll hay một luồng mỗi kết nối? Với 2000 kết nối rảnh
//     (DataGrip mở nhiều), cách nào tốn bộ nhớ ít hơn và vì sao?
//     Đáp:
//  2. [bug] Backend gửi nhanh hơn client đọc. Nếu cứ đọc backend vào bộ đệm thì bộ nhớ
//     ra sao? Back-pressure ở đây là gì? (gợi ý: ngừng theo dõi EPOLLIN của backend khi
//     bộ đệm ra client vượt ngưỡng)
//     Đáp:
//
// Đọc:
//   - The Linux Programming Interface (Kerrisk), Ch63 “Alternative I/O Models”, §63.4
//     The epoll API, §63.4.6 Edge-Triggered Notification và §63.5.2 The Self-Pipe Trick.
//   - Unix Network Programming, Vol 1 (Stevens, Fenner, Rudoff), Ch6 “I/O Multiplexing:
//     The select and poll Functions” → mô hình nền trước epoll.
//   - Operating Systems: Three Easy Pieces (Arpaci-Dusseau), Ch33 “Event-based
//     Concurrency (Advanced)”.
#include <stdlib.h>

#include "dbc_pool.h"

#define LOOP_MAX_EVENTS 256
#define CONN_OUT_HIGH (1u << 20) // 1 MiB chờ ghi ra client thì ngừng đọc backend

enum conn_state { C_READ_FIRST, C_CONNECTING, C_RELAY, C_CLOSED };

struct conn {
	int cfd, bfd;          // client, backend (-1 khi chưa có)
	enum conn_state state;
	struct buf c2b, b2c;   // byte chờ ghi về phía kia
	uint32_t pid, secret;  // BackendKeyData, cho CancelRequest
	int key_seen;
};

struct loop {
	int epfd, lfd;
	int stop_fd;           // eventfd hoặc self-pipe để loop_stop đánh thức epoll_wait
	const struct route_table *routes;
	// TODO(Quân): bảng conn theo fd, bảng (pid, secret) → conn.
};

// loop_new tạo epoll, đăng ký lfd (EPOLLIN) và stop_fd. Trả NULL nếu lỗi.
//
// Câu hỏi (dễ → khó):
//  1. [luồng] Vì sao lfd cũng phải là socket không chặn dù đã có epoll báo sẵn sàng?
//     (gợi ý: client có thể RST giữa lúc epoll báo và lúc accept)
//     Đáp:
struct loop *loop_new(int listen_fd, const struct route_table *routes)
{
	(void)listen_fd;
	(void)routes;
	return NULL; /* TODO(Quân) */
}

// loop_run chạy tới khi loop_stop được gọi.
//
// Làm gì: epoll_wait(LOOP_MAX_EVENTS); với lfd thì accept4 trong vòng lặp tới EAGAIN;
// với conn thì theo state: đọc gói đầu (pg_parse_first), nối backend (net_connect_nb),
// chuyển byte (read tới EAGAIN, write tới EAGAIN, chỉ bật EPOLLOUT khi còn dữ liệu chờ).
// Theo dõi BackendKeyData bằng pg_find_backend_key trước khi key_seen.
//
// Lỗi phải bắt: EINTR từ epoll_wait (lặp tiếp); đóng một phía phải đóng cả phía kia và
// xóa khỏi epoll trước khi close; write một phần (giữ phần còn lại trong buf); SIGPIPE
// (bỏ qua tín hiệu, dùng MSG_NOSIGNAL hoặc đặt SIG_IGN ở main).
//
// Hiệu năng: mục tiêu 2000 kết nối, thêm < 0,2 ms trễ mỗi lượt đi về trên localhost.
//
// Câu hỏi (dễ → khó):
//  1. [bug] Dùng edge-triggered mà chỉ read một lần mỗi sự kiện. Chuyện gì xảy ra khi
//     backend gửi 64 KiB một lượt?
//     Đáp:
//  2. [phương pháp] Đo trễ thêm của dbc-pool bằng pgbench -S qua :6432 so với nối thẳng.
//     Bạn sẽ ghi số gì vào README?
//     Đáp:
int loop_run(struct loop *l)
{
	(void)l;
	(void)LOOP_MAX_EVENTS;
	(void)CONN_OUT_HIGH;
	return DBC_ENOTIMPL; /* TODO(Quân) */
}

// loop_stop đánh thức loop_run để nó thoát (an toàn khi gọi từ handler tín hiệu: chỉ
// write một byte vào stop_fd).
void loop_stop(struct loop *l)
{
	(void)l;
	// TODO(Quân)
}

// loop_free đóng mọi kết nối và epoll. (Gọi sau khi loop_run trả.)
void loop_free(struct loop *l)
{
	free(l); // TODO(Quân): đóng conn, epfd, stop_fd trước.
}
