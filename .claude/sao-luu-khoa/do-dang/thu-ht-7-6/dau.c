/* dau.c: gửi header 100 byte rồi file 1000 byte. ./dau CÁCH IP /run/netns/TÊN
   CÁCH: tach (write + sendfile)  cork (TCP_CORK)  more (MSG_MORE). TCP_NODELAY luôn bật. */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <fcntl.h>
#include <netinet/tcp.h>
#include <sched.h>
#include <stdio.h>
#include <string.h>
#include <sys/sendfile.h>
#include <sys/socket.h>
#include <unistd.h>

int main(int argc, char **argv) {
  if (argc < 4) return 1;
  static char b[4096];
  int f = open("nho.dat", O_RDWR | O_CREAT | O_TRUNC, 0644), mot = 1, khong = 0;
  if (write(f, b, 1000) != 1000) return 1;
  struct sockaddr_in a = { .sin_family = AF_INET, .sin_port = htons(8000) };
  inet_pton(AF_INET, argv[2], &a.sin_addr);
  int cu = open("/proc/self/ns/net", O_RDONLY);
  if (setns(open(argv[3], O_RDONLY), CLONE_NEWNET)) return 1;
  int ng = socket(AF_INET, SOCK_STREAM, 0);
  setsockopt(ng, SOL_SOCKET, SO_REUSEADDR, &mot, sizeof mot);
  if (bind(ng, (void *)&a, sizeof a) || listen(ng, 1) || setns(cu, CLONE_NEWNET)) return 1;
  int s = socket(AF_INET, SOCK_STREAM, 0);
  if (connect(s, (void *)&a, sizeof a)) return 1;
  int r = accept(ng, NULL, NULL);
  setsockopt(s, IPPROTO_TCP, TCP_NODELAY, &mot, sizeof mot);

  int cork = !strcmp(argv[1], "cork"), more = !strcmp(argv[1], "more");
  off_t o = 0;
  if (cork) setsockopt(s, IPPROTO_TCP, TCP_CORK, &mot, sizeof mot);
  send(s, b, 100, more ? MSG_MORE : 0);               /* header */
  sendfile(s, f, &o, 1000);                           /* thân */
  if (cork) setsockopt(s, IPPROTO_TCP, TCP_CORK, &khong, sizeof khong);

  for (int n = 0; n < 1100;) n += read(r, b, sizeof b);
  return 0;
}
