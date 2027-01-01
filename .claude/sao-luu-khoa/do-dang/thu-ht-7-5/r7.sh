mkdir ~/ht-7-x5 && cp /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-7-5/trich/*.c ~/ht-7-x5/ && cd ~/ht-7-x5 || exit 1
for f in bay doiket ket ma; do if gcc -O1 -Wall -Werror $f.c -o $f -lpthread 2>&1; then echo "OK $f"; else echo "FAIL $f"; fi; done
unshare -Urn sh -c 'ip link set lo up; ./bay'; ./doiket
cd ~ && rm -rf ~/ht-7-x5
