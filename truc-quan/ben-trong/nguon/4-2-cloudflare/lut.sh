#!/bin/bash
# Chạy trong WSL/Linux, không cần root: bash lut.sh
# Mọi gói nằm trong một network namespace riêng, không ra khỏi máy, không đổi cấu hình mạng của máy.
cd "$(dirname "$0")"; x=$(mktemp); gcc -O2 -pthread lut.c -o "$x" || exit 1
unshare -rn bash -c '
ip link set lo up
echo "không có lụt:";                       '$x' nhan 0
echo "bỏ rác trong ứng dụng:";              '$x' app 8
echo "bỏ rác bằng bộ lọc gắn ở socket:";    '$x' bpf 8
tc qdisc add dev lo ingress && tc filter add dev lo parent ffff: protocol ip u32 match ip sport 6666 0xffff action drop && { echo "bỏ rác ngay khi gói vào card mạng ảo (tc ingress):"; '$x' nhan 8; }'
rm "$x"
