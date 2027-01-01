/* ma.c: mục "ma" sau dup + close */
#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <unistd.h>

static int ep;
static void del(const char *ten, int fd) {
    int r = epoll_ctl(ep, EPOLL_CTL_DEL, fd, NULL);
    printf("DEL %-22s %s\n", ten, r ? strerror(errno) : "OK");
}
static void cho(void) {
    struct epoll_event r[4];
    printf("epoll_wait -> %d su kien\n", epoll_wait(ep, r, 4, 50));
}

int main(void) {
    int s[2], khac[2];
    ep = epoll_create1(0);
    if (ep < 0 || socketpair(AF_UNIX, SOCK_STREAM, 0, s)) return 1;
    int goc = s[0];
    struct epoll_event ev = {.events = EPOLLIN, .data.fd = goc};
    if (epoll_ctl(ep, EPOLL_CTL_ADD, goc, &ev)) return 1;

    int ban = dup(goc);                     /* hoặc fork, hoặc gửi qua SCM_RIGHTS */
    close(goc);
    if (write(s[1], "a", 1) != 1) return 1;
    cho();                                  /* vẫn báo, data ghi fd đã đóng */
    del("so fd cu (da dong):", goc);
    del("so fd ban sao:", ban);
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, khac)) return 1;
    printf("mo moi nhan fd %d (goc = %d)\n", khac[0], goc);
    del("so cu, nay la file khac:", khac[0]);
    close(khac[0]); close(khac[1]);

    if (dup2(ban, goc) != goc) return 1;    /* đưa đúng file về đúng số cũ */
    del("sau dup2(ban, goc):", goc);
    cho();
}
