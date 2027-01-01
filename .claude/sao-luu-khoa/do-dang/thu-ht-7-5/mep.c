/* mep.c: những hành vi biên của epoll */
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <unistd.h>

static const char *co(int e) {
    static char b[128]; b[0] = 0;
#define C(x) if (e & x) strcat(b, #x " ")
    C(EPOLLIN); C(EPOLLOUT); C(EPOLLRDHUP); C(EPOLLHUP); C(EPOLLERR);
    return b;
}
static void cho(int ep, const char *nhan) {
    struct epoll_event r[4];
    int n = epoll_wait(ep, r, 4, 50);
    printf("  %-34s -> %d", nhan, n);
    for (int i = 0; i < n; i++) printf("  [data=%llu %s]", (unsigned long long)r[i].data.u64, co(r[i].events));
    puts("");
}
static int them(int ep, int op, int fd, int ev, int data) {
    struct epoll_event e = {.events = ev, .data.u64 = data};
    int rc = epoll_ctl(ep, op, fd, &e);
    return rc ? errno : 0;
}
static const char *loi(int e) { return e ? strerrorname_np(e) : "ok"; }
static void g(int fd, const char *s) { if (write(fd, s, strlen(s)) < 0) perror("write"); }
static void d(int fd, int n) { char b[64]; if (read(fd, b, n) < 0) perror("read"); }

