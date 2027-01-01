cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-5
mkdir -p ~/ht-7-x5 && cp *.c ~/ht-7-x5/ && cd ~/ht-7-x5 && gcc -O1 -Wall ket.c -o ket && unshare -Urn sh -c 'ip link set lo up; ./ket'
