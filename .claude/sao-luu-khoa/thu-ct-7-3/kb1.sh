. $(dirname $0)/lib6.sh
app(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: kho }
spec:
  replicas: $1
  selector: { matchLabels: { app: kho } }
  template:
    metadata: { labels: { app: kho } }
    spec:
      terminationGracePeriodSeconds: 8
      containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'trap "exit 0" TERM; mkdir /w; hostname > /w/index.html; sleep 3; httpd -p 8080 -h /w; trap "sleep 5; exit 0" TERM; while :; do sleep 1; done' ], readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 } } ]
Y
}
app 3 | kubectl apply -f - >/dev/null; kubectl expose deploy kho --port=80 --target-port=8080 >/dev/null; kubectl rollout status deploy/kho --timeout=90s >/dev/null; sleep 3
echo "== 1 danh sách"; p kubectl get endpointslice -l kubernetes.io/service-name=kho; IP=$(kubectl get svc kho -o jsonpath='{.spec.clusterIP}'); p kubectl get svc kho
echo "== 2 nftables"; n0 "nft list table ip kube-proxy | grep -E '$IP|service-ips|endpoint-.*kho|service-.*kho|numgen|dnat|vmap|KUBE-MARK|jump mark' | head -40"
echo "== 3 từ Ready tới luật trên từng node"
nhin(){ CHO=8 nut $1 "nft list table ip kube-proxy | grep -c 'dnat to $2:'" 2>/dev/null | tr -dc 0-9; }
for v in 1 2 3; do kubectl scale deploy/kho --replicas=$((3+v)) >/dev/null
 for i in $(seq 60); do P=$(kubectl get pod -l app=kho --sort-by=.metadata.creationTimestamp -o jsonpath='{.items[-1:].metadata.name} {.items[-1:].status.podIP}'); set -- $P; [ -n "$2" ] && break; sleep .3; done; X=$2
 for n in node-0 node-1; do ( for i in $(seq 120); do [ "$(nhin $n $X)" -gt 0 ] 2>/dev/null && { echo "$(date +%s%N)" > t$n; break; }; done ) & done
 for i in $(seq 200); do [ "$(kubectl get endpointslice -l kubernetes.io/service-name=kho -o jsonpath="{.items[*].endpoints[?(@.addresses[0]==\"$X\")].conditions.ready}")" = true ] && break; done; a=$(date +%s%N); wait
 echo "lần $v: pod mới $X; so với lúc danh sách ghi ready=true: node-0 $(( ($(cat tnode-0)-a)/1000000 )) ms, node-1 $(( ($(cat tnode-1)-a)/1000000 )) ms"; done
echo "== 4 kube-proxy node-1 đứng"; nut node-1 'kill -STOP $(pidof kube-proxy)'; P=$(kubectl get pod -l app=kho -o jsonpath='{.items[0].metadata.name} {.items[0].status.podIP}'); set -- $P; kubectl delete pod $1 --wait=false >/dev/null
sleep 1.5; p kubectl get endpointslice -l kubernetes.io/service-name=kho -o jsonpath='{range .items[*].endpoints[*]}{.addresses[0]}{" ready="}{.conditions.ready}{" serving="}{.conditions.serving}{" terminating="}{.conditions.terminating}{"\n"}{end}'
sleep 1; echo "luật trỏ tới $2: node-0 $(nhin node-0 $2), node-1 $(nhin node-1 $2)"; sleep 12; echo "15 giây sau: node-0 $(nhin node-0 $2), node-1 $(nhin node-1 $2)"
nut node-1 "for i in \$(seq 40); do curl -s -o /dev/null -m 2 -w '%{http_code}\n' http://$IP/; done | sort | uniq -c"; nut node-1 'kill -CONT $(pidof kube-proxy)'; sleep 4; echo "chạy lại: node-1 $(nhin node-1 $2)"
echo "== 5 không pod nào ready"; kubectl scale deploy/kho --replicas=0 >/dev/null; sleep 12; nut node-0 "curl -sS -m 3 http://$IP/ 2>&1"; echo; n0 "nft list table ip kube-proxy | grep -A4 no-endpoint | head -14"
