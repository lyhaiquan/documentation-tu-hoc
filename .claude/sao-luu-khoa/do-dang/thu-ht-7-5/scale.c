/* scale.c: một fd sẵn sàng giữa n-1 fd im lặng */
#include <poll.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/epoll.h>
#include <sys/eventfd.h>
#include <sys/resource.h>
#include <time.h>
#include <unistd.h>

static double ns(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e9 + t.tv_nsec; }

int main(void) {
    struct rlimit rl = {20000, 20000};
    if (setrlimit(RLIMIT_NOFILE, &rl)) { perror("rlimit"); return 1; }
    int co[] = {10, 1000, 10000};
    for (int k = 0; k < 3; k++) {
        int n = co[k], ep = epoll_create1(0);
        struct pollfd *p = calloc(n, sizeof *p);
        for (int i = 0; i < n; i++) {
            p[i].fd = eventfd(i == n - 1, EFD_NONBLOCK);   /* chỉ fd cuối có sẵn số 1 */
            p[i].events = POLLIN;
            struct epoll_event ev = {.events = EPOLLIN, .data.fd = p[i].fd};
            if (epoll_ctl(ep, EPOLL_CTL_ADD, p[i].fd, &ev)) { perror("add"); return 1; }
        }
        int lan = 2000; struct epoll_event r[8]; double t[5], u[5];
        for (int v = 0; v < 5; v++) {
            double a = ns();
            for (int i = 0; i < lan; i++) if (poll(p, n, 0) != 1) return 2;
            double b = ns();
            for (int i = 0; i < lan; i++) if (epoll_wait(ep, r, 8, 0) != 1) return 3;
            t[v] = (b - a) / lan; u[v] = (ns() - b) / lan;
        }
        for (int i = 0; i < 5; i++) for (int j = i + 1; j < 5; j++) {
            if (t[j] < t[i]) { double x = t[i]; t[i] = t[j]; t[j] = x; }
            if (u[j] < u[i]) { double x = u[i]; u[i] = u[j]; u[j] = x; }
        }
        printf("n = %5d: poll %8.0f ns (%.0f-%.0f)   epoll_wait %4.0f ns (%.0f-%.0f)\n", n, t[2], t[0], t[4], u[2], u[0], u[4]);
        for (int i = 0; i < n; i++) close(p[i].fd);
        close(ep); free(p);
    }
}
