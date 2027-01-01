cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6
gcc -O1 -Wall -pthread sb.c -o sb && for i in 1 2 3; do echo "== lượt $i"; timeout 60 ./sb 0 2; done; echo "== cặp hyperthread 0 1"; timeout 60 ./sb 0 1
echo == objdump; objdump -d --no-show-raw-insn sb | awk '/<ben_kia>:/,/^$/' | grep -E "mfence|xchg|lock|sfence|lfence|mov .*\(%rip\)|movl +\$0x1" | head -60
