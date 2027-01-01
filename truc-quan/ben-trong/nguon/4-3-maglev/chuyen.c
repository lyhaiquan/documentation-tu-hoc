/* Chuyển gói 64 byte: qua nhân từng gói, qua nhân theo lô, và qua vùng nhớ chung kiểu Maglev.
   Một luồng xử lý, chạy trong network namespace riêng (xem chuyen.sh). Ở cách thứ ba, một luồng khác đóng vai card mạng. */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <time.h>
#include <unistd.h>
#define M 65537
#define NOI (1 << 20)
static volatile int chay = 1; static unsigned bang[M]; static struct { unsigned h, may; } *noi;
static double gio(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec + t.tv_nsec / 1e9; }
static unsigned bam(const unsigned *p, int n) { unsigned h = 2166136261u; while (n--) { h = (h ^ *p++) * 0x85ebca6bu; h ^= h >> 15; } return h; }
/* việc của bộ cân bằng với mỗi gói: băm năm số, tra bảng nối, chưa có thì tra bảng Maglev, rồi viết 24 byte IP+GRE ở trước */
static inline void lam(unsigned char *g) { unsigned h = bam((unsigned *)(g + 24), 4), i = h & (NOI - 1); if (noi[i].h != h) { noi[i].h = h; noi[i].may = bang[h % M]; }
  unsigned *d = (unsigned *)g; d[0] = 0x45000058; d[1] = 0; d[2] = 0x402f0000; d[3] = 0x0a000001; d[4] = noi[i].may; d[5] = 0x00000800; }
static int o(int c) { int s = socket(AF_INET, SOCK_DGRAM, 0), b = 1, to = 4 << 20; struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons(c), .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  setsockopt(s, SOL_SOCKET, SO_REUSEPORT, &b, 4); setsockopt(s, SOL_SOCKET, SO_RCVBUF, &to, 4); if (bind(s, (void *)&a, sizeof a)) { perror("bind"); exit(1); } return s; }
static struct sockaddr_in toi(int c) { return (struct sockaddr_in){.sin_family = AF_INET, .sin_port = htons(c), .sin_addr.s_addr = htonl(INADDR_LOOPBACK)}; }
static void *ban(void *x) { int s = o(0); struct sockaddr_in d = toi(9000); static __thread unsigned char b[64][64]; struct iovec v[64]; struct mmsghdr m[64]; memset(m, 0, sizeof m); unsigned k = (unsigned)(long)x << 24;
  for (int i = 0; i < 64; i++) { v[i] = (struct iovec){b[i], 64}; m[i].msg_hdr = (struct msghdr){.msg_name = &d, .msg_namelen = sizeof d, .msg_iov = &v[i], .msg_iovlen = 1}; }
  while (chay) { for (int i = 0; i < 64; i++) *(unsigned *)b[i] = k + (rand_r(&k) & 0xffff); sendmmsg(s, m, 64, 0); } return 0; }
#define VONG 4096
static unsigned char (*kho)[2048]; static unsigned short nhan_[VONG]; static _Atomic unsigned long den, xong;
static void *card(void *x) { unsigned long n = 0; unsigned k = 1; while (chay) { unsigned long x = atomic_load_explicit(&xong, memory_order_acquire); int c = VONG - (n - x); if (c < 64) continue;
    for (int i = 0; i < 64; i++, n++) { nhan_[n % VONG] = n % VONG; unsigned *p = (unsigned *)(kho[n % VONG] + 24); k = k * 1103515245 + 12345; p[0] = k >> 15; } atomic_store_explicit(&den, n, memory_order_release); } return 0; }
int main(int c, char **v) { int kieu = atoi(v[1]); noi = calloc(NOI, 8); for (int i = 0; i < M; i++) bang[i] = i % 1000; pthread_t t[4]; double t0; long n = 0; double giay = 4;
  if (kieu < 2) { int s = o(9000), r = o(0); struct sockaddr_in d = toi(9999); for (long i = 0; i < 4; i++) pthread_create(&t[i], 0, ban, (void *)i); usleep(200000); t0 = gio();
    if (!kieu) { unsigned char g[256]; while ((n & 1023) || gio() - t0 < giay) { int l = recv(s, g + 24, 64, 0); if (l < 0) continue; lam(g); sendto(r, g, 88, 0, (void *)&d, sizeof d); n++; } }
    else { static unsigned char g[64][256]; struct iovec a[64], b[64]; struct mmsghdr x[64], y[64]; memset(x, 0, sizeof x); memset(y, 0, sizeof y);
      for (int i = 0; i < 64; i++) { a[i] = (struct iovec){g[i] + 24, 64}; b[i] = (struct iovec){g[i], 88}; x[i].msg_hdr = (struct msghdr){.msg_iov = &a[i], .msg_iovlen = 1}; y[i].msg_hdr = (struct msghdr){.msg_name = &d, .msg_namelen = sizeof d, .msg_iov = &b[i], .msg_iovlen = 1}; }
      while (gio() - t0 < giay) { int l = recvmmsg(s, x, 64, MSG_WAITFORONE, 0); if (l < 1) continue; for (int i = 0; i < l; i++) lam(g[i]); sendmmsg(r, y, l, 0); n += l; } } }
  else { kho = calloc(VONG, 2048); pthread_create(&t[0], 0, card, 0); t0 = gio(); while ((n & 1023) || gio() - t0 < giay) { unsigned long d = atomic_load_explicit(&den, memory_order_acquire), dau = n; for (; n < d; n++) lam(kho[nhan_[n % VONG]]); if (n != dau) atomic_store_explicit(&xong, n, memory_order_release); if (d == dau) { if (gio() - t0 >= giay) break; } } }
  double g = gio() - t0; chay = 0; printf("%s: %.2f triệu gói/giây, %.0f ns mỗi gói\n", kieu == 0 ? "qua nhân, mỗi gói hai lời gọi hệ thống" : kieu == 1 ? "qua nhân, gom 64 gói một lần" : "vùng nhớ chung, chỉ chuyền con trỏ, không có nhân", n / g / 1e6, g / n * 1e9); fflush(stdout); _exit(0); }
