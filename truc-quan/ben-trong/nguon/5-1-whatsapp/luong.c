// Giá của một thread đang chờ, so với một ô trạng thái nhỏ; và giá của một ổ khóa chung.
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>
static double gio(void){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec+t.tv_nsec/1e9;}
static long doc(const char*f,const char*k){FILE*p=fopen(f,"r");char d[256];long v=0;while(fgets(d,256,p))if(!strncmp(d,k,strlen(k)))sscanf(d+strlen(k),"%ld",&v);fclose(p);return v;}
static pthread_mutex_t cua=PTHREAD_MUTEX_INITIALIZER;static volatile int chay=1;
static void*ngoi(void*a){char x[64];x[0]=1;(void)x;pthread_mutex_lock(&cua);pthread_mutex_unlock(&cua);return a;}
struct o{pthread_mutex_t k;long n;char dem[88];}__attribute__((aligned(128)));static struct o os[64];static int chung;
static void*lam(void*a){long i=(long)a,n=0;struct o*p=&os[chung?0:i];while(chay){pthread_mutex_lock(&p->k);p->n++;pthread_mutex_unlock(&p->k);n++;}return(void*)n;}
int main(int c,char**v){
  if(c>1&&!strcmp(v[1],"khoa")){for(chung=1;chung>=0;chung--)for(int T=1;T<=16;T*=4){pthread_t t[16];chay=1;for(int i=0;i<64;i++)pthread_mutex_init(&os[i].k,0);for(long i=0;i<T;i++)pthread_create(t+i,0,lam,(void*)i);sleep(1);chay=0;long s=0;for(int i=0;i<T;i++){void*r;pthread_join(t[i],&r);s+=(long)r;}printf("  %s, %2d thread: %.0f triệu lần mỗi giây\n",chung?"một ổ khóa chung":"mỗi thread một ổ khóa",T,s/1e6);}return 0;}
  int N=10000;pthread_t*t=malloc(N*sizeof*t);long r0=doc("/proc/self/status","VmRSS:"),v0=doc("/proc/self/status","VmSize:"),k0=doc("/proc/meminfo","KernelStack:");pthread_mutex_lock(&cua);double g=gio();int i;for(i=0;i<N;i++)if(pthread_create(t+i,0,ngoi,0))break;g=gio()-g;sleep(1);
  long r=doc("/proc/self/status","VmRSS:")-r0,z=doc("/proc/self/status","VmSize:")-v0,k=doc("/proc/meminfo","KernelStack:")-k0;
  printf("%d thread chỉ ngồi chờ: tạo mất %.0f ms; mỗi thread giữ %.1f KB RAM của chương trình và %.1f KB của nhân, đặt chỗ %.0f KB địa chỉ\n",i,g*1000,(double)r/i,(double)k/i,(double)z/i);
  pthread_mutex_unlock(&cua);for(int j=0;j<i;j++)pthread_join(t[j],0);
  r0=doc("/proc/self/status","VmRSS:");g=gio();int M=1000000;char**p=malloc(M*sizeof*p);for(int j=0;j<M;j++){p[j]=malloc(2616);memset(p[j],1,2616);}g=gio()-g;r=doc("/proc/self/status","VmRSS:")-r0;
  printf("%d ô trạng thái 2.616 byte, bằng một tiến trình Erlang mới sinh: tạo mất %.0f ms, mỗi ô %.1f KB\n",M,g*1000,(double)r/M);}
