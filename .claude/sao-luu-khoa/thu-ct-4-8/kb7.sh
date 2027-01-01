# đồng hồ node-3 lùi 1 giờ trong khi vẫn gia hạn Lease. Sau đó node-2 im hẳn (đối chứng). grace 20 s
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
export T0=$(date +%s.%N)
tat node-3; python3 $D/lease.py node-3 > lease.log 2>&1 &
moc "kubelet node-3 ngừng gửi status, vẫn gia hạn Lease"
sleep 32
kubectl get node node-3
touch /tmp/k8s/lui-node-3; moc "đồng hồ node-3 lùi 1 giờ; Lease vẫn được gia hạn 10 giây một lần"
python3 -u $D/xem.py $T0 85 & X=$!
sleep 15; tat node-2; moc "node-2 ngừng báo cáo (đối chứng)"
wait $X
kubectl get nodes
echo "== lease"
cat lease.log
date -u +'giờ control plane: %FT%TZ'
echo "== log controller-manager"
grep -i "Update health of Node" kcm.log | head -2 | sed -E 's/^.*nodelifecycle[^]]*\] /kcm: /' | cut -c1-260
echo "số dòng lỗi: $(grep -c 'Update health of Node' kcm.log)"
