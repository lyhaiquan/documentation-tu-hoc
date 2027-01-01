D=$(dirname "$(readlink -f "$0")")
mkdir -p ~/ct-4-7/manifests && cd ~/ct-4-7      # đặt kubelet.py vào đây
cp $D/kubelet.py .
echo '{ "name": "web", "command": ["sh", "-c", "[ -f cau-hinh ] && exec sleep 60; exit 1"] }' > manifests/web.json
CAP=8 timeout 26 python3 kubelet.py &
sleep 17; touch cau-hinh; wait

# dọn
pkill -f 'kubelet.py --shim'; pkill -x -f 'sleep 60'
cd ~ && rm -r ~/ct-4-7
echo "== còn lại: $(ls -d ~/ct-4-7 2>/dev/null | wc -l) thư mục"
