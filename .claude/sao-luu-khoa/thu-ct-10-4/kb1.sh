. $(dirname $0)/lib6.sh
mk(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec: { replicas: 1, selector: { matchLabels: { app: $1 } }, template: { metadata: { labels: { app: $1 } }, spec: { terminationGracePeriodSeconds: 1, nodeName: ${NO:-node-1}, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "echo $1 > /tmp/index.html; httpd -f -p $2 -h /tmp" ] $5 } ] } } }
---
apiVersion: v1
kind: Service
metadata: { name: $1 }
spec: { selector: { app: $3 }, ports: [ { port: 80, targetPort: $4 } ] }
---
Y
}
{ mk tot 8080 tot 8080; mk nhan 8080 nham 8080; mk cong 8080 cong 80; mk noi 127.0.0.1:8080 noi 8080; mk doc 8080 doc 8080 ', readinessProbe: { httpGet: { path: /khong-co, port: 8080 }, periodSeconds: 2 }'; } | kubectl apply -f - >/dev/null
cat <<'Y' | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: khach }, spec: { terminationGracePeriodSeconds: 1, nodeName: node-0, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ] } ] } }
Y
kubectl wait --for=condition=Ready pod/khach --timeout=60s >/dev/null; sleep 14; p kubectl get pods -o wide; p kubectl get endpointslice
ip(){ kubectl get svc $1 -o jsonpath='{.spec.clusterIP}'; }; pip(){ kubectl get pod -l app=$1 -o jsonpath='{.items[0].status.podIP}'; }
goi1(){ a=$(date +%s%N); r=$(kubectl exec khach -- wget -qO- -T 4 http://$1/ 2>&1 | head -1); echo "$2 -> $r ($(giay $a) giây)"; }
echo "== gọi qua Service"; for s in tot nhan cong noi doc; do goi1 $(ip $s) "Service $s"; done
echo "== gọi thẳng pod"; for s in tot nhan cong noi doc; do goi1 $(pip $s):8080 "pod $s"; done
echo "== cổng nghe trong pod noi, nhìn từ node-1"; CHO=60 nut node-1 'for n in noi tot; do P=$(pgrep -f "httpd -f -p.*8080" | while read p; do grep -q "^$n" /proc/$p/root/tmp/index.html 2>/dev/null && echo $p && break; done); echo "$n:"; nsenter -t $P -n ss -ltn | cat; done'
echo "== luật nft trên node-0"; n0 "nft list ruleset | grep -B1 -A6 'default/tot' | head -40; echo --; nft list ruleset | grep 'default/nhan\|default/doc' | head; nft list ruleset | grep -A12 'no-endpoint' | head -30"
echo "== bắt gói: cong"; CHO=30 nut node-1 'timeout 7 tcpdump -nni any "tcp port 80 or tcp port 8080" -c 14 2>/dev/null | cut -c1-170' > g.txt & sleep 2; goi1 $(ip cong) cong; goi1 $(ip tot) tot; wait %1; cat g.txt; n0 'conntrack -L -p tcp 2>/dev/null | grep "10.32" | tail -4'
echo "== chặn giữa đường (giả lập NetworkPolicy)"; nut node-1 "nft add table ip chan; nft 'add chain ip chan f { type filter hook forward priority -10; }'; nft add rule ip chan f ip daddr $(pip tot) tcp dport 8080 counter drop"; goi1 $(ip tot) "tot bị chặn"; n0 'conntrack -L -p tcp 2>/dev/null | grep SYN | tail -2'; nut node-1 'nft list table ip chan | grep counter; nft delete table ip chan'
