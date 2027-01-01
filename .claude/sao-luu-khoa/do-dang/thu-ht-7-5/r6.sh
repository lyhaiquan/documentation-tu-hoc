mkdir ~/ht-7-x5 && cp /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-5/trich/*.c ~/ht-7-x5/ && cd ~/ht-7-x5 || exit 1
for f in *.c; do gcc -O1 -Wall -Werror $f -o ${f%.c} -lpthread && echo OK $f; done
./ma | tail -2; unshare -Urn sh -c 'ip link set lo up; ./ket | head -2'
cd ~ && rm -rf ~/ht-7-x5
