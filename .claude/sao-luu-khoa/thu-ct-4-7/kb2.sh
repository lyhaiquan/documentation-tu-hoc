#!/bin/bash
# kb2: đếm lại sau khi chạy đủ lâu, sửa manifest, kubelet chết rồi sống lại, xóa file.
D=$(dirname "$(readlink -f "$0")")
rm -rf ~/ct-4-7; mkdir -p ~/ct-4-7/manifests; cd ~/ct-4-7; cp $D/kubelet.py .
moc() { printf 't=%5.1f  == %s\n' $(python3 -c "import time,os;print(time.time()-float(os.environ['T0']))") "$1"; }
# lần chạy thứ 3 sống 4 giây (dài hơn RESET), các lần khác chết ngay
cat > chay.sh <<'S'
n=$(cat dem 2>/dev/null || echo 0); echo $((n+1)) > dem
[ $n = 3 ] && sleep 4
exit 1
S
echo '{ "name": "web", "grace": 30, "command": ["sh", "chay.sh"] }' > manifests/web.json
export T0=$(date +%s.%N) CAP=8 RESET=3
python3 kubelet.py & K=$!
sleep 9.5
moc "sửa manifest: lệnh mới, lờ SIGTERM"
echo '{ "name": "web", "grace": 30, "command": ["sh", "-c", "trap \"\" TERM; while :; do sleep 0.2; done"] }' > manifests/web.json
sleep 2
moc "kill -9 kubelet"; kill -9 $K; wait $K 2>/dev/null
sleep 1.5
moc "bật lại kubelet"
python3 kubelet.py & K=$!
sleep 2
moc "xóa manifests/web.json"; rm manifests/web.json
sleep 4.5
moc "file trạng thái còn lại: $(ls run | wc -l)"
kill $K; wait $K 2>/dev/null
pkill -f 'kubelet.py --shim'; cd ~; rm -rf ~/ct-4-7
