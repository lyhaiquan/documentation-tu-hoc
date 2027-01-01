/* bay.c: 8 tiến trình, mỗi cái một epoll, cùng theo dõi MỘT socket nghe */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <errno.h>
#include <netinet/in.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <sys/wait.h>
#include <unistd.h>

#define W 8
#define LAN 1000
struct dem { long ve, duoc, eagain, ngu; } *d;

static void tho(int l, int i, unsigned co) {
    int ep = epoll_create1(0);
    struct epoll_event ev = {.events = EPOLLIN | co}, r;
    if (epoll_ctl(ep, EPOLL_CTL_ADD, l, &ev)) _exit(1);
    struct rusage a; getrusage(RUSAGE_SELF, &a);
    for (;;) {
        int n = epoll_wait(ep, &r, 1, 200);
        if (n <= 0) break;                        /* 200 ms không có gì: hết thử */
        d[i].ve++;
        int k = accept4(l, NULL, NULL, SOCK_NONBLOCK);
        if (k >= 0) { d[i].duoc++; close(k); } else if (errno == EAGAIN) d[i].eagain++;
    }
    struct rusage b; getrusage(RUSAGE_SELF, &b);
    d[i].ngu = b.ru_nvcsw - a.ru_nvcsw;           /* số lần tự ngủ, gần bằng số lần bị đánh thức */
    _exit(0);
}

int main(void) {
    d = mmap(NULL, sizeof *d * W, PROT_READ | PROT_WRITE, MAP_SHARED | MAP_ANONYMOUS, -1, 0);
    unsigned co[] = {0, EPOLLEXCLUSIVE};
    for (int m = 0; m < 2; m++) {
        memset(d, 0, sizeof *d * W);
        int l = socket(AF_INET, SOCK_STREAM | SOCK_NONBLOCK, 0);
        struct sockaddr_in a = {.sin_family = AF_INET};
        a.sin_addr.s_addr = htonl(INADDR_LOOPBACK); socklen_t al = sizeof a;
        if (bind(l, (void *)&a, al) || listen(l, 128) || getsockname(l, (void *)&a, &al)) return 1;
        for (int i = 0; i < W; i++) if (fork() == 0) tho(l, i, co[m]);
        usleep(50000);
        for (int k = 0; k < LAN; k++) {
            int c = socket(AF_INET, SOCK_STREAM, 0);
            if (connect(c, (void *)&a, al)) return 2;
            close(c);
            usleep(2000);                         /* chờ mọi thợ ngủ lại */
        }
        while (wait(NULL) > 0) ;
        struct dem t = {0};
        for (int i = 0; i < W; i++) { t.ve += d[i].ve; t.duoc += d[i].duoc; t.eagain += d[i].eagain; t.ngu += d[i].ngu; }
        printf("%-15s %d ket noi: epoll_wait tra ve %ld lan, accept duoc %ld, EAGAIN %ld, ngu lai %ld lan; moi tho nhan:",
               m ? "EPOLLEXCLUSIVE" : "khong co co", LAN, t.ve, t.duoc, t.eagain, t.ngu);
        for (int i = 0; i < W; i++) printf(" %ld", d[i].duoc);
        puts("");
        close(l);
    }
}
