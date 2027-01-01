cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-5-7
gcc -O1 -Wall -pthread bang.c -o /tmp/bang57 && gcc -O1 -Wall -pthread doi.c -o /tmp/doi57 && gcc -O1 -g -Wall -pthread -fsanitize=address som.c -o /tmp/som57 && gcc -O1 -Wall -pthread som.c -o /tmp/som57b || exit 1
for i in 1 2; do /tmp/bang57; /tmp/bang57 ghi; done
/tmp/doi57
/tmp/som57 2>&1 | head -18; echo ---; /tmp/som57 doi
grep RCU /proc/softirqs | cut -c1-70
rm -f /tmp/bang57 /tmp/doi57 /tmp/som57 /tmp/som57b