int main(void) {
    int s[2], ep;
    puts("-- ET: du lieu moi, MOD");
    socketpair(AF_UNIX, SOCK_STREAM, 0, s); ep = epoll_create1(0);
    them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN | EPOLLET, 1);
    g(s[1], "abcd"); cho(ep, "4 byte toi");
    d(s[0], 1);      cho(ep, "doc 1 byte, con 3");
    g(s[1], "e");    cho(ep, "them 1 byte");
    cho(ep, "goi lai");
    them(ep, EPOLL_CTL_MOD, s[0], EPOLLIN | EPOLLET, 2); cho(ep, "EPOLL_CTL_MOD");
    them(ep, EPOLL_CTL_MOD, s[0], EPOLLIN | EPOLLOUT | EPOLLET, 3); cho(ep, "MOD them EPOLLOUT");
    g(s[0], "x"); d(s[1], 1); cho(ep, "ben kia doc xong du lieu ta gui");
    close(s[0]); close(s[1]); close(ep);

    puts("-- du lieu toi roi bi doc mat truoc epoll_wait");
    socketpair(AF_UNIX, SOCK_STREAM, 0, s); ep = epoll_create1(0);
    them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN, 1);
    g(s[1], "ab"); d(s[0], 2); cho(ep, "callback da chay, hoi lai thay rong");
    close(s[0]); close(s[1]); close(ep);

    puts("-- dup roi close ban goc");
    socketpair(AF_UNIX, SOCK_STREAM, 0, s); ep = epoll_create1(0);
    int goc = s[0];
    them(ep, EPOLL_CTL_ADD, goc, EPOLLIN, 111);
    int ban = dup(goc);
    close(goc);
    g(s[1], "a"); cho(ep, "close(goc), ben kia gui");
    printf("  DEL goc (da dong): %s\n", loi(them(ep, EPOLL_CTL_DEL, goc, 0, 0)));
    printf("  DEL ban sao:       %s\n", loi(them(ep, EPOLL_CTL_DEL, ban, 0, 0)));
    int q[2]; socketpair(AF_UNIX, SOCK_STREAM, 0, q); int moi = q[0];
    printf("  open moi nhan lai fd %s; DEL: %s\n", moi == goc ? "cu" : "khac", loi(them(ep, EPOLL_CTL_DEL, moi, 0, 0)));
    close(q[0]); close(q[1]);
    cho(ep, "muc ma van bao");
    printf("  ADD ban sao:       %s\n", loi(them(ep, EPOLL_CTL_ADD, ban, EPOLLIN, 222)));
    cho(ep, "hai muc cho cung mot file");
    them(ep, EPOLL_CTL_DEL, ban, 0, 0);
    dup2(ban, goc);
    printf("  dup2(ban, goc); DEL goc: %s\n", loi(them(ep, EPOLL_CTL_DEL, goc, 0, 0)));
    cho(ep, "sau khi go");
    them(ep, EPOLL_CTL_ADD, ban, EPOLLIN, 333); close(goc);
    close(ban); cho(ep, "dong fd cuoi: muc tu bien mat");
    close(s[1]); close(ep);

    puts("-- ket noi dong");
    int l = socket(AF_INET, SOCK_STREAM, 0); struct sockaddr_in a = {.sin_family = AF_INET};
    a.sin_addr.s_addr = htonl(INADDR_LOOPBACK); socklen_t al = sizeof a;
    bind(l, (void *)&a, al); listen(l, 8); getsockname(l, (void *)&a, &al);
    for (int kieu = 0; kieu < 3; kieu++) {
        int c = socket(AF_INET, SOCK_STREAM, 0); connect(c, (void *)&a, al);
        int k = accept(l, NULL, NULL); ep = epoll_create1(0);
        them(ep, EPOLL_CTL_ADD, k, EPOLLIN | EPOLLRDHUP, kieu);
        if (kieu == 0) { shutdown(c, SHUT_WR); usleep(10000); cho(ep, "client shutdown(SHUT_WR)"); }
        if (kieu == 1) { shutdown(c, SHUT_WR); shutdown(k, SHUT_WR); usleep(10000); cho(ep, "dong ca hai chieu"); }
        if (kieu == 2) { struct linger lg = {1, 0}; setsockopt(c, SOL_SOCKET, SO_LINGER, &lg, sizeof lg); close(c); c = -1; usleep(10000); cho(ep, "client gui RST"); }
        if (c >= 0) close(c);
        close(k); close(ep);
    }

    puts("-- loi cua epoll_ctl");
    ep = epoll_create1(0);
    int f = open("/tmp/ht75.txt", O_CREAT | O_RDWR, 0600);
    printf("  ADD file thuong:        %s\n", loi(them(ep, EPOLL_CTL_ADD, f, EPOLLIN, 0))); unlink("/tmp/ht75.txt");
    socketpair(AF_UNIX, SOCK_STREAM, 0, s);
    printf("  EXCLUSIVE|ONESHOT:      %s\n", loi(them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN | EPOLLEXCLUSIVE | EPOLLONESHOT, 0)));
    printf("  EXCLUSIVE|RDHUP:        %s\n", loi(them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN | EPOLLEXCLUSIVE | EPOLLRDHUP, 0)));
    printf("  EXCLUSIVE|ET:           %s\n", loi(them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN | EPOLLEXCLUSIVE | EPOLLET, 0)));
    printf("  MOD muc EXCLUSIVE:      %s\n", loi(them(ep, EPOLL_CTL_MOD, s[0], EPOLLIN, 0)));

    puts("-- ONESHOT");
    ep = epoll_create1(0); close(s[0]); close(s[1]); socketpair(AF_UNIX, SOCK_STREAM, 0, s);
    them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN | EPOLLONESHOT, 5);
    g(s[1], "a"); cho(ep, "du lieu toi");
    g(s[1], "b"); cho(ep, "them du lieu");
    printf("  ADD lai: %s\n", loi(them(ep, EPOLL_CTL_ADD, s[0], EPOLLIN | EPOLLONESHOT, 5)));
    them(ep, EPOLL_CTL_MOD, s[0], EPOLLIN | EPOLLONESHOT, 6); cho(ep, "MOD nap lai");

    puts("-- fd dung lai trong cung mot lo");
    int x[2], y[2]; ep = epoll_create1(0);
    socketpair(AF_UNIX, SOCK_STREAM, 0, x); socketpair(AF_UNIX, SOCK_STREAM, 0, y);
    them(ep, EPOLL_CTL_ADD, x[0], EPOLLIN, x[0]); them(ep, EPOLL_CTL_ADD, y[0], EPOLLIN, y[0]);
    g(x[1], "a"); g(y[1], "b");
    struct epoll_event r[4]; int n = epoll_wait(ep, r, 4, 50);
    printf("  lo co %d su kien: data %llu, %llu\n", n, (unsigned long long)r[0].data.u64, (unsigned long long)r[1].data.u64);
    int cu = y[0]; close(y[0]);                 /* xử lý sự kiện đầu: đóng y */
    int z[2]; socketpair(AF_UNIX, SOCK_STREAM, 0, z);
    printf("  close(%d), mo ket noi moi nhan fd %d; su kien thu hai van ghi %llu\n", cu, z[0], (unsigned long long)r[1].data.u64);
}
