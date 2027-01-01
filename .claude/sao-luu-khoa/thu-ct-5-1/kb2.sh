# Ai gọi ai; địa chỉ; mất API server; route VPN chồng dải pod
p(){ echo "\$ $*"; "$@" 2>&1; }
for i in 0 1; do cat <<Y | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: web-$i, labels: { app: web } }
spec:
  nodeSelector: { kubernetes.io/hostname: node-$i }
  containers: [ { name: web, image: "nginx:1.29-alpine" } ]
Y
done
cat <<Y | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: thu }
spec:
  nodeSelector: { kubernetes.io/hostname: node-0 }
  containers: [ { name: thu, image: "busybox:1.37", command: ["sleep","3600"] } ]
Y
kubectl expose pod web-0 --name=web --port=80 --type=NodePort --selector=app=web >/dev/null
kubectl wait --for=condition=Ready pod/web-0 pod/web-1 pod/thu --timeout=90s >/dev/null
CIP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}'); NP=$(kubectl get svc web -o jsonpath='{.spec.ports[0].nodePort}'); P1=$(kubectl get pod web-1 -o jsonpath='{.status.podIP}')
echo "== object"
p kubectl get nodes -o wide
p kubectl get pods,svc -o wide
p kubectl get nodes -o 'custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR'
echo "== tien trinh"
echo '$ ps   # server'; ps -eo comm= | grep -E '^(etcd|kube|containerd)' | sort | uniq -c
for n in node-0 node-1; do echo "\$ ps   # $n"; nut $n "ps -eo comm= | grep -E '^(etcd|kube|containerd|pause|nginx|sleep)' | sort | uniq -c"; done
echo "== nghe server"
echo '$ ss -tlnp   # server'; ss -tlnpH | awk '{split($6,a,"\""); print $4, a[2]}' | sort -k2
echo "== noi server"
echo '$ ss -tnp   # server: bên gọi -> bên nghe (số kết nối)'
cat > noi.awk <<'A'
# mỗi dòng ss: state rq sq local peer users
{ split($6,a,"\""); ten=a[2]; l=$4; r=$5; lp=l; sub(/.*:/,"",lp); rp=r; sub(/.*:/,"",rp); ip=r; sub(/:[0-9]+$/,"",ip); lip=l; sub(/:[0-9]+$/,"",lip)
  if (lp+0 > 30000 && !(lp==99)) print ten, lip, "->", ip ":" rp }
A
ss -tnpH state established | awk '{print "E", $0}' | awk '{split($0,x," "); $1=""; print}' | awk '{ l=$3; r=$4; u=$5; split(u,a,"\""); lp=l; sub(/.*:/,"",lp); rp=r; sub(/.*:/,"",rp); gsub(/\[::ffff:|\]/,"",l); gsub(/\[::ffff:|\]/,"",r); ri=r; sub(/:[0-9]+$/,"",ri); li=l; sub(/:[0-9]+$/,"",li); if (rp+0<30000 && rp!=99) print a[2], li, "->", ri ":" rp }' | sort | uniq -c
for n in node-0 node-1; do echo "\$ ss -tlnp   # $n"; nut $n "ss -tlnpH" | awk '{split($6,a,"\""); print $4, a[2]}' | sort -k2
echo "\$ ss -tnp   # $n: kết nối đang mở"; nut $n "ss -tnpH state established" | grep -v ':99 ' ; done
echo "== dia chi"
for n in node-0 node-1; do echo "\$ ip -br -4 addr   # $n"; nut $n 'ip -br -4 addr'; echo "\$ ip route   # $n"; nut $n 'ip route'; done
echo '$ ip -br -4 addr   # server'; ip -br -4 addr
echo "\$ ip addr | grep -c 10.32.0.   # node-0"; nut node-0 'ip addr | grep -c 10.32.0.'
echo "\$ curl $CIP   # từ node-0"; nut node-0 "curl -s -m 5 -o /dev/null -w 'HTTP %{http_code}\n' http://$CIP; echo mã thoát \$?"
echo "\$ ping -c 2 $CIP   # từ node-0"; nut node-0 "ping -c 2 -W 3 $CIP 2>&1; echo mã thoát \$?"
echo "\$ nft list ruleset | grep $CIP"; nut node-0 "nft list ruleset | grep $CIP"
echo "== mat API server"
p tat api
p sh -c 'kubectl get pods --request-timeout=10s'
for i in 20 21; do echo "\$ curl http://192.168.50.$i:$NP"; curl -s -m 10 -o /dev/null -w 'HTTP %{http_code}\n' http://192.168.50.$i:$NP; done
echo "\$ wget $P1   # từ pod thu (node-0) sang web-1, gọi thẳng crictl"
nut node-0 "crictl exec \$(crictl ps -q --name thu) wget -q -T 5 -O /dev/null http://$P1 && echo được || echo hỏng"
echo "\$ crictl ps   # node-0"; nut node-0 'crictl ps -o table 2>/dev/null | cut -c1-200'
p bat api
echo "== chong dai"
echo "\$ ip route get $P1   # node-0"; nut node-0 "ip route get $P1"
p nut node-0 'ip link add vpn0 type dummy && ip link set vpn0 up && ip route add 10.200.1.0/25 dev vpn0'
echo "\$ ip route get $P1   # node-0"; nut node-0 "ip route get $P1"
echo "\$ ip route | grep 10.200.1   # node-0"; nut node-0 'ip route | grep 10.200.1'
echo "\$ kubectl exec thu -- wget -T 5 http://$P1"; timeout 40 kubectl exec thu -- wget -q -T 5 -O /dev/null http://$P1 2>&1; echo "mã thoát $?"
p kubectl get nodes
nut node-0 'ip link del vpn0'
echo "\$ kubectl exec thu -- wget -T 5 http://$P1   # sau khi gỡ vpn0"; timeout 40 kubectl exec thu -- wget -q -T 5 -O /dev/null http://$P1 2>&1; echo "mã thoát $?"
