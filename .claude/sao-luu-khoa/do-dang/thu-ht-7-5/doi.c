/* doi.c: epoll_pwait và tín hiệu đang chờ */
#define _GNU_SOURCE
#include <errno.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/eventfd.h>
#include <sys/signalfd.h>
#include <time.h>
#include <unistd.h>

static volatile sig_atomic_t dung;
static void bat(int s) { (void)s; dung = 1; }

int main(void) {
    struct sigaction sa = {.sa_handler = bat};
    sigaction(SIGTERM, &sa, NULL);
    sigset_t chan, cu;
    sigemptyset(&chan); sigaddset(&chan, SIGTERM);
    sigprocmask(SIG_BLOCK, &chan, &cu);
    struct epoll_event r, ev = {.events = EPOLLIN};
    for (int san = 1; san >= 0; san--) {
        int ep = epoll_create1(0), e = eventfd(san, EFD_NONBLOCK);
        epoll_ctl(ep, EPOLL_CTL_ADD, e, &ev);
        dung = 0; raise(SIGTERM);                       /* tín hiệu đang chờ (bị chặn) */
        int i, n = 0;
        for (i = 0; i < 100000 && !dung; i++) n = epoll_pwait(ep, &r, 1, 0, &cu);
        printf("epoll_pwait timeout 0, fd %-14s: %6d lan, dung = %d, tra ve %d\n", san ? "luon san sang" : "im lang", i, (int)dung, n);
        if (!san) {
            struct pollfd p = {.fd = e, .events = POLLIN};
            struct timespec z = {0};
            dung = 0; raise(SIGTERM);
            n = ppoll(&p, 1, &z, &cu);
            printf("ppoll       timeout 0, fd im lang      :      1 lan, dung = %d, tra ve %d %s\n", (int)dung, n, n < 0 ? strerror(errno) : "");
            dung = 0; raise(SIGTERM);
            n = epoll_pwait(ep, &r, 1, -1, &cu);
            printf("epoll_pwait timeout -1, fd im lang     : dung = %d, tra ve %d %s\n", (int)dung, n, n < 0 ? strerror(errno) : "");
        }
        sigset_t cho; sigpending(&cho);
        if (sigismember(&cho, SIGTERM)) sigsuspend(&cu);  /* xả tín hiệu còn chờ */
        close(e); close(ep);
    }
    int ep = epoll_create1(0), e = eventfd(1, EFD_NONBLOCK), sf = signalfd(-1, &chan, SFD_NONBLOCK);
    struct epoll_event a = {.events = EPOLLIN, .data.fd = e}, b = {.events = EPOLLIN, .data.fd = sf}, ra[2];
    epoll_ctl(ep, EPOLL_CTL_ADD, e, &a); epoll_ctl(ep, EPOLL_CTL_ADD, sf, &b);
    raise(SIGTERM);
    int n = epoll_wait(ep, ra, 2, 0);
    printf("signalfd cung epoll, fd kia luon san: lan goi dau tra ve %d su kien (%s)\n", n,
           (n == 2 && (ra[0].data.fd == sf || ra[1].data.fd == sf)) ? "co tin hieu" : "?");

    struct timespec t0, t1;                              /* độ phân giải timeout */
    int im = epoll_create1(0);
    for (int k = 0; k < 2; k++) {
        double tong = 0;
        for (int i = 0; i < 200; i++) {
            clock_gettime(CLOCK_MONOTONIC, &t0);
            if (k == 0) epoll_wait(im, &r, 1, 1);
            else { struct timespec to = {0, 100000}; epoll_pwait2(im, &r, 1, &to, NULL); }
            clock_gettime(CLOCK_MONOTONIC, &t1);
            tong += (t1.tv_sec - t0.tv_sec) * 1e6 + (t1.tv_nsec - t0.tv_nsec) / 1e3;
        }
        printf("%s: trung binh %.0f us\n", k ? "epoll_pwait2 100 us" : "epoll_wait 1 ms    ", tong / 200);
    }
}
