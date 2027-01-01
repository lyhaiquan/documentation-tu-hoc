. $(dirname $0)/lib6.sh
echo "== 1 pod không nghe TERM"; cat <<Y | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: diec }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 12
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'sleep 3600; echo xong' ] } ]
---
apiVersion: v1
kind: Pod
metadata: { name: nghe }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 12
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'trap "echo nhan TERM; exit 0" TERM; while :; do sleep .2; done' ] } ]
---
apiVersion: v1
kind: Pod
metadata: { name: pre }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 6
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'trap "echo nhan TERM; exit 0" TERM; while :; do sleep .2; done' ], lifecycle: { preStop: { sleep: { seconds: 60 } } } } ]
Y
Yx=$?; kubectl wait --for=condition=Ready pod/diec pod/nghe --timeout=60s
kubectl get pod pre --no-headers
for x in diec nghe; do a=$(date +%s%N); kubectl delete pod $x --timeout=60s; echo "[$x mất sau $(giay $a) s]"; done
echo "== 2 đua: đồng hồ của một lần xóa"; cat <<Y | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: w, labels: { app: w } }
spec:
  nodeName: node-1
  terminationGracePeriodSeconds: 20
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'mkdir /w; echo ok > /w/index.html; httpd -f -p 80 -h /w & trap "echo TERM \$(date +%s); sleep 8; exit 0" TERM; while :; do sleep .1; done' ], readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 } } ]
Y
kubectl expose pod w --port=80 --type=NodePort >/dev/null; kubectl wait --for=condition=Ready pod/w --timeout=60s; sleep 6
nut node-0 'cat > /tmp/nhin.sh; ' </dev/null >/dev/null 2>&1
kubectl get endpointslice -l kubernetes.io/service-name=w -o json -w --output-watch-events 2>/dev/null | grep -oE '"(ready|serving|terminating)": (true|false)' | while read l; do echo "$(( ($(date +%s%N)-T0)/1000000 )) $l"; done > eps & we=$!
kubectl logs -f w > lw & 
D=$(( ($(date +%s%N)-T0)/1000000 )); kubectl delete pod w --wait=false
for i in $(seq 24); do t=$(( ($(date +%s%N)-T0)/1000000-D )); echo "t=${t}ms pod=$(kubectl get pod w -o jsonpath='{.metadata.deletionTimestamp} {.status.containerStatuses[0].ready}' 2>/dev/null) eps=$(kubectl get endpointslice -l kubernetes.io/service-name=w -o jsonpath='{.items[0].endpoints[*].conditions}')"; sleep .4; done | awk '{k=$0;sub(/^t=[0-9]+ms /,"",k); if(k!=c){print;c=k}}'
echo "xóa lúc $D ms"; cat eps; cat lw
echo "== 3 bộ luật trên node khi pod đang tắt"; cat <<Y | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: Deployment
metadata: { name: x }
spec:
  replicas: 2
  selector: { matchLabels: { app: x } }
  template:
    metadata: { labels: { app: x } }
    spec:
      terminationGracePeriodSeconds: 25
      containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'mkdir /w; echo \$HOSTNAME > /w/index.html; httpd -f -p 80 -h /w & trap "sleep 20; exit 0" TERM; while :; do sleep .1; done' ], readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 } } ]
Y
kubectl expose deploy x --port=80 --type=NodePort >/dev/null; kubectl rollout status deploy/x --timeout=60s | tail -1; sleep 8
q=$(kubectl get svc x -o jsonpath='{.spec.ports[0].nodePort}'); P=$(kubectl get pod -l app=x -o jsonpath='{.items[0].metadata.name}'); IPX=$(kubectl get pod $P -o jsonpath='{.status.podIP}')
nut node-0 "for i in \$(seq 60); do echo \$(date +%s%N | cut -c1-13) \$(nft list table ip kube-proxy | grep -c '$IPX:80\\|$IPX . 80'); sleep .1; done" > luat & sleep 1.5
a=$(date +%s%N); echo "xóa lúc ${a:0:13}"; kubectl delete pod $P --wait=false; wait %3 2>/dev/null; sleep 6; awk '$2!=c{print;c=$2}' luat | head
p kubectl get pods -l app=x; for i in 1 2 3 4 5 6; do curl -s -m 3 http://192.168.50.20:$q/; done | sort | uniq -c
echo "== 4 preStop dài hơn ân hạn"; a=$(date +%s%N); kubectl delete pod pre --timeout=60s; echo "[pre mất sau $(giay $a) s]"; kubectl get events --field-selector involvedObject.name=pre -o custom-columns=REASON:.reason,MESSAGE:.message --no-headers | tail -3; kubectl get events --field-selector involvedObject.name=diec -o custom-columns=REASON:.reason,MESSAGE:.message --no-headers | tail -2
