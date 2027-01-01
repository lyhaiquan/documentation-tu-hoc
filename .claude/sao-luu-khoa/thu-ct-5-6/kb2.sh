T=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-6
gui node-0 $T/boc.sh /lab/boc; nut node-0 < $T/cai.sh >/dev/null
pod(){ kubectl apply -f - >/dev/null <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 1
  containers: [ { name: web, image: "nginx:1.29-alpine" $2 } ]
Y
}
echo "== tạo một pod"; pod web; kubectl wait --for=condition=Ready pod/web --timeout=100s; kubectl get pod web -o wide
echo '$ cat /var/log/cni/dong   # sau khi tạo'; nut node-0 'cat /var/log/cni/dong'
echo "== biến môi trường và stdin của ADD"; nut node-0 'cd /var/log/cni; for k in bridge-ADD loopback-ADD host-local-ADD; do f=$(ls *-$k.env|head -1); f=${f%.env}; echo "--- $k env"; cat $f.env; echo "--- $k stdin"; cat $f.in; echo; echo "--- $k stdout"; cat $f.out; echo; done'
echo "== kernel trên node-0"
for c in 'ip -br link' 'ip -br addr show cni0' 'ls /var/lib/cni/networks/bridge' 'iptables -V' "iptables-save -t nat | grep -v KUBE" 'nft list tables' 'ls /var/lib/cni/results'; do echo "\$ $c"; nut node-0 "$c"; done
nut node-0 'echo "$ crictl pods"; crictl pods; echo "$ tên netns"; crictl inspectp $(crictl pods -q) | grep -E "netns|\"path\": \"/var/run/netns" | head -3'
nut node-0 'for f in /var/lib/cni/networks/bridge/10.*; do echo "== $f"; cat $f; echo; done'
echo "== xóa pod"; nut node-0 ': > /var/log/cni/dong'; kubectl delete pod web --timeout=60s; sleep 3
echo '$ cat /var/log/cni/dong   # sau khi xóa'; nut node-0 'cat /var/log/cni/dong; echo "--- DEL env"; cd /var/log/cni; f=$(ls *-bridge-DEL.env|head -1); cat $f; ls /var/lib/cni/networks/bridge'
echo "== chuỗi bridge + portmap, cniVersion 1.1.0"
nut node-0 'cat > /etc/cni/net.d/05-chuoi.conflist <<J
{ "cniVersion": "1.1.0", "name": "bridge",
  "plugins": [
    { "type": "bridge", "bridge": "cni0", "isGateway": true, "ipMasq": true,
      "ipam": { "type": "host-local", "subnet": "10.200.0.0/24", "routes": [ { "dst": "0.0.0.0/0" } ] } },
    { "type": "portmap", "capabilities": { "portMappings": true } }
  ] }
J
: > /var/log/cni/dong; rm /var/log/cni/*-*'
echo '# chờ 20 giây, chưa tạo pod nào'; sleep 20
echo '$ cat /var/log/cni/dong'; nut node-0 'cat /var/log/cni/dong'
pod cong ', ports: [ { containerPort: 80, hostPort: 8080 } ]'; kubectl wait --for=condition=Ready pod/cong --timeout=100s
echo '$ curl http://192.168.50.20:8080/  (từ server)'; curl -s -o /dev/null -w '%{http_code}\n' --max-time 10 http://192.168.50.20:8080/
nut node-0 'cd /var/log/cni; grep -v STATUS dong; f=$(ls *-portmap-ADD.in|head -1); echo "--- portmap ADD stdin"; cat $f; echo; grep -c STATUS dong; echo "$ grep HOSTPORT"; iptables-save -t nat | grep -E "HOSTPORT|cong" | head -12; nft list ruleset | grep -i hostport | head'
echo "== khởi động lại containerd: có GC không"
nut node-0 ': > /var/log/cni/dong; /lab/bat.sh tat containerd; /lab/bat.sh containerd; sleep 25; echo "$ sau khi khởi động lại containerd, 25 giây"; awk "{print \$4, \$5}" /var/log/cni/dong | sort | uniq -c'
