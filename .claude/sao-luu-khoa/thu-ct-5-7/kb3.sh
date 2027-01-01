. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-7/chung.sh
T=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-7
cp $T/dong-bo-route.sh $T/tren-node.sh /tmp/hw/; sed -i 's/\r$//' /tmp/hw/*.sh
bat_node(){ nut $1 'sed -i "s/\"ipMasq\": true/\"ipMasq\": false/" /etc/cni/net.d/10-bridge.conf; modprobe br_netfilter; sysctl -qw net.bridge.bridge-nf-call-iptables=1 net.ipv4.ip_forward=1; /lab/bat.sh containerd; /lab/bat.sh kubelet; /lab/bat.sh kube-proxy'; }
cho(){ for i in $(seq 60); do x=$(kubectl get node $1 -o jsonpath='{.spec.podCIDR}' 2>/dev/null); [ -n "$x" ] && break; sleep 1; done; }
echo "== bật node-1 trước, node-0 sau"; bat_node node-1; cho node-1; bat_node node-0; cho node-0
kubectl wait --for=condition=Ready node/node-0 node/node-1 --timeout=60s >/dev/null
cot='NAME:.metadata.name,IP:.status.addresses[0].address,PODCIDR:.spec.podCIDR'
p kubectl get nodes -o custom-columns=$cot
for n in node-0 node-1; do np $n 'grep -o "10\.200\.[0-9]*\.0/24" /etc/cni/net.d/10-bridge.conf'; done
goi a node-0; web c node-1; kubectl wait --for=condition=Ready pod/a pod/c --timeout=120s >/dev/null
p kubectl get pods -o wide
echo "== vòng lặp khi hai nơi lệch nhau"
p bash /tmp/hw/dong-bo-route.sh node-0 node-1
np node-0 'ip route'
echo "== nếu cứ replace, không kiểm"
np node-1 'curl -s -o /dev/null -w "HTTP %{http_code}\n" -m 6 http://'$(ip_pod c)'/; ip route replace 10.200.1.0/24 via 192.168.50.20; ip route; curl -s -o /dev/null -w "HTTP %{http_code}\n" -m 6 http://'$(ip_pod c)'/'
np node-1 'ip route replace 10.200.1.0/24 dev cni0 proto kernel scope link src 10.200.1.1; ip route'
echo "== sửa: file CNI lấy theo podCIDR"
kubectl delete pod a c --wait=true --timeout=60s >/dev/null
for n in node-0 node-1; do d=$(kubectl get node $n -o jsonpath='{.spec.podCIDR}'); np $n "sed -i 's#10\.200\.[0-9]*\.0/24#$d#' /etc/cni/net.d/10-bridge.conf; ip link del cni0; rm -f /var/lib/cni/networks/bridge/10.*; grep -o '10\.200\.[0-9]*\.0/24' /etc/cni/net.d/10-bridge.conf"; done
sleep 3
goi a node-0; web c node-1; kubectl wait --for=condition=Ready pod/a pod/c --timeout=120s >/dev/null
p kubectl get pods -o wide
p bash /tmp/hw/dong-bo-route.sh node-0 node-1
for n in node-0 node-1; do np $n 'ip route'; done
wg a $(ip_pod c) "pod c"; echo "\$ kubectl logs c | tail -n 1"; kubectl logs c | tail -n 1
echo "== thêm node-2 (chỉ là object Node, không có máy thật)"
printf 'apiVersion: v1\nkind: Node\nmetadata: { name: node-2 }\n' | kubectl apply -f - >/dev/null
kubectl patch node node-2 --subresource=status -p '{"status":{"addresses":[{"type":"InternalIP","address":"192.168.50.22"}]}}' >/dev/null
cho node-2
p kubectl get nodes -o custom-columns=$cot
p bash /tmp/hw/dong-bo-route.sh node-0 node-1
np node-0 'ip route'
echo "== chạy lần nữa: không đổi gì"
p bash /tmp/hw/dong-bo-route.sh node-0 node-1
np node-0 'ip route show proto 200'
p kubectl delete node node-2
p bash /tmp/hw/dong-bo-route.sh node-0 node-1
np node-0 'ip route'
