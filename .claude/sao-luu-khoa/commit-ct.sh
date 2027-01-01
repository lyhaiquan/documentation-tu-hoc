#!/bin/bash
# commit-ct.sh <p-b> "<tên>"
set -e
cd /d/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6
S=/d/Temp/claude/s/808512082245/scratchpad
grep -qE "@@[A-Z_]+@@|KET_QUA_" $S/thu-ct-$1/phan1.txt && { echo "CÒN CHỖ TRỐNG, không commit"; exit 1; }
if [ -f $S/kq-$1.txt ] && ! { grep -q "^ĐẠT" $S/kq-$1.txt && grep -q "bỏ sót: 0" $S/kq-$1.txt && grep -q "không thấy: 0" $S/kq-$1.txt; }; then echo "CHƯA QUA KIỂM, không commit"; exit 1; fi
cp $S/bai/ct-$1.txt .claude/sao-luu-khoa/bai/; mkdir -p .claude/sao-luu-khoa/kiem .claude/sao-luu-khoa/thu-ct-$1; cp $S/kiem/ct-$1.mjs .claude/sao-luu-khoa/kiem/; cp $S/thu-ct-$1/kb* .claude/sao-luu-khoa/thu-ct-$1/
python -X utf8 truc-quan/thuc-chien/lap-khoa.py container | tail -1
git add truc-quan/container/bai/$1-*.html truc-quan/container/assets/khoa.js 2>/dev/null
ls truc-quan/container/index.html >/dev/null && git add -u truc-quan/container/index.html
git commit -qm "Bài ${1/-/.} $2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git log --oneline -1; git status --short
