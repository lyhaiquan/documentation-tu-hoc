# grace mặc định (50 s). node-2: chỉ ngừng báo status. node-3: ngừng báo status nhưng vẫn gia hạn Lease.
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
echo "== kích thước object Node và Lease (byte JSON, kubelet giả)"
export T0=$(date +%s.%N)
python3 $D/lease.py node-3 > lease.log 2>&1 & L=$!
sleep 4
echo "node: $(kubectl get node node-1 -o json | wc -c)   lease: $(kubectl get lease node-3 -n kube-node-lease -o json | wc -c)"
kubectl get lease node-3 -n kube-node-lease -o yaml | sed -E 's/(uid|resourceVersion):.*/\1: …/'
export T0=$(date +%s.%N)
pkill -f 'lease.py node-3'; python3 $D/lease.py node-3 > lease.log 2>&1 &
tat node-2 node-3; moc "kubelet node-2 và node-3 ngừng gửi status"
python3 -u $D/xem.py $T0 130 & X=$!
sleep 70
kubectl get nodes
touch /tmp/k8s/dung-node-3; moc "node-3 ngừng gia hạn Lease; lần gia hạn cuối:"; tail -1 lease.log
wait $X
echo "== Lease node-3 đã gia hạn"; head -8 lease.log
echo "== sau cùng"
kubectl get nodes
kubectl get node node-3 -o jsonpath='{range .status.conditions[*]}{.type}{"\t"}{.status}{"\t"}{.reason}{"\t"}{.message}{"\t"}hb={.lastHeartbeatTime}{"\t"}tr={.lastTransitionTime}{"\n"}{end}'
kubectl get node node-3 -o jsonpath='{range .spec.taints[*]}{.key}{"  "}{.effect}{"  timeAdded="}{.timeAdded}{"\n"}{end}'
