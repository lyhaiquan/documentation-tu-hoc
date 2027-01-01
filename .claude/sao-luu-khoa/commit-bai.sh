#!/bin/bash
# commit-bai.sh <id> "<tên>" : đăng ký và commit một bài
set -e
cd /d/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6
python -X utf8 truc-quan/thuc-chien/lap-khoa.py | tail -1
git add truc-quan/thuc-chien/bai/${1/./-}-*.html truc-quan/thuc-chien/assets/khoa.js
git commit -qm "Khóa \"Bên dưới lớp vỏ\": bài $1 $2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git log --oneline -1; git status --short
