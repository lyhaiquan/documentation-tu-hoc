#!/bin/bash
# soat.sh <p-b>: chạy song song kiểm trang và lab, ghép ảnh, in phần chữ
S=D:/Temp/claude/s/808512082245/scratchpad; cd D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6
f=$(basename $(ls truc-quan/he-thong/bai/$1-*.html))
node truc-quan/he-thong/qa/kiem-trang.mjs $f $S/anh > $S/kt-$1.txt 2>&1 & a=$!
node $S/kiem/ht-$1.mjs > $S/kl-$1.txt 2>&1 & b=$!
wait $a; echo "trang: mã $?"; wait $b; echo "lab: mã $?"
grep -v '^ảnh' $S/kt-$1.txt | tr -d '\n' | cut -c1-600; echo
awk '/^ *bắt/{n++;next}{print}END{print "dòng bắt:",n}' $S/kl-$1.txt | tail -12 | cut -c1-120
grep -in "lọt\|không bắt\|BỎ SÓT" $S/kl-$1.txt | head
python -X utf8 $S/ghep.py $1
grep -n "lyhai\|LAPTOP-" $S/bai/ht-$1.txt | head -3
awk '/^===html$/{p=1;print;next} /^@6/{p=0} /^===[a-z]+$/{p=0} p' $S/bai/ht-$1.txt
