. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base
CIP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}')
xem(){ echo "-- $1"; echo "node-1 NodePort cũ: $(dem $IP1:$NP)"; echo "node-0 NodePort cũ: $(dem $IP0:$NP)"; }
xem "cụm lành"
n1 /lab/bat.sh tat kube-proxy
xem "tắt kube-proxy node-1, pod chưa đổi"
kubectl rollout restart deploy/web >/dev/null; kubectl rollout status deploy/web --timeout=80s >/dev/null; sleep 8
xem "pod web đã thay, kube-proxy node-1 vẫn tắt"
n1 /lab/bat.sh kube-proxy; sleep 15
xem "bật lại kube-proxy, sau 15 s"
p kubectl get endpointslices -l kubernetes.io/service-name=web
p n1 "nft list table ip kube-proxy | grep -E 'default/web|10\.200\.' | head -n 20"
p n1 "grep -E '^E|sync|Sync|fail' /var/log/kube-proxy.log | tail -n 12 | cut -c1-300"
p n1 "conntrack -L -p tcp 2>/dev/null | grep -c $NP"
sleep 30
xem "thêm 30 s"
echo "-- đổi pod lần nữa khi kube-proxy đang chạy"
kubectl rollout restart deploy/web >/dev/null; kubectl rollout status deploy/web --timeout=80s >/dev/null; sleep 10
xem "sau rollout restart lần hai"
p n1 /lab/bat.sh tat kube-proxy
n1 /lab/bat.sh kube-proxy; sleep 15
xem "khởi động lại kube-proxy lần hai"
