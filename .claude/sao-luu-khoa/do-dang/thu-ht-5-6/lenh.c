#include <stdatomic.h>
#define O(n, mo) void ghi_##n(atomic_int *p) { atomic_store_explicit(p, 1, mo); }
O(relaxed, memory_order_relaxed) O(release, memory_order_release) O(seq_cst, memory_order_seq_cst)
int doc_relaxed(atomic_int *p) { return atomic_load_explicit(p, memory_order_relaxed); }
int doc_acquire(atomic_int *p) { return atomic_load_explicit(p, memory_order_acquire); }
int doc_seq_cst(atomic_int *p) { return atomic_load_explicit(p, memory_order_seq_cst); }
void rao_sc(void) { atomic_thread_fence(memory_order_seq_cst); }
void rao_ar(void) { atomic_thread_fence(memory_order_acq_rel); }
void sync_full(void) { __sync_synchronize(); }
