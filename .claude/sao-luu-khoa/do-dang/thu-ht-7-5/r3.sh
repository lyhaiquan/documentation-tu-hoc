cp /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-5/*.c ~/ht-7-x5/ && cd ~/ht-7-x5 || exit 1
for f in mep bay chung doi doiket; do gcc -O1 -Wall $f.c -o $f -lpthread || echo FAIL $f; done
./mep | sed -n '/dup/,/dong fd/p'
./doi
./doiket
unshare -Urn sh -c 'ip link set lo up; ./bay; ./bay'
./chung; ./chung
