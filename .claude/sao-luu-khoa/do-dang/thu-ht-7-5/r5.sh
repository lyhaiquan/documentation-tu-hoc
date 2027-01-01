rm -rf ~/ht-7-x5; mkdir ~/ht-7-x5; cp /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-5/*.c ~/ht-7-x5/; cd ~/ht-7-x5 || exit 1
for f in *.c; do gcc -O1 -Wall -Werror $f -o ${f%.c} -lpthread 2>&1 | head -5; done
./ma
./scale; ./scale
./dem
ipcs -a | grep -c ^0x; ls /dev/shm
