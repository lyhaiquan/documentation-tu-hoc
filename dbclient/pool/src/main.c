// main.c: điểm vào dbc-pool. VIẾT SẴN phần cờ và tín hiệu; vòng lặp ở loop.c.
//
//   dbc-pool -listen 127.0.0.1 -port 6432 -routes routes.txt
//
// SIGINT/SIGTERM → loop_stop; SIGHUP → nạp lại routes (đặt cờ, vòng lặp đọc cờ);
// SIGPIPE → bỏ qua.
//
// Đọc:
//   - The Linux Programming Interface (Kerrisk), Ch21 “Signals: Signal Handlers”, mục
//     hàm an toàn trong handler (async-signal-safe) (số mục cần kiểm lại).
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "dbc_pool.h"

static struct loop *g_loop;

static void on_stop(int sig)
{
	(void)sig;
	if (g_loop)
		loop_stop(g_loop);
}

int main(int argc, char **argv)
{
	const char *host = "127.0.0.1", *routes_path = "routes.txt";
	unsigned port = 6432;
	for (int i = 1; i + 1 < argc; i += 2) {
		if (!strcmp(argv[i], "-listen"))
			host = argv[i + 1];
		else if (!strcmp(argv[i], "-port"))
			port = (unsigned)strtoul(argv[i + 1], NULL, 10);
		else if (!strcmp(argv[i], "-routes"))
			routes_path = argv[i + 1];
		else {
			fprintf(stderr, "cờ lạ: %s\n", argv[i]);
			return 2;
		}
	}

	struct route_table routes = {0};
	int rc = route_load(&routes, routes_path);
	if (rc == DBC_ENOTIMPL) {
		fprintf(stderr, "dbc-pool: CHƯA LÀM (route_load còn trống)\n");
		return 3;
	}
	if (rc) {
		fprintf(stderr, "dbc-pool: không đọc được %s (%d)\n", routes_path, rc);
		return 1;
	}

	int lfd = net_listen(host, (uint16_t)port, 512);
	if (lfd < 0) {
		fprintf(stderr, "dbc-pool: không nghe được %s:%u (%d)\n", host, port, lfd);
		return 1;
	}

	signal(SIGPIPE, SIG_IGN);
	struct sigaction sa = {0};
	sa.sa_handler = on_stop;
	sigaction(SIGINT, &sa, NULL);
	sigaction(SIGTERM, &sa, NULL);

	g_loop = loop_new(lfd, &routes);
	if (!g_loop) {
		fprintf(stderr, "dbc-pool: loop_new hỏng\n");
		return 1;
	}
	rc = loop_run(g_loop);
	loop_free(g_loop);
	route_free(&routes);
	return rc ? 1 : 0;
}
