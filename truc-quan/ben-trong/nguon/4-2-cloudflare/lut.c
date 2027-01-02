/* Lụt gói UDP rác vào một dịch vụ trên 127.0.0.1, trong network namespace riêng (xem lut.sh).
   Khách thật gửi 2.000 gói/giây, mỗi gói cần 20 micro giây xử lý. Gói rác đều đi từ cổng 6666.
   ./lut app|bpf|nhan  : bỏ gói rác trong ứng dụng | bằng bộ lọc gắn ở socket | không lọc (nhân đã bỏ bằng tc, hoặc không có lụt) */
#define _GNU_SOURCE
#include <arpa/inet.h>
#include <linux/filter.h>
#include <pthread.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <time.h>
#include <unistd.h>
static volatile int chay = 1;
static struct sockaddr_in dich;
static long rac, nhan_rac, gui, ve, tre_tong;
static long ns(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1000000000L + t.tv_nsec; }
static int o(int cong) { int s = socket(AF_INET, SOCK_DGRAM, 0), b = 1; struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons(cong), .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  setsockopt(s, SOL_SOCKET, SO_REUSEPORT, &b, 4); if (bind(s, (void *)&a, sizeof a)) { perror("bind"); exit(1); } return s; }
static void *lut(void *x) { int s = o(6666); char b[18] = "rac"; struct iovec v = {b, 18}; struct mmsghdr m[64]; memset(m, 0, sizeof m);
  for (int i = 0; i < 64; i++) m[i].msg_hdr = (struct msghdr){.msg_name = &dich, .msg_namelen = sizeof dich, .msg_iov = &v, .msg_iovlen = 1};
  long n = 0; while (chay) { int k = sendmmsg(s, m, 64, 0); if (k > 0) n += k; } __sync_fetch_and_add(&rac, n); return 0; }
static void *phuc_vu(void *c) { int s = *(int *)c; char b[64]; struct sockaddr_in a; struct timeval tv = {0, 100000}; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof tv);
  while (chay) { socklen_t l = sizeof a; int n = recvfrom(s, b, 64, 0, (void *)&a, &l); if (n < 0) continue;
    if (ntohs(a.sin_port) == 6666) { nhan_rac++; continue; }
    long h = ns() + 20000; while (ns() < h); sendto(s, b, n, 0, (void *)&a, l); } return 0; }
static void *nghe(void *c) { int s = *(int *)c; long t; struct timeval tv = {0, 100000}; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof tv);
  while (chay) if (recv(s, &t, 8, 0) == 8) { ve++; tre_tong += ns() - t; } return 0; }
int main(int c, char **v) {
  int giay = 5, luong = c > 2 ? atoi(v[2]) : 2; dich = (struct sockaddr_in){.sin_family = AF_INET, .sin_port = htons(9000), .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  int pv = o(9000), kh = o(7777);
  if (!strcmp(v[1], "bpf")) { struct sock_filter f[] = {{BPF_LD | BPF_H | BPF_ABS, 0, 0, 0}, {BPF_JMP | BPF_JEQ | BPF_K, 0, 1, 6666}, {BPF_RET, 0, 0, 0}, {BPF_RET, 0, 0, 65535}}; struct sock_fprog p = {4, f};
    if (setsockopt(pv, SOL_SOCKET, SO_ATTACH_FILTER, &p, sizeof p)) { perror("bpf"); return 1; } }
  pthread_t a, b, l[8]; pthread_create(&a, 0, phuc_vu, &pv); pthread_create(&b, 0, nghe, &kh); for (int i = 0; i < luong; i++) pthread_create(&l[i], 0, lut, 0);
  usleep(200000); long t0 = ns(); for (int i = 0; i < giay * 2000; i++) { while (ns() < t0 + i * 500000L) sched_yield(); long t = ns(); sendto(kh, &t, 8, 0, (void *)&dich, sizeof dich); gui++; }
  usleep(300000); chay = 0; double g = (ns() - t0) / 1e9 + .2; for (int i = 0; i < luong; i++) pthread_join(l[i], 0); pthread_join(a, 0); pthread_join(b, 0);
  printf("rác bắn %.2f triệu/giây, ứng dụng phải nhận %.2f triệu/giây; khách thật được trả lời %ld/%ld = %.1f%%, trễ trung bình %.0f micro giây\n", rac / g / 1e6, nhan_rac / g / 1e6, ve, gui, 100.0 * ve / gui, ve ? tre_tong / 1e3 / ve : 0);
}
