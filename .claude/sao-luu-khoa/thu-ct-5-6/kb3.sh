T=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-6
so=/var/lib/cni/networks/bridge
nut node-0 "sed -i 's#10.200.0.0/24#10.200.0.0/29#' /etc/cni/net.d/10-bridge.conf; cp /opt/cni/bin/bridge /lab/bridge-that"
gui node-0 $T/boc-ro.sh /opt/cni/bin/bridge; nut node-0 'chmod +x /opt/cni/bin/bridge; echo "$ grep subnet 10-bridge.conf"; grep subnet /etc/cni/net.d/10-bridge.conf'
pod(){ kubectl apply -f - >/dev/null <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 1
  containers: [ { name: c, image: "nginx:1.29-alpine" } ]
Y
}
sleep 5
echo "== hai pod đang chạy"; for p in web worker; do pod $p; kubectl wait --for=condition=Ready pod/$p --timeout=60s; done
echo "== ba pod đến rồi đi, DEL bị nuốt"
for p in tam1 tam2 tam3; do pod $p; kubectl wait --for=condition=Ready pod/$p --timeout=60s; done
kubectl delete pod tam1 tam2 tam3 --timeout=90s; sleep 25; nut node-0 ': > /var/log/cni-goi'
echo "== pod mới"; pod api; sleep 20
for c in 'kubectl get pods -o wide' 'kubectl get events --field-selector involvedObject.name=api --sort-by=.lastTimestamp'; do echo "\$ $c"; $c; done
echo '$ kubectl describe pod api'; kubectl describe pod api | sed -n '/^Events/,$p'
nut node-0 "echo '$ ls $so'; ls $so; echo '$ crictl pods'; crictl pods; echo '$ ip -br link'; ip -br link; echo '$ cat /var/log/cni-goi'; head -8 /var/log/cni-goi"
echo "== khởi động lại containerd: file mồ côi còn không"
nut node-0 "/lab/bat.sh tat containerd; /lab/bat.sh containerd; sleep 8; echo '$ ls $so'; ls $so"
echo "== đối chiếu sổ với crictl"
cat > /tmp/doi.sh <<'S'
cd /var/lib/cni/networks/bridge
song=$(crictl pods -q --no-trunc)
for f in 10.*; do id=$(head -n1 $f | tr -d '\r'); if echo "$song" | grep -qx "$id"; then echo "$f ${id:0:13} còn sandbox"; else echo "$f ${id:0:13} MỒ CÔI"; fi; done
S
gui node-0 /tmp/doi.sh /lab/doi.sh
echo '$ bash /lab/doi.sh'; nut node-0 'bash /lab/doi.sh'
echo "== xóa đúng file mồ côi"; nut node-0 'cd /var/lib/cni/networks/bridge; bash /lab/doi.sh | grep "MỒ CÔI" | while read f _; do rm $f; echo "rm $f"; done'
kubectl wait --for=condition=Ready pod/api --timeout=100s; echo '$ kubectl get pods -o wide'; kubectl get pods -o wide
nut node-0 "echo '$ ls $so'; ls $so; echo '$ cat $so/last_reserved_ip.0'; cat $so/last_reserved_ip.0; echo"
