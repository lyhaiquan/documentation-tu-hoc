cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6
for D in 32 128 512; do gcc -O1 -Wall -pthread sb$D.c -o sb$D && echo "== D=$D" && timeout 30 ./sb$D 0 2 | sed -n '1p;5p;11p'; done
