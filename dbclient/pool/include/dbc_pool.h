// dbc_pool.h: kiểu và hàm dùng chung của dbc-pool. Chú thích chi tiết của từng hàm
// nằm ở tệp .c tương ứng (Làm gì, Đọc:, Câu hỏi).
#ifndef DBC_POOL_H
#define DBC_POOL_H

#include <stddef.h>
#include <stdint.h>
#include <sys/types.h>

// Mã lỗi: âm là lỗi. DBC_ENOTIMPL đánh dấu hàm còn trống (giống todo.ErrNotImplemented
// bên Go); test gặp mã này in "CHƯA LÀM" chứ không báo sai.
enum {
	DBC_OK = 0,
	DBC_EAGAIN = -1,   // cần thêm byte
	DBC_EPROTO = -2,   // vi phạm giao thức
	DBC_ENOROUTE = -3, // không có tuyến cho database này
	DBC_ENOMEM = -4,
	DBC_ESYS = -5,     // lỗi hệ thống, xem errno
	DBC_ENOTIMPL = -99,
};

// ---- buf.c (viết sẵn) ----
struct buf {
	uint8_t *data;
	size_t len; // số byte đang có
	size_t cap;
};
int buf_reserve(struct buf *b, size_t more);
int buf_append(struct buf *b, const void *p, size_t n);
void buf_consume(struct buf *b, size_t n); // bỏ n byte đầu
void buf_free(struct buf *b);

// ---- pgproto.c ----
#define PG_PROTOCOL_V3 196608u     // 3 << 16
#define PG_SSL_REQUEST 80877103u   // 1234 << 16 | 5679
#define PG_GSSENC_REQUEST 80877104u
#define PG_CANCEL_REQUEST 80877102u // 1234 << 16 | 5678
#define PG_MAX_STARTUP 10000u

enum pg_first_kind { PG_FIRST_STARTUP, PG_FIRST_SSL, PG_FIRST_GSSENC, PG_FIRST_CANCEL };

struct pg_first {
	enum pg_first_kind kind;
	size_t len;          // tổng độ dài gói đầu, kể cả 4 byte độ dài
	char user[64];       // STARTUP
	char database[128];  // STARTUP; rỗng thì Postgres dùng user
	uint32_t pid, secret; // CANCEL
};
int pg_parse_first(const uint8_t *p, size_t n, struct pg_first *out);
int pg_error_response(struct buf *out, const char *sqlstate, const char *msg);
int pg_find_backend_key(const uint8_t *p, size_t n, uint32_t *pid, uint32_t *secret);

// ---- route.c ----
struct route {
	char database[128]; // "<project>__<db>"
	char host[64];
	uint16_t port;
};
struct route_table {
	struct route *items;
	size_t n;
};
int route_load(struct route_table *t, const char *path);
const struct route *route_lookup(const struct route_table *t, const char *database);
void route_free(struct route_table *t);

// ---- loop.c ----
struct loop;
struct loop *loop_new(int listen_fd, const struct route_table *routes);
int loop_run(struct loop *l);
void loop_stop(struct loop *l);
void loop_free(struct loop *l);

// ---- net.c ----
int net_listen(const char *host, uint16_t port, int backlog);
int net_connect_nb(const char *host, uint16_t port);

#endif
