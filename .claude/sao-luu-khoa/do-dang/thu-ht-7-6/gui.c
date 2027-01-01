/* gui.c: gửi một file qua socket bằng nhiều cách, đo CPU của bên gửi và bên nhận.
   ./gui CÁCH FILE [-u] [-n số lượt] [-t] [-g CPU] [-r CPU]
   CÁCH: rw4k rw64k rw1m mmap sendfile splice      -u: Unix socket (mặc định TCP loopback)
   -t: bên nhận TCP vứt dữ liệu bằng MSG_TRUNC      -g/-r: ghim bên gửi/bên nhận vào một CPU
   -h IP -N /run/netns/TÊN: ổ nghe ở IP đó, trong network namespace TÊN (đi qua veth) */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <fcntl.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <sys/sendfile.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

#define CHET(x) do { if ((x) < 0) { perror(#x); exit(1); } } while (0)
static char dem[1 << 20];

static double giay(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec + t.tv_nsec / 1e9;
}
static double tv(struct timeval t) { return t.tv_sec + t.tv_usec / 1e6; }
static void ghim(int cpu) {
  if (cpu < 0) return;
  cpu_set_t s;
  CPU_ZERO(&s);
  CPU_SET(cpu, &s);
  CHET(sched_setaffinity(0, sizeof s, &s));
}
static void ghi_het(int s, const char *p, size_t n) {   /* write có thể ghi thiếu */
  while (n) {
    ssize_t k = write(s, p, n);
    CHET(k);
    p += k, n -= k;
  }
}

static int o_nghe(const char *ns) {          /* socket TCP, tạo ở namespace khác nếu có -N */
  if (!ns) return socket(AF_INET, SOCK_STREAM, 0);
  int cu = open("/proc/self/ns/net", O_RDONLY), moi = open(ns, O_RDONLY);
  CHET(cu);
  CHET(moi);
  CHET(setns(moi, CLONE_NEWNET));
  int fd = socket(AF_INET, SOCK_STREAM, 0);
  CHET(setns(cu, CLONE_NEWNET));
  close(cu), close(moi);
  return fd;
}

static void gui_file(const char *cach, int f, int s, off_t cỡ, int ong[2]) {
  if (!strncmp(cach, "rw", 2)) {
    size_t khoi = !strcmp(cach, "rw4k") ? 4096 : !strcmp(cach, "rw64k") ? 65536 : 1 << 20;
    ssize_t k;
    CHET(lseek(f, 0, SEEK_SET));
    while ((k = read(f, dem, khoi)) > 0) ghi_het(s, dem, k);
    CHET(k);
  } else if (!strcmp(cach, "mmap")) {
    char *m = mmap(NULL, cỡ, PROT_READ, MAP_SHARED, f, 0);
    if (m == MAP_FAILED) { perror("mmap"); exit(1); }
    ghi_het(s, m, cỡ);
    munmap(m, cỡ);
  } else if (!strcmp(cach, "sendfile")) {
    off_t o = 0;
    while (o < cỡ) {
      ssize_t k = sendfile(s, f, &o, cỡ - o);        /* kernel tự dời o */
      CHET(k);
      if (k == 0) break;                              /* file ngắn lại */
    }
  } else if (!strcmp(cach, "splice")) {
    loff_t o = 0;
    while (o < cỡ) {
      ssize_t k = splice(f, &o, ong[1], NULL, cỡ - o, SPLICE_F_MORE);
      CHET(k);
      if (k == 0) break;
      while (k) {
        ssize_t r = splice(ong[0], NULL, s, NULL, k, o < cỡ ? SPLICE_F_MORE : 0);
        CHET(r);
        k -= r;
      }
    }
  } else { fprintf(stderr, "không biết cách %s\n", cach); exit(1); }
}

int main(int argc, char **argv) {
  int un = 0, vut = 0, luot = 1, cg = -1, cn = -1, c;
  const char *ip = "127.0.0.1", *ns = NULL;
  while ((c = getopt(argc, argv, "utn:g:r:h:N:")) != -1) {
    if (c == 'u') un = 1; else if (c == 't') vut = 1;
    else if (c == 'n') luot = atoi(optarg);
    else if (c == 'h') ip = optarg; else if (c == 'N') ns = optarg;
    else if (c == 'g') cg = atoi(optarg); else if (c == 'r') cn = atoi(optarg);
  }
  if (argc - optind < 2) return 1;
  const char *cach = argv[optind];
  int f = open(argv[optind + 1], O_RDONLY);
  CHET(f);
  struct stat st;
  CHET(fstat(f, &st));

  int s, r;
  if (un) {
    int sv[2];
    CHET(socketpair(AF_UNIX, SOCK_STREAM, 0, sv));
    s = sv[0], r = sv[1];
  } else {
    struct sockaddr_in a = { .sin_family = AF_INET };
    inet_pton(AF_INET, ip, &a.sin_addr);
    socklen_t l = sizeof a;
    int ng = o_nghe(ns);
    CHET(bind(ng, (void *)&a, sizeof a));
    CHET(listen(ng, 1));
    CHET(getsockname(ng, (void *)&a, &l));
    s = socket(AF_INET, SOCK_STREAM, 0);
    CHET(connect(s, (void *)&a, sizeof a));
    r = accept(ng, NULL, NULL);
    CHET(r);
    close(ng);
  }
  int kenh[2];
  CHET(pipe(kenh));
  pid_t con = fork();
  CHET(con);
  if (!con) {                                          /* bên nhận */
    close(s);
    ghim(cn);
    long long tong = 0;
    ssize_t k;
    while ((k = recv(r, dem, sizeof dem, vut ? MSG_TRUNC : 0)) > 0) tong += k;
    struct rusage u;
    getrusage(RUSAGE_SELF, &u);
    double kq[3] = { tv(u.ru_utime), tv(u.ru_stime), (double)tong };
    ghi_het(kenh[1], (char *)kq, sizeof kq);
    _exit(0);
  }
  close(r);
  ghim(cg);
  int ong[2];
  CHET(pipe(ong));
  struct rusage u0, u1;
  getrusage(RUSAGE_SELF, &u0);
  double t0 = giay();
  for (int i = 0; i < luot; i++) gui_file(cach, f, s, st.st_size, ong);
  getrusage(RUSAGE_SELF, &u1);
  shutdown(s, SHUT_WR);
  double kq[3];
  CHET(read(kenh[0], kq, sizeof kq));
  double t = giay() - t0;
  waitpid(con, NULL, 0);
  if (kq[2] != (double)st.st_size * luot) { fprintf(stderr, "thiếu byte: %.0f\n", kq[2]); return 1; }
  printf("%-8s gửi user %.3f sys %.3f | nhận user %.3f sys %.3f | %.2f GB/s\n", cach,
         tv(u1.ru_utime) - tv(u0.ru_utime), tv(u1.ru_stime) - tv(u0.ru_stime),
         kq[0], kq[1], kq[2] / t / 1e9);
  return 0;
}
