# đồng hồ node-3 lùi 1 giờ, sau đó node-3 chết hẳn (ngừng cả Lease). grace 20 s
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
export T0=$(date +%s.%N)
tat node-3; python3 $D/lease.py node-3 > lease.log 2>&1 &
sleep 22
touch /tmp/k8s/lui-node-3; moc "đồng hồ node-3 lùi 1 giờ"
sleep 23
touch /tmp/k8s/dung-node-3; moc "node-3 chết hẳn: ngừng gia hạn Lease"
tail -1 lease.log
sleep 90
moc "90 giây sau khi chết"
kubectl get nodes
echo "số dòng lỗi Update health: $(grep -c 'Update health of Node' kcm.log)"
grep 'Update health of Node' kcm.log | tail -1 | grep -o 'err="[^"]*"'
