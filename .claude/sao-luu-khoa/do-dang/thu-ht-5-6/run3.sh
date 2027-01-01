cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6
gcc -O2 -c lenh.c -o lenh.o && objdump -d --no-show-raw-insn lenh.o | grep -v '^$' | tail -n +5
gcc -O2 -Wall -pthread dich.c -o dich; objdump -d --no-show-raw-insn dich | awk '/<(cho_co|cho_co_dung|gui|lam_viec)>:/,/^$/'
./dich; ./dich dung
gcc -O1 -Wall gia.c -o gia && for i in 1 2 3; do taskset -c 2 ./gia; echo; done
