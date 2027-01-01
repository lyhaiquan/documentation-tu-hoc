/* rcunho.h: RCU thu nhỏ ở user space (kiểu QSBR). Đồ chơi để học, không thay liburcu. */
#include <sched.h>
#include <stdatomic.h>

#define TOI_DA 16

static atomic_ulong ky = 1;                      /* số kỳ, chỉ tăng */
static struct { _Alignas(64) atomic_ulong thay; } nguoi_doc[TOI_DA];  /* 0 = nghỉ */

/* Người đọc gọi khi KHÔNG còn giữ con trỏ nào: "tôi đã thấy tới kỳ này". */
static inline void tinh_lang(int toi) {
  atomic_thread_fence(memory_order_seq_cst);     /* các lần đọc trước phải xong */
  atomic_store_explicit(&nguoi_doc[toi].thay,
      atomic_load_explicit(&ky, memory_order_relaxed), memory_order_relaxed);
  atomic_thread_fence(memory_order_seq_cst);     /* rồi mới đọc tiếp */
}
static inline void nghi(int toi) {
  atomic_store_explicit(&nguoi_doc[toi].thay, 0, memory_order_release);
}
/* Đợi một grace period: ai đang đọc từ trước lúc gọi đều đã tĩnh lặng. */
static void dong_bo(void) {
  atomic_thread_fence(memory_order_seq_cst);
  unsigned long moc = atomic_fetch_add(&ky, 1) + 1;
  for (int i = 0; i < TOI_DA; i++)
    for (;;) {
      unsigned long c = atomic_load_explicit(&nguoi_doc[i].thay, memory_order_acquire);
      if (c == 0 || c >= moc) break;             /* nghỉ, hoặc đã qua kỳ mới */
      sched_yield();
    }
  atomic_thread_fence(memory_order_seq_cst);
}
