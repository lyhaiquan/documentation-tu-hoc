/* cat.c: file bị cắt trong khi đang mmap. */
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/socket.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
  int f = open("cat.dat", O_RDWR | O_CREAT | O_TRUNC, 0644), sv[2];
  if (ftruncate(f, 65536) || socketpair(AF_UNIX, SOCK_STREAM, 0, sv)) return 1;
  char *m = mmap(NULL, 65536, PROT_READ, MAP_SHARED, f, 0);
  if (m == MAP_FAILED) return 1;
  if (ftruncate(f, 6000)) return 1;                    /* kẻ khác cắt file */

  ssize_t k = write(sv[0], m, 65536);
  printf("write(sock, m, 65536)        = %zd %s\n", k, k < 0 ? strerror(errno) : "");
  k = write(sv[0], m + 8192, 4096);
  printf("write(sock, m + 8192, 4096)  = %zd %s\n", k, k < 0 ? strerror(errno) : "");
  fflush(stdout);
  pid_t p = fork();
  if (!p) { volatile char c = m[8192]; (void)c; _exit(0); }   /* tự chạm trang đã mất */
  int st;
  waitpid(p, &st, 0);
  printf("tiến trình tự đọc m[8192]    : %s\n", WIFSIGNALED(st) ? strsignal(WTERMSIG(st)) : "bình thường");
  return 0;
}
