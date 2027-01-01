#!/bin/bash
# commit-ht.sh <p-b> "<tiêu đề>" : sao lưu nguồn, commit đúng một bài
S=D:/Temp/claude/s/808512082245/scratchpad; cd D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6
mkdir -p .claude/sao-luu-khoa; cp $S/bai/ht-$1.txt $S/kiem/ht-$1.mjs .claude/sao-luu-khoa/
git add truc-quan/he-thong/bai/$1-*.html 2>/dev/null
git commit -qm "Khóa hệ thống và kernel: bài ${1/-/.} $2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git log --oneline -1; echo "$1 đã commit" >> $S/TIEN-DO.md
