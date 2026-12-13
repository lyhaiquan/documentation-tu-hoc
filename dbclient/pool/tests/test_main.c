// test_main.c: test cho dbc-pool. Hàm còn trống (trả DBC_ENOTIMPL) → in "CHƯA LÀM" và
// không tính là hỏng; DBC_STRICT=1 → tính là hỏng (giống bên Go và Rust).
#include <arpa/inet.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "dbc_pool.h"

static int g_fail, g_todo, g_pass, g_strict;

#define CHECK(cond, msg)                                                      \
	do {                                                                      \
		if (!(cond)) {                                                        \
			fprintf(stderr, "  HỎNG %s:%d: %s\n", __FILE__, __LINE__, msg); \
			g_fail++;                                                         \
			return;                                                           \
		}                                                                     \
	} while (0)

// TODO_GUARD: nếu hàm trả DBC_ENOTIMPL thì đánh dấu CHƯA LÀM và thoát test.
#define TODO_GUARD(rc, name)                                  \
	do {                                                      \
		if ((rc) == DBC_ENOTIMPL) {                           \
			printf("  CHƯA LÀM: %s\n", name);                 \
			if (g_strict)                                     \
				g_fail++;                                     \
			else                                              \
				g_todo++;                                     \
			return;                                           \
		}                                                     \
	} while (0)

static size_t put32(uint8_t *p, uint32_t v)
{
	v = htonl(v);
	memcpy(p, &v, 4);
	return 4;
}

static void test_buf(void)
{
	struct buf b = {0};
	CHECK(buf_append(&b, "abcdef", 6) == DBC_OK, "append");
	buf_consume(&b, 2);
	CHECK(b.len == 4 && memcmp(b.data, "cdef", 4) == 0, "consume");
	buf_free(&b);
	g_pass++;
}

static void test_parse_startup(void)
{
	uint8_t pkt[128];
	size_t n = 4;
	n += put32(pkt + n, PG_PROTOCOL_V3);
	const char kv[] = "user\0quan\0database\0p1__shop\0\0";
	memcpy(pkt + n, kv, sizeof kv - 1);
	n += sizeof kv - 1;
	put32(pkt, (uint32_t)n);

	struct pg_first f;
	int rc = pg_parse_first(pkt, n, &f);
	TODO_GUARD(rc, "pgproto:pg_parse_first (startup)");
	CHECK(rc == DBC_OK, "rc");
	CHECK(f.kind == PG_FIRST_STARTUP && f.len == n, "kind/len");
	CHECK(!strcmp(f.user, "quan") && !strcmp(f.database, "p1__shop"), "user/database");

	rc = pg_parse_first(pkt, n - 1, &f);
	CHECK(rc == DBC_EAGAIN, "thiếu byte phải là EAGAIN");
	g_pass++;
}

static void test_parse_ssl_cancel(void)
{
	uint8_t pkt[16];
	put32(pkt, 8);
	put32(pkt + 4, PG_SSL_REQUEST);
	struct pg_first f;
	int rc = pg_parse_first(pkt, 8, &f);
	TODO_GUARD(rc, "pgproto:pg_parse_first (ssl/cancel)");
	CHECK(rc == DBC_OK && f.kind == PG_FIRST_SSL, "ssl");

	put32(pkt, 16);
	put32(pkt + 4, PG_CANCEL_REQUEST);
	put32(pkt + 8, 4242);
	put32(pkt + 12, 0xdeadbeef);
	rc = pg_parse_first(pkt, 16, &f);
	CHECK(rc == DBC_OK && f.kind == PG_FIRST_CANCEL, "cancel");
	CHECK(f.pid == 4242 && f.secret == 0xdeadbeef, "pid/secret");

	put32(pkt, 1u << 31);
	CHECK(pg_parse_first(pkt, 16, &f) == DBC_EPROTO, "độ dài quá lớn phải EPROTO");
	g_pass++;
}

static void test_error_response(void)
{
	struct buf b = {0};
	int rc = pg_error_response(&b, "3D000", "database \"x\" does not exist");
	TODO_GUARD(rc, "pgproto:pg_error_response");
	CHECK(rc == DBC_OK && b.len > 5 && b.data[0] == 'E', "loại 'E'");
	uint32_t len;
	memcpy(&len, b.data + 1, 4);
	CHECK(ntohl(len) == b.len - 1, "độ dài không tính byte loại");
	CHECK(b.data[b.len - 1] == 0, "kết thúc bằng \\0");
	buf_free(&b);
	g_pass++;
}

static void test_backend_key(void)
{
	uint8_t s[64];
	size_t n = 0;
	s[n++] = 'R'; n += put32(s + n, 8); n += put32(s + n, 0);          // AuthenticationOk
	s[n++] = 'K'; n += put32(s + n, 12); n += put32(s + n, 77); n += put32(s + n, 99);
	s[n++] = 'Z'; n += put32(s + n, 5); s[n++] = 'I';
	uint32_t pid = 0, secret = 0;
	int rc = pg_find_backend_key(s, n, &pid, &secret);
	TODO_GUARD(rc, "pgproto:pg_find_backend_key");
	CHECK(rc == DBC_OK && pid == 77 && secret == 99, "pid/secret");
	CHECK(pg_find_backend_key(s, 3, &pid, &secret) == DBC_EAGAIN, "thiếu byte");
	g_pass++;
}

static void test_routes(void)
{
	char path[] = "/tmp/dbcpool-routes-XXXXXX";
	int fd = mkstemp(path);
	CHECK(fd >= 0, "mkstemp");
	FILE *f = fdopen(fd, "w");
	fputs("# chú thích\np2__web 10.0.0.2 5432\n\np1__shop 10.0.0.1 5433\n", f);
	fclose(f);

	struct route_table t = {0};
	int rc = route_load(&t, path);
	remove(path);
	TODO_GUARD(rc, "route:route_load");
	CHECK(rc == DBC_OK && t.n == 2, "2 tuyến");
	const struct route *r = route_lookup(&t, "p1__shop");
	CHECK(r && r->port == 5433 && !strcmp(r->host, "10.0.0.1"), "tìm p1__shop");
	CHECK(route_lookup(&t, "khong__co") == NULL, "không có trả NULL");
	route_free(&t);
	g_pass++;
}

int main(void)
{
	const char *s = getenv("DBC_STRICT");
	g_strict = s && !strcmp(s, "1");
	struct {
		const char *name;
		void (*fn)(void);
	} tests[] = {
		{"buf", test_buf},
		{"parse_startup", test_parse_startup},
		{"parse_ssl_cancel", test_parse_ssl_cancel},
		{"error_response", test_error_response},
		{"backend_key", test_backend_key},
		{"routes", test_routes},
	};
	for (size_t i = 0; i < sizeof tests / sizeof tests[0]; i++) {
		printf("== %s\n", tests[i].name);
		tests[i].fn();
	}
	printf("đạt %d, CHƯA LÀM %d, hỏng %d\n", g_pass, g_todo, g_fail);
	return g_fail ? 1 : 0;
}
