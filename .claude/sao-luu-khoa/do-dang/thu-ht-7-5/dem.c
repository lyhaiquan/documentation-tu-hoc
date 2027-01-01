/* dem.c: cùng 65536 byte, ba cách đọc, đếm syscall */
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <unistd.h>

static void thu(const char *ten, int et, int het) {
    int s[2], ep = epoll_create1(0), nw = 0, nr = 0, co = 0;
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, s)) exit(1);
    fcntl(s[0], F_SETFL, O_NONBLOCK);
    struct epoll_event ev = {.events = EPOLLIN | (et ? EPOLLET : 0)}, r;
    epoll_ctl(ep, EPOLL_CTL_ADD, s[0], &ev);
    static char lon[65536], nho[4096];
    if (write(s[1], lon, sizeof lon) != sizeof lon) exit(1);
    for (;;) {
        nw++;
        if (epoll_wait(ep, &r, 1, 0) == 0) break;
        for (;;) {
            ssize_t n = read(s[0], nho, sizeof nho);
            nr++;
            if (n > 0) co += n;
            if (!het || n <= 0) break;
        }
    }
    printf("%-14s doc %d byte: epoll_wait %2d, read %2d, tong %2d\n", ten, co, nw, nr, nw + nr);
    close(s[0]); close(s[1]); close(ep);
}

static void ghi(int et) {                 /* socket rảnh mà đăng ký EPOLLOUT */
    int s[2], ep = epoll_create1(0);
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, s)) exit(1);
    struct epoll_event ev = {.events = EPOLLIN | EPOLLOUT | (et ? EPOLLET : 0)}, r;
    epoll_ctl(ep, EPOLL_CTL_ADD, s[0], &ev);
    struct timespec a, b; long n = 0, thay = 0;
    clock_gettime(CLOCK_MONOTONIC, &a);
    do {
        thay += epoll_wait(ep, &r, 1, 10);
        n++;
        clock_gettime(CLOCK_MONOTONIC, &b);
    } while ((b.tv_sec - a.tv_sec) * 1e9 + b.tv_nsec - a.tv_nsec < 1e9);
    printf("EPOLLOUT %s trong 1 s: %ld lan epoll_wait, %ld su kien\n", et ? "ET" : "LT", n, thay);
}

int main(void) {
    thu("LT, doc 1 lan", 0, 0);
    thu("LT, doc het", 0, 1);
    thu("ET, doc het", 1, 1);
    ghi(0); ghi(1);
}
