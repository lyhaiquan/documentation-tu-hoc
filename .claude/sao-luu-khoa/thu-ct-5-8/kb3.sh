. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base
thu "cụm lành"
echo "== phá: tắt kube-proxy node-1"
n1 /lab/bat.sh tat kube-proxy
GIU=1 thu "tắt kube-proxy node-1"
p n1 "nft list table ip kube-proxy | grep -c dport; nft list table ip kube-proxy | grep -c 'default/web'"
kubectl delete deploy/d$R svc/m$R >/dev/null 2>&1
echo "== đổi pod của web khi kube-proxy node-1 vẫn tắt"
kubectl rollout restart deploy/web >/dev/null; kubectl rollout status deploy/web --timeout=80s >/dev/null; sleep 8
p kubectl get endpointslices -l kubernetes.io/service-name=web
thu "tắt kube-proxy node-1, pod web đã thay"
n1 /lab/bat.sh kube-proxy; sleep 12
thu "bật lại kube-proxy"
echo "== phá: xóa route tới pod của node-1 trên node-0"
p n0 ip route del 10.200.1.0/24
p n0 ip route get 10.200.1.2
thu "node-0 mất route (server còn route)"
echo "== phá thêm: server cũng mất route đó"
p ip route del 10.200.1.0/24
p n0 ip route get 10.200.1.2
thu "mất route cả node-0 lẫn server"
ip route replace 10.200.1.0/24 via $IP1; n0 ip route replace 10.200.1.0/24 via $IP1; sleep 2
thu "đặt lại route"
echo "== phá: chặn 10250 trên node-0"
n0 iptables -I INPUT -p tcp --dport 10250 -j DROP
thu "chặn 10250 node-0"
n0 iptables -D INPUT -p tcp --dport 10250 -j DROP
thu "gỡ chặn"
