/* doi.c: đo phía GHI. MEMBARRIER_CMD_GLOBAL trong kernel 6.6 gọi synchronize_rcu(). */
#define _GNU_SOURCE
#include <linux/membarrier.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/syscall.h>
#include <time.h>
#include <unistd.h>

#define LAN 40

static double ms(void) {
  struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec * 1e3 + t.tv_nsec * 1e-6;
}
static int cho_gp(void) { return syscall(SYS_membarrier, MEMBARRIER_CMD_GLOBAL, 0, 0); }
static int so_sanh(const void *a, const void *b) {
  double x = *(const double *)a, y = *(const double *)b;
  return (x > y) - (x < y);
}
static void *goi(void *p) {
  double *d = p;
  for (int i = 0; i < LAN; i++) {
    double t0 = ms();
    if (cho_gp()) { perror("membarrier"); exit(1); }
    d[i] = ms() - t0;
  }
  return NULL;
}
static void do_voi(int n) {
  static double d[8 * LAN];
  pthread_t t[8];
  double t0 = ms();
  for (int i = 0; i < n; i++) pthread_create(&t[i], NULL, goi, d + i * LAN);
  for (int i = 0; i < n; i++) pthread_join(t[i], NULL);
  double tong = ms() - t0;
  qsort(d, n * LAN, sizeof *d, so_sanh);
  printf("%d thread, %3d lần gọi: ít nhất %5.1f  giữa %5.1f  nhiều nhất %5.1f ms | cả đợt %4.0f ms\n",
         n, n * LAN, d[0], d[n * LAN / 2], d[n * LAN - 1], tong);
}
int main(void) {
  do_voi(1);
  do_voi(8);
  return 0;
}
