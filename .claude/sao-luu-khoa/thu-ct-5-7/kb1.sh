. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-7/chung.sh
goi a node-0; web b node-0; web c node-1; goi d node-1
kubectl wait --for=condition=Ready pod/a pod/b pod/c pod/d --timeout=120s >/dev/null
echo "== pod"; p kubectl get pods -o wide
echo "== podCIDR và file CNI"; p kubectl get nodes -o custom-columns=NAME:.metadata.name,IP:.status.addresses[0].address,PODCIDR:.spec.podCIDR
np node-0 'grep -E "subnet|ipMasq" /etc/cni/net.d/10-bridge.conf'; np node-1 'grep -E "subnet|ipMasq" /etc/cni/net.d/10-bridge.conf'
echo "== bảng route"; np node-0 'ip route'; np node-1 'ip route'; p ip route
B=$(ip_pod b); C=$(ip_pod c)
echo "B=$B C=$C"
np node-0 "ip route get $C"
echo "== chưa có route"; wg a $B "pod b, cùng node"; wg a $C "pod c, node-1"
echo "== tcpdump"
nut node-0 'setsid timeout 30 tcpdump -lnt -i eth0 "net 10.200.0.0/16 or icmp" >/tmp/td 2>/dev/null </dev/null &'
timeout 30 tcpdump -Z root -lnt -i br0 "net 10.200.0.0/16 or icmp or (arp and net 10.200.0.0/16)" >td.server 2>/dev/null &
sleep 6
p kubectl exec a -- ping -c 2 -W 8 $C
wg a $C "pod c, node-1"
sleep 3; np node-0 'cat /tmp/td'; echo "server# tcpdump -lnt -i br0"; cat td.server
echo "== server nuốt im lặng"
p ip route add blackhole 10.200.0.0/16
wg a $C "pod c, node-1"
p ip route del blackhole 10.200.0.0/16
echo "== chỗ tìm lỗi: log và sự kiện"
p kubectl get pods -o wide
p kubectl get events --field-selector type=Warning
np node-0 'grep -c -iE "10\.200\.1\.|unreachable|no route" /var/log/kubelet.log /var/log/containerd.log /var/log/kube-proxy.log'
echo "== một chiều: chỉ node-0 có route"
np node-0 'ip route add 10.200.1.0/24 via 192.168.50.21'
np node-0 'ip route'
wg a $C "pod c, node-1"
echo "\$ kubectl logs c | tail -n 1"; kubectl logs c | tail -n 1
A=$(ip_pod a)
wg d $B "pod b, node-0 (chiều ngược)"
np node-0 'iptables -t nat -S POSTROUTING | grep -v KUBE'
np node-0 'iptables-save -t nat | grep -E "^-A CNI-[0-9a-f]+ " | head -4'
echo "== đủ hai chiều"
np node-1 'ip route add 10.200.0.0/24 via 192.168.50.20'
wg d $B "pod b, node-0"
echo "\$ kubectl logs b | tail -n 1"; kubectl logs b | tail -n 1
wg a $C "pod c, node-1"
echo "\$ kubectl logs c | tail -n 1"; kubectl logs c | tail -n 1
