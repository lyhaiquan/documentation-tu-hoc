cd /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ht-5-6
for f in sb dich gia; do cmp bai_$f.c $f.c && echo "$f.c khop"; done
gcc -O1 -Wall -pthread bai_sb.c -o sbb && gcc -O2 -Wall -pthread bai_dich.c -o dichb && gcc -O1 -Wall bai_gia.c -o giab && echo "bien dich sach"
timeout 30 ./sbb 0 2; ./dichb; ./dichb dung
