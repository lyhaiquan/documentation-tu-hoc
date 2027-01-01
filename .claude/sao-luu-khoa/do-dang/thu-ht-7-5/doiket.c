/* doiket.c: một kết nối gửi không ngừng, một kết nối gửi ping. ET, hai cách đọc */
#define _GNU_SOURCE
#include <errno.h>
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <time.h>
#include <unistd.h>

static int to[2], nho[2];
static atomic_int het, xong;
static double ms(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }

static void *xa(void *x) {                          /* 2 thread gửi liên tục */
    static char b[65536];
    while (!het) if (send(to[1], b, sizeof b, MSG_NOSIGNAL) < 0) break;
    return x;
}
static void *ping(void *x) {                        /* 20 lần ping, đo thời gian tới pong */
    double *max = x;
    *max = 0;
    usleep(100000);
    for (int i = 0; i < 20; i++) {
        char c = 'p';
        double t = ms();
        if (write(nho[1], &c, 1) != 1 || read(nho[1], &c, 1) != 1) break;
        t = ms() - t; if (t > *max) *max = t;
        xong++;
        usleep(10000);
    }
    het = 1;
    return NULL;
}
static void lam(void) { double t = ms(); while (ms() - t < 0.02) ; }   /* 20 µs mỗi khối */

/* đọc tối đa han khối; trả 1 nếu chưa tới EAGAIN (còn việc) */
static int phuc_vu(int fd, int i, int han) {
    static char b[4096];
    for (int k = 0; han == 0 || k < han; k++) {
        ssize_t n = recv(fd, b, sizeof b, MSG_DONTWAIT);
        if (n <= 0) return 0;
        if (i == 1) { if (write(fd, b, 1) != 1) return 0; } else lam();
        if (het) return 0;
    }
    return 1;
}

static void chay(int han) {
    het = 0; xong = 0;
    socketpair(AF_UNIX, SOCK_STREAM, 0, to);
    socketpair(AF_UNIX, SOCK_STREAM, 0, nho);
    int sv[2] = {to[0], nho[0]}, con[2] = {0, 0}, ep = epoll_create1(0);
    for (int i = 0; i < 2; i++) {
        struct epoll_event e = {.events = EPOLLIN | EPOLLET, .data.u32 = i};
        epoll_ctl(ep, EPOLL_CTL_ADD, sv[i], &e);
    }
    pthread_t a, a2, b; double max = 0, dau = ms();
    pthread_create(&a, NULL, xa, NULL);
    pthread_create(&a2, NULL, xa, NULL);
    pthread_create(&b, NULL, ping, &max);
    while (!het && ms() - dau < 3000) {
        struct epoll_event r[2];
        int n = epoll_wait(ep, r, 2, con[0] || con[1] ? 0 : 100);   /* còn việc thì đừng ngủ */
        for (int j = 0; j < n; j++) con[r[j].data.u32] = 1;
        for (int i = 0; i < 2; i++)
            if (con[i]) con[i] = phuc_vu(sv[i], i, han);
    }
    het = 1;
    shutdown(to[0], SHUT_RDWR); shutdown(nho[0], SHUT_RDWR);
    pthread_join(a, NULL); pthread_join(a2, NULL); pthread_join(b, NULL);
    if (han) printf("toi da %2d khoi moi luot: ", han); else printf("doc toi EAGAIN:          ");
    printf("%2d/20 ping xong trong 3 s, cham nhat %.1f ms\n", xong, max);
    close(to[0]); close(to[1]); close(nho[0]); close(nho[1]); close(ep);
}
int main(void) { chay(0); chay(16); }
