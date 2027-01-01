/* zc.c: MSG_ZEROCOPY qua loopback; đọc thông báo hoàn tất ở error queue. */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <errno.h>
#include <linux/errqueue.h>
#include <stdio.h>
#include <string.h>
#include <sys/socket.h>
#include <sys/wait.h>
#include <unistd.h>

static long xong, bi_chep, bao;
static void doc_bao(int s) {
  for (;;) {
    char ctl[256];
    struct msghdr m = { .msg_control = ctl, .msg_controllen = sizeof ctl };
    if (recvmsg(s, &m, MSG_ERRQUEUE) < 0) return;
    for (struct cmsghdr *c = CMSG_FIRSTHDR(&m); c; c = CMSG_NXTHDR(&m, c)) {
      struct sock_extended_err *e = (void *)CMSG_DATA(c);
      if (e->ee_origin != SO_EE_ORIGIN_ZEROCOPY) continue;
      long n = e->ee_data - e->ee_info + 1;           /* một thông báo gói cả dải lần send */
      bao++, xong += n;
      if (e->ee_code & SO_EE_CODE_ZEROCOPY_COPIED) bi_chep += n;
    }
  }
}
int main(void) {
  struct sockaddr_in a = { .sin_family = AF_INET };
  inet_pton(AF_INET, "127.0.0.1", &a.sin_addr);
  socklen_t l = sizeof a;
  int ng = socket(AF_INET, SOCK_STREAM, 0), s = socket(AF_INET, SOCK_STREAM, 0), mot = 1;
  if (bind(ng, (void *)&a, sizeof a) || listen(ng, 1) || getsockname(ng, (void *)&a, &l) ||
      connect(s, (void *)&a, sizeof a)) return 1;
  int r = accept(ng, NULL, NULL);
  if (!fork()) {
    close(s);
    static char b[1 << 20];
    while (recv(r, b, sizeof b, 0) > 0) {}
    _exit(0);
  }
  if (setsockopt(s, SOL_SOCKET, SO_ZEROCOPY, &mot, sizeof mot)) { perror("SO_ZEROCOPY"); return 1; }
  static char b[65536];
  long gui = 0, hetCho = 0;
  while (gui < 2000) {
    ssize_t k = send(s, b, sizeof b, MSG_ZEROCOPY);
    if (k < 0 && errno == ENOBUFS) { hetCho++; doc_bao(s); continue; }
    if (k < 0) { perror("send"); return 1; }
    gui++;
    doc_bao(s);
  }
  for (int i = 0; i < 100 && xong < gui; i++) { usleep(10000); doc_bao(s); }
  printf("send %ld lần x 64 KiB, ENOBUFS %ld lần\n", gui, hetCho);
  printf("báo xong %ld lần send trong %ld thông báo; bị chép (COPIED): %ld\n", xong, bao, bi_chep);
  shutdown(s, SHUT_WR);
  wait(NULL);
  return 0;
}
