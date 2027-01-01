/* ket.c: server EPOLLET đọc MỘT lần cho mỗi sự kiện */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <errno.h>
#include <netinet/in.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <unistd.h>

#define CAN 10000   /* một yêu cầu dài 10000 byte */

int main(void) {
    int l = socket(AF_INET, SOCK_STREAM, 0), mot = 1;
    setsockopt(l, SOL_SOCKET, SO_REUSEADDR, &mot, sizeof mot);
    struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons(9000)};
    a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    if (bind(l, (void *)&a, sizeof a) || listen(l, 8)) { perror("bind"); return 1; }
    if (fork() == 0) {                              /* client: gửi xong thì CHỜ trả lời */
        int c = socket(AF_INET, SOCK_STREAM, 0);
        connect(c, (void *)&a, sizeof a);
        static char yc[CAN];
        if (write(c, yc, sizeof yc) != CAN) _exit(1);
        char tl[3];
        if (read(c, tl, sizeof tl) < 0) _exit(1);
        _exit(0);
    }
    int s = accept4(l, NULL, NULL, SOCK_NONBLOCK);
    int ep = epoll_create1(0);
    struct epoll_event ev = {.events = EPOLLIN | EPOLLET, .data.fd = s}, ra[8];
    epoll_ctl(ep, EPOLL_CTL_ADD, s, &ev);
    int co = 0;
    for (;;) {
        int n = epoll_wait(ep, ra, 8, 3000);
        if (n == 0) { printf("epoll_wait: 3 s khong co su kien, moi doc %d/%d byte\n", co, CAN); break; }
        char buf[4096];
        ssize_t r = read(s, buf, sizeof buf);       /* lỗi: đọc một lần rồi thôi */
        co += r;
        printf("epoll_wait: %d su kien, read = %zd, tong %d\n", n, r, co);
        if (co >= CAN && write(s, "ok\n", 3) == 3) { puts("du yeu cau, tra loi"); break; }
    }
    fflush(stdout);
    if (system("ss -tn '( sport = :9000 or dport = :9000 )'")) perror("ss");
    return 0;
}
