/* rb.c: những chỗ sendfile/splice từ chối, và trả thiếu khi socket không chờ. */
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/sendfile.h>
#include <sys/socket.h>
#include <unistd.h>

static void thu(const char *ten, int ra, int vao) {
  ssize_t k = sendfile(ra, vao, NULL, 4096);
  printf("sendfile(socket, %-18s) = %5zd  %s\n", ten, k, k < 0 ? strerror(errno) : "");
}
int main(void) {
  int sv[2], sv2[2], p[2];
  if (socketpair(AF_UNIX, SOCK_STREAM, 0, sv) || socketpair(AF_UNIX, SOCK_STREAM, 0, sv2) || pipe(p)) return 1;
  if (write(p[1], "abc", 3) != 3 || write(sv2[1], "abc", 3) != 3) return 1;
  const char *ds[] = { "/proc/meminfo", "/proc/self/maps", "/proc/version", "/proc/self/status" };
  for (int i = 0; i < 4; i++) {
    int f = open(ds[i], O_RDONLY);
    thu(ds[i], sv[0], f);
    static char b[65536];
    while (recv(sv[1], b, sizeof b, MSG_DONTWAIT) > 0) {}
    close(f);
  }
  thu("socket", sv[0], sv2[0]);
  thu("pipe", sv[0], p[0]);
  ssize_t k = splice(sv2[0], NULL, sv[0], NULL, 3, 0);
  printf("splice(socket -> socket)            = %5zd  %s\n", k, k < 0 ? strerror(errno) : "");
  int f = open("thu.dat", O_RDONLY), g = open("app.log", O_WRONLY | O_CREAT | O_APPEND, 0644);
  k = sendfile(g, f, NULL, 10);
  printf("sendfile(file O_APPEND, file)       = %5zd  %s\n", k, k < 0 ? strerror(errno) : "");

  /* socket O_NONBLOCK, không ai đọc */
  int to = open("f200", O_RDONLY);
  fcntl(sv[0], F_SETFL, O_NONBLOCK);
  off_t o = 0;
  for (int i = 0; i < 3; i++) {
    k = sendfile(sv[0], to, &o, 1 << 20);
    printf("sendfile 1 MiB, O_NONBLOCK          = %6zd  offset=%ld %s\n", k, (long)o, k < 0 ? strerror(errno) : "");
  }
  return 0;
}
