#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
atomic_int x, y; int r1, r2;
void *a(void *_) { atomic_store_explicit(&x, 1, memory_order_relaxed); r1 = atomic_load_explicit(&y, memory_order_relaxed); return NULL; }
void *b(void *_) { atomic_store_explicit(&y, 1, memory_order_relaxed); r2 = atomic_load_explicit(&x, memory_order_relaxed); return NULL; }
int main(void) { for (int i = 0; i < 2000; i++) { x = y = 0; pthread_t p, q; pthread_create(&p, NULL, a, NULL); pthread_create(&q, NULL, b, NULL); pthread_join(p, NULL); pthread_join(q, NULL); } puts("xong"); return 0; }
