/* som.c: thay con trỏ rồi free. ./som: free ngay. ./som doi: đợi grace period. */
#include <pthread.h>
#include <semaphore.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include "rcunho.h"

struct cauhinh { int phienban; char may_dich[32]; };

static struct cauhinh *_Atomic hien_hanh;
static sem_t da_cam;                        /* ép đúng lịch: người đọc cầm con trỏ xong */

static void *doc(void *p) {
  (void)p;
  tinh_lang(0);
  struct cauhinh *c = atomic_load_explicit(&hien_hanh, memory_order_acquire);
  sem_post(&da_cam);
  usleep(50000);                            /* đang xử lý dở một request */
  printf("đọc: bản %d, %s\n", c->phienban, c->may_dich);
  fflush(stdout);
  nghi(0);                                  /* xong, không giữ gì nữa */
  return NULL;
}
static struct cauhinh *tao(int v, const char *dich) {
  struct cauhinh *c = malloc(sizeof *c);
  c->phienban = v;
  snprintf(c->may_dich, sizeof c->may_dich, "%s", dich);
  return c;
}
int main(int argc, char **argv) {
  int doi = argc > 1 && !strcmp(argv[1], "doi");
  pthread_t t;
  sem_init(&da_cam, 0, 0);
  atomic_store(&hien_hanh, tao(1, "10.0.0.1"));
  pthread_create(&t, NULL, doc, NULL);
  sem_wait(&da_cam);
  struct cauhinh *cu = atomic_exchange(&hien_hanh, tao(2, "10.0.0.2"));
  if (doi) { dong_bo(); puts("ghi: grace period xong"); }
  free(cu);
  puts("ghi: đã free bản 1");
  fflush(stdout);
  pthread_join(t, NULL);
  free(atomic_load(&hien_hanh));
  return 0;
}
