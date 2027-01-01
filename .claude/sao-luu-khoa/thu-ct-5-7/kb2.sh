. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-7/chung.sh
for n in node-0 node-1; do np $n 'sed -i "s/\"ipMasq\": true/\"ipMasq\": false/" /etc/cni/net.d/10-bridge.conf; grep ipMasq /etc/cni/net.d/10-bridge.conf'; done
sleep 3
goi a node-0; web c node-1
kubectl wait --for=condition=Ready pod/a pod/c --timeout=120s >/dev/null
p kubectl get pods -o wide
A=$(ip_pod a); C=$(ip_pod c); echo "A=$A C=$C"
nghe(){ nut $1 "rm -f /tmp/td; setsid timeout 14 tcpdump -Z root -lnt -i $2 '$3' >/tmp/td 2>/tmp/td.err </dev/null &"; }
ping1(){ echo "\$ kubectl exec a -- ping -c1 -W6 $1"; kubectl exec a -- ping -c1 -W6 $1 2>&1 | grep -vE '^$|^---|^PING|round-trip|command terminated'; }
xem(){ sleep 6; np $1 'cat /tmp/td'; }
echo "== chỉ node-0 có route, ipMasq false"
np node-0 'ip route add 10.200.1.0/24 via 192.168.50.21'
nghe node-1 eth0 icmp
timeout 20 tcpdump -Z root -lnt -i br0 "icmp or (arp and net 10.200.0.0/16)" >td.server 2>/dev/null &
sleep 4
ping1 $C
echo "node-1# tcpdump -lnt -i eth0 icmp"; xem node-1
sleep 8; echo "server# tcpdump -lnt -i br0"; cat td.server
np node-1 "ip route get $A from $C iif cni0"
echo "== từ chính node-0 thì được"
np node-0 "curl -s -o /dev/null -w 'HTTP %{http_code}' -m 10 http://$C/"
echo "\$ kubectl logs c | tail -n 1"; kubectl logs c | tail -n 1
np node-0 "ip route get $C"
echo "== thêm chiều về"
np node-1 'ip route add 10.200.0.0/24 via 192.168.50.20'
ping1 $C
wg a $C "pod c"
echo "\$ kubectl logs c | tail -n 1"; kubectl logs c | tail -n 1
np node-0 'ip neigh show 192.168.50.21; ip neigh show 192.168.50.1'
echo "== ip_forward tắt trên node-1"
np node-1 'sysctl -w net.ipv4.ip_forward=0'
nghe node-1 any "icmp"
sleep 4
ping1 $C
echo "node-1# tcpdump -lnt -i any icmp"; xem node-1
np node-1 'sysctl -w net.ipv4.ip_forward=1'
ping1 $C
echo "== ra ngoài dải pod khi ipMasq false"
ping1 192.168.50.1
np node-0 'nft "add table ip lab; add chain ip lab post { type nat hook postrouting priority srcnat; }; add rule ip lab post ip saddr 10.200.0.0/24 ip daddr != 10.200.0.0/16 masquerade"; nft list table ip lab'
ping1 192.168.50.1
wg a $C "pod c, sau khi thêm luật"
echo "\$ kubectl logs c | tail -n 1"; kubectl logs c | tail -n 1
echo "== MTU, rp_filter"
for n in node-0 node-1; do np $n 'for i in eth0 cni0; do echo "$i mtu $(cat /sys/class/net/$i/mtu)"; done; sysctl net.ipv4.conf.all.rp_filter net.ipv4.conf.eth0.rp_filter net.ipv4.ip_forward'; done
