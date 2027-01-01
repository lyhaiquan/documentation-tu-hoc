/* dich.c: trình biên dịch đảo và bỏ truy cập bộ nhớ thường. gcc -O2 -Wall -pthread dich.c -o dich */
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int co, du_lieu, ban;

__attribute__((noinline)) void cho_co(void) { while (!co) ; }
__attribute__((noinline)) void cho_co_dung(void) { while (!__atomic_load_n(&co, __ATOMIC_ACQUIRE)) ; }
__attribute__((noinline)) void gui(int v) { du_lieu = v; co = 1; }
__attribute__((noinline)) void lam_viec(void) { ban = 1; du_lieu++; ban = 0; }

static void het_gio(int s) {
  const char m[] = "TREO: 2 giây vẫn quay, dù cờ đã bật\n";
  if (write(1, m, sizeof m - 1)) _exit(2);
}
static void *bat_co(void *_) { usleep(10000); __atomic_store_n(&co, 1, __ATOMIC_RELEASE); return NULL; }

int main(int argc, char **argv) {
  pthread_t t;
  signal(SIGALRM, het_gio);
  alarm(2);
  pthread_create(&t, NULL, bat_co, NULL);
  if (argc > 1) cho_co_dung(); else cho_co();
  puts("thấy cờ, thoát");
  return 0;
}
