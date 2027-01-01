/* bay.c: sửa file trong lúc các trang của nó còn nằm trong hàng đợi của socket.
   ./bay CÁCH SỬA [IP /run/netns/TÊN]   CÁCH: write sendfile   SỬA: ghi rename cat0
   Có IP và namespace thì dữ liệu đi qua veth thay vì lo. */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <fcntl.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/sendfile.h>
#include <sys/socket.h>
#include <unistd.h>

#define N 20000                       /* 4 trang 4096 + 3616 byte */
#define CHET(x) do { if ((x) < 0) { perror(#x); exit(1); } } while (0)

static void tom_tat(const char *b, int n) {   /* in các đoạn byte giống nhau */
  int dau = 0;
  for (int i = 1; i <= n; i++)
    if (i == n || b[i] != b[dau]) {
      if (b[dau]) printf("  [%d, %d) = '%c'\n", dau, i, b[dau]);
      else printf("  [%d, %d) = byte 0\n", dau, i);
      dau = i;
    }
}

int main(int argc, char **argv) {
  if (argc < 3) return 1;
  static char b[N];
  memset(b, 'C', N);                                    /* nội dung CŨ */
  int f = open("thu.dat", O_RDWR | O_CREAT | O_TRUNC, 0644);
  CHET(f);
  CHET(write(f, b, N));

  struct sockaddr_in a = { .sin_family = AF_INET };
  inet_pton(AF_INET, argc > 3 ? argv[3] : "127.0.0.1", &a.sin_addr);
  socklen_t l = sizeof a;
  int cu = open("/proc/self/ns/net", O_RDONLY);
  if (argc > 4) CHET(setns(open(argv[4], O_RDONLY), CLONE_NEWNET));
  int ng = socket(AF_INET, SOCK_STREAM, 0);              /* ổ nghe ở namespace nhận */
  CHET(bind(ng, (void *)&a, sizeof a));
  CHET(listen(ng, 1));
  CHET(getsockname(ng, (void *)&a, &l));
  if (argc > 4) CHET(setns(cu, CLONE_NEWNET));
  int s = socket(AF_INET, SOCK_STREAM, 0);
  CHET(connect(s, (void *)&a, sizeof a));
  int r = accept(ng, NULL, NULL);
  CHET(r);

  if (!strcmp(argv[1], "sendfile")) {
    off_t o = 0;
    printf("sendfile trả %zd\n", sendfile(s, f, &o, N));
  } else {
    CHET(lseek(f, 0, SEEK_SET));
    CHET(read(f, b, N));
    printf("read + write trả %zd\n", write(s, b, N));
  }
  usleep(100000);                                       /* bên nhận CHƯA đọc */

  memset(b, 'M', N);                                    /* nội dung MỚI */
  if (!strcmp(argv[2], "ghi")) {
    CHET(pwrite(f, b, 4096, 4096));                     /* ghi đè trang 1 tại chỗ */
  } else if (!strcmp(argv[2], "rename")) {
    int g = open("moi.tmp", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    CHET(write(g, b, N));
    CHET(rename("moi.tmp", "thu.dat"));                 /* inode mới thế tên cũ */
  } else {
    CHET(ftruncate(f, 6000));                           /* cắt giữa trang 1 */
  }
  shutdown(s, SHUT_WR);
  static char nhan[N];
  int n = 0, k;
  while ((k = recv(r, nhan + n, N - n, 0)) > 0) n += k;
  printf("bên nhận đọc được %d byte:\n", n);
  tom_tat(nhan, n);
  return 0;
}
