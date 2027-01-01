cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6
gcc -O1 -g -Wall -pthread -fsanitize=thread tsan.c -o tsan && setarch x86_64 -R ./tsan 2>&1 | grep -c WARNING; setarch x86_64 -R ./tsan 2>&1 | tail -2
