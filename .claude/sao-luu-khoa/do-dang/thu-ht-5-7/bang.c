/* bang.c: bảng định tuyến đọc liên tục. ./bang: không ai ghi; ./bang ghi: sửa mỗi 100 ms. */
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <unistd.h>
#include "rcunho.h"

struct bang { int phienban; int cong[64]; };

static struct bang *_Atomic hien_hanh;
static pthread_rwlock_t khoa = PTHREAD_RWLOCK_INITIALIZER;
static atomic_int dung, san_sang;
static int co_ghi;
static int cach;                                   /* 0 rwlock, 1 fence mỗi lần, 2 QSBR */
static struct { _Alignas(64) long lan; long tong; } kq[TOI_DA];

static void *doc(void *p) {
  int toi = (int)(long)p;
  long n = 0, tong = 0;
  unsigned k = toi * 7919u;
  if (cach == 2) tinh_lang(toi);                   /* đăng ký trước khi đọc */
  atomic_fetch_add(&san_sang, 1);
  while (!atomic_load_explicit(&dung, memory_order_relaxed)) {
    for (int i = 0; i < 1024; i++, n++) {
      k = k * 1103515245u + 12345;
      if (cach == 0) pthread_rwlock_rdlock(&khoa);
      if (cach == 1) {                             /* rcu_read_lock: ghi ô của mình + rào */
        atomic_store_explicit(&nguoi_doc[toi].thay,
            atomic_load_explicit(&ky, memory_order_relaxed), memory_order_relaxed);
        atomic_thread_fence(memory_order_seq_cst);
      }
      struct bang *b = atomic_load_explicit(&hien_hanh, memory_order_acquire);
      tong += b->cong[(k >> 16) & 63] + b->phienban;
      if (cach == 1) nghi(toi);                    /* rcu_read_unlock */
      if (cach == 0) pthread_rwlock_unlock(&khoa);
    }
    if (cach == 2) tinh_lang(toi);                 /* mỗi 1024 lần tra mới báo một lần */
  }
  nghi(toi);
  kq[toi].lan = n; kq[toi].tong = tong;
  return NULL;
}

static struct bang *tao(int v) {
  struct bang *b = malloc(sizeof *b);
  b->phienban = v;
  for (int i = 0; i < 64; i++) b->cong[i] = i + v;
  return b;
}
static double giay(void) {
  struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec + t.tv_nsec * 1e-9;
}
static double do_mot(int n) {
  pthread_t t[TOI_DA];
  atomic_store(&dung, 0); atomic_store(&san_sang, 0);
  atomic_store(&hien_hanh, tao(0));
  for (long i = 0; i < n; i++) pthread_create(&t[i], NULL, doc, (void *)i);
  while (atomic_load(&san_sang) < n) sched_yield();
  double t0 = giay();
  for (int v = 1; v <= 3; v++) {                   /* chạy 300 ms */
    usleep(100000);
    if (!co_ghi) continue;
    struct bang *moi = tao(v), *cu;
    if (cach == 0) {
      pthread_rwlock_wrlock(&khoa);
      cu = atomic_exchange(&hien_hanh, moi);
      pthread_rwlock_unlock(&khoa);
    } else {
      cu = atomic_exchange(&hien_hanh, moi);       /* xuất bản bản mới */
      dong_bo();                                   /* đợi người đọc cũ */
    }
    free(cu);
  }
  atomic_store(&dung, 1);
  double t1 = giay();
  long lan = 0;
  for (int i = 0; i < n; i++) { pthread_join(t[i], NULL); lan += kq[i].lan; }
  free(atomic_load(&hien_hanh));
  return lan / (t1 - t0) / 1e6;
}
int main(int argc, char **argv) {
  (void)argv;
  co_ghi = argc > 1;
  const char *ten[] = {"rwlock", "rcu-rao", "qsbr"};
  printf("%s: triệu lần tra mỗi giây, cả tiến trình\n%-8s %8s %8s %8s %8s\n", co_ghi ? "có ghi" : "không ai ghi", "thread", "1", "2", "4", "8");
  for (cach = 0; cach < 3; cach++) {
    printf("%-8s", ten[cach]);
    for (int n = 1; n <= 8; n *= 2) { printf(" %8.0f", do_mot(n)); fflush(stdout); }
    putchar('\n');
  }
  return 0;
}
