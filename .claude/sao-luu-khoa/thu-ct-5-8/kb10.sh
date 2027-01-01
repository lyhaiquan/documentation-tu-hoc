. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
# đĩa máy ảo của bộ thử thiếu /etc/protocols (máy thật có sẵn): thêm trước khi đụng tới kube-proxy
for n in n0 n1; do $n 'printf "tcp 6 TCP\nudp 17 UDP\nsctp 132 SCTP\n" > /etc/protocols'; done
for n in n0 n1; do $n '/lab/bat.sh tat kube-proxy; /lab/bat.sh kube-proxy'; done; sleep 10
base; sleep 10
thu "cụm lành"
echo "== phá: tắt kube-proxy node-1"
n1 /lab/bat.sh tat kube-proxy
GIU=1 thu "tắt kube-proxy node-1"
kubectl delete deploy/d$R svc/m$R >/dev/null 2>&1
echo "== đổi pod của web khi kube-proxy node-1 vẫn tắt"
kubectl rollout restart deploy/web >/dev/null; kubectl rollout status deploy/web --timeout=80s >/dev/null; sleep 8
thu "tắt kube-proxy node-1, pod web đã thay"
n1 /lab/bat.sh kube-proxy; sleep 20
thu "bật lại kube-proxy"
p n1 "nft list map ip kube-proxy service-nodeports | grep -c default/web"
