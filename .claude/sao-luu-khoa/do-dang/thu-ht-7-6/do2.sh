ulimit -c 0
cd ~/ht-7-6; S=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-6
for p in bay cat rb zc; do gcc -O1 -Wall $S/$p.c -o $p || exit 1; done
for c in write sendfile; do for s in ghi rename cat0; do echo "\$ ./bay $c $s"; ./bay $c $s; done; done
./cat; ./rb; ./zc; ./zc
for c in rw4k rw64k rw1m mmap sendfile splice; do echo "== strace $c"; strace -f -c -e trace=read,write,sendfile,splice ./gui $c f200 2>&1 | grep -v "^strace" | tail -9; done
