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
kubectl wait --for=condition=Ready pod/khach --timeout=60s >/dev/null; sleep 14
ip(){ kubectl get svc $1 -o jsonpath='{.spec.clusterIP}'; }; pip(){ kubectl get pod -l app=$1 -o jsonpath='{.items[0].status.podIP}'; }
goi1(){ a=$(date +%s%N); r=$(kubectl exec khach -- wget -qO- -T 4 http://$1/ 2>&1 | head -1); echo "$2 -> $r ($(giay $a) giây)"; }
echo "== bắt gói"; bat(){ CHO=30 nut $1 "timeout 9 tcpdump -Z root -lnni any 'tcp and (port 80 or port 8080)' -c 12 2>&1 | cut -c1-150"; }
goi1 $(ip cong) mồi; for s in cong nhan noi; do echo "-- $s"; bat node-0 > g0.txt & x=$!; bat node-1 > g1.txt & y=$!; sleep 3; goi1 $(ip $s) $s; wait $x $y; echo node-0; grep IP g0.txt; echo node-1; grep IP g1.txt; done
echo "== describe service"; p kubectl describe svc nhan | grep -E "Selector|Endpoints|TargetPort"; kubectl describe svc doc | grep -E "Selector|Endpoints|TargetPort"; kubectl get endpointslice -l kubernetes.io/service-name=doc -o jsonpath='{.items[0].endpoints}{"\n"}'; kubectl get pods --show-labels --no-headers | grep nhan
