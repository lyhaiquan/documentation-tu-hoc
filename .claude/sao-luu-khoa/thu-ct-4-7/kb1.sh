#!/bin/bash
# kb1: chương trình chết liên tục, rồi sửa nguyên nhân giữa lúc đang chờ. Mọi đồng hồ nhanh gấp 10.
D=$(dirname "$(readlink -f "$0")")
rm -rf ~/ct-4-7; mkdir -p ~/ct-4-7/manifests; cd ~/ct-4-7; cp $D/kubelet.py .
cat > manifests/web.json <<'J'
{ "name": "web", "grace": 30,
  "command": ["sh", "-c", "[ -f cau-hinh ] && exec sleep 60; exit 1"] }
J
export T0=$(date +%s.%N) CAP=8
timeout 26 python3 kubelet.py & K=$!
sleep 17
printf 't=%5.1f  == sửa nguyên nhân: tạo file cau-hinh\n' $(python3 -c "import time,os;print(time.time()-float(os.environ['T0']))")
touch cau-hinh
wait $K
echo "== tiến trình còn sống sau khi kubelet bị dừng"
pgrep -a -x -f 'sleep 60' | cut -d' ' -f2-
pkill -f 'kubelet.py --shim'; pkill -x -f 'sleep 60'
cd ~; rm -rf ~/ct-4-7
