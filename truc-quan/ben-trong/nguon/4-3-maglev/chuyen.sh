#!/bin/bash
# Chạy trong WSL/Linux, không cần root: bash chuyen.sh. Gói chỉ đi trong một network namespace riêng.
cd "$(dirname "$0")"; x=$(mktemp); gcc -O2 -pthread chuyen.c -o "$x" || exit 1
unshare -rn bash -c "ip link set lo up; for k in 0 1 2; do $x \$k; done"; rm "$x"
