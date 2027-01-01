/* gia.c: giá một lần ghi theo mức thứ tự, một thread, không ai tranh. gcc -O1 -Wall gia.c -o gia */
#include <stdatomic.h>
#include <stdio.h>
#include <time.h>
#define N 100000000L
static atomic_int a;
static double ns(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e9 + t.tv_nsec; }
#define DO(ten, lenh) do { double t = ns(); for (long i = 0; i < N; i++) { lenh; __asm__ volatile("" ::: "memory"); } \
  printf("%-22s %5.2f ns\n", ten, (ns() - t) / N); } while (0)
int main(void) {
  DO("store relaxed", atomic_store_explicit(&a, 1, memory_order_relaxed));
  DO("store release", atomic_store_explicit(&a, 1, memory_order_release));
  DO("store seq_cst (xchg)", atomic_store_explicit(&a, 1, memory_order_seq_cst));
  DO("store + mfence", atomic_store_explicit(&a, 1, memory_order_relaxed); __asm__ volatile("mfence" ::: "memory"));
  DO("store + lock addl", atomic_store_explicit(&a, 1, memory_order_relaxed); __asm__ volatile("lock; addl $0,-4(%%rsp)" ::: "memory", "cc"));
  DO("load seq_cst", (void)atomic_load_explicit(&a, memory_order_seq_cst));
  return 0;
}
