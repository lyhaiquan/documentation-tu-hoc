/* chung.c: 8 thread cùng epoll_wait trên MỘT epoll fd */
#define _GNU_SOURCE
#include <errno.h>
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <unistd.h>

#define W 8
#define LAN 1000
static int ep, s[2];
static unsigned co;
static atomic_int ve, rong, dang, chong, het, doc_byte;

static void *tho(void *x) {
    (void)x;
    struct epoll_event r;
    while (!het) {
        if (epoll_wait(ep, &r, 1, 20) <= 0) continue;
        ve++;
        if (atomic_fetch_add(&dang, 1) > 0) chong++;      /* đã có thread khác đang xử lý fd này */
        usleep(100);                                      /* giả vờ làm việc rồi mới đọc */
        char b[64];
        ssize_t n = read(s[0], b, sizeof b);
        if (n <= 0) rong++; else doc_byte += n;
        atomic_fetch_sub(&dang, 1);
        if (co & EPOLLONESHOT) {                          /* nạp lại */
            struct epoll_event e = {.events = EPOLLIN | co};
            epoll_ctl(ep, EPOLL_CTL_MOD, s[0], &e);
        }
    }
    return NULL;
}

int main(void) {
    unsigned kieu[] = {0, EPOLLET, EPOLLET | EPOLLONESHOT};
    const char *ten[] = {"LT", "ET", "ET|ONESHOT"};
    for (int m = 0; m < 3; m++) {
        co = kieu[m]; ve = rong = dang = chong = het = doc_byte = 0;
        ep = epoll_create1(0);
        if (socketpair(AF_UNIX, SOCK_STREAM | SOCK_NONBLOCK, 0, s)) return 1;
        struct epoll_event e = {.events = EPOLLIN | co};
        epoll_ctl(ep, EPOLL_CTL_ADD, s[0], &e);
        pthread_t t[W];
        for (int i = 0; i < W; i++) pthread_create(&t[i], NULL, tho, NULL);
        for (int k = 0; k < LAN; k++) { if (write(s[1], "x", 1) != 1) return 2; usleep(50); }
        usleep(100000); het = 1;
        for (int i = 0; i < W; i++) pthread_join(t[i], NULL);
        printf("%-11s %d lan ghi: epoll_wait tra ve %4d, doc duoc 0 byte %4d, hai thread cung xu ly %4d, doc %d byte\n",
               ten[m], LAN, ve, rong, chong, doc_byte);
        close(s[0]); close(s[1]); close(ep);
    }
}
