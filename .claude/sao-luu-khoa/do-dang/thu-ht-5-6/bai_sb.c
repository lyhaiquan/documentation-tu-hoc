/* sb.c: litmus store buffering (SB) và message passing (MP) trên x86.
   gcc -O1 -Wall -pthread sb.c -o sb && ./sb            */
#define _GNU_SOURCE
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>

#define LUOT 5000000
#define RAO_DICH() __asm__ volatile("" ::: "memory")

static _Alignas(128) atomic_int x;
static _Alignas(128) atomic_int y;
static _Alignas(128) atomic_int mo_cua, xong;        /* vạch xuất phát và về đích */
static _Alignas(128) int r1;
static _Alignas(128) int r2;
static int kieu, mp;

#define GHI(v, mo)  atomic_store_explicit(&(v), 1, mo)
#define DOC(v, mo)  atomic_load_explicit(&(v), mo)

enum { TRAN, RAO_TD, SFENCE, LFENCE, MFENCE, LOCKADD, XCHG, FENCE_SC, SC, ACQREL, SO_KIEU };
static const char *TEN[] = { "không rào", "barrier()", "sfence", "lfence", "mfence",
  "lock addl", "xchg", "atomic_thread_fence(seq_cst)", "store/load seq_cst", "release/acquire" };

/* một lần ghi "cua" rồi đọc "kia"; chỉ cái chen giữa là khác nhau */
static inline int sb(atomic_int *cua, atomic_int *kia, int k) {
  switch (k) {
  case RAO_TD:  GHI(*cua, memory_order_relaxed); RAO_DICH(); break;
  case SFENCE:  GHI(*cua, memory_order_relaxed); __asm__ volatile("sfence" ::: "memory"); break;
  case LFENCE:  GHI(*cua, memory_order_relaxed); __asm__ volatile("lfence" ::: "memory"); break;
  case MFENCE:  GHI(*cua, memory_order_relaxed); __asm__ volatile("mfence" ::: "memory"); break;
  case LOCKADD: GHI(*cua, memory_order_relaxed);
                __asm__ volatile("lock; addl $0,-4(%%rsp)" ::: "memory", "cc"); break;
  case XCHG:    atomic_exchange_explicit(cua, 1, memory_order_relaxed); break;
  case FENCE_SC: GHI(*cua, memory_order_relaxed); atomic_thread_fence(memory_order_seq_cst); break;
  case SC:      GHI(*cua, memory_order_seq_cst); return DOC(*kia, memory_order_seq_cst);
  case ACQREL:  GHI(*cua, memory_order_release); return DOC(*kia, memory_order_acquire);
  default:      GHI(*cua, memory_order_relaxed); break;
  }
  return DOC(*kia, memory_order_relaxed);
}

static void ghim(int cpu) {
  cpu_set_t s; CPU_ZERO(&s); CPU_SET(cpu, &s);
  if (pthread_setaffinity_np(pthread_self(), sizeof s, &s)) { perror("ghim"); exit(1); }
}
static inline unsigned ngau(unsigned *s) { *s = *s * 1103515245u + 12345u; return *s >> 16; }
static inline void tre(unsigned n) { while (n--) RAO_DICH(); }

static void *ben_kia(void *arg) {
  unsigned s = 7;
  ghim(*(int *)arg);
  for (int i = 1; i <= LUOT; i++) {
    while (atomic_load_explicit(&mo_cua, memory_order_acquire) != i) ;
    tre(ngau(&s) % 8);
    if (mp) {                                    /* đọc cờ rồi đọc dữ liệu */
      r1 = DOC(y, memory_order_relaxed);
      RAO_DICH();
      r2 = DOC(x, memory_order_relaxed);
    } else r2 = sb(&y, &x, kieu);
    atomic_store_explicit(&xong, i, memory_order_release);
  }
  return NULL;
}

int main(int argc, char **argv) {
  int a = argc > 1 ? atoi(argv[1]) : 0, b = argc > 2 ? atoi(argv[2]) : 2;
  pthread_t t;
  ghim(a);
  for (int m = 0; m < SO_KIEU + 1; m++) {
    long n[2][2] = {{0}};
    unsigned s = 1;
    mp = m == SO_KIEU; kieu = m;
    atomic_store(&mo_cua, 0); atomic_store(&xong, 0);
    pthread_create(&t, NULL, ben_kia, &b);
    for (int i = 1; i <= LUOT; i++) {
      atomic_store(&x, 0); atomic_store(&y, 0);
      atomic_store_explicit(&mo_cua, i, memory_order_release);
      tre(ngau(&s) % 128);
      if (mp) {                                  /* ghi dữ liệu rồi dựng cờ */
        GHI(x, memory_order_relaxed);
        RAO_DICH();
        GHI(y, memory_order_relaxed);
      } else r1 = sb(&x, &y, kieu);
      while (atomic_load_explicit(&xong, memory_order_acquire) != i) ;
      n[mp ? r1 : r1][r2]++;
    }
    pthread_join(t, NULL);
    if (!mp) printf("SB %-29s r1r2: 00=%-7ld 01=%-7ld 10=%-7ld 11=%ld\n", TEN[m], n[0][0], n[0][1], n[1][0], n[1][1]);
    else printf("MP thấy cờ=1 %ld lần, trong đó dữ liệu còn 0: %ld lần   (cờ=0: %ld)\n",
                n[1][0] + n[1][1], n[1][0], n[0][0] + n[0][1]);
    fflush(stdout);
  }
  return 0;
}
