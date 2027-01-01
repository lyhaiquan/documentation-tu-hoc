p(){ echo "\$ $*"; "$@" 2>&1; }
cat <<Y | kubectl apply -f -
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: db }
spec:
  serviceName: db
  replicas: 3
  selector: { matchLabels: { app: db } }
  template:
    metadata: { labels: { app: db } }
    spec:
      topologySpreadConstraints: [ { maxSkew: 1, topologyKey: kubernetes.io/hostname, whenUnsatisfiable: DoNotSchedule, labelSelector: { matchLabels: { app: db } } } ]
      tolerations: [ { key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 5 }, { key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 5 } ]
      containers: [ { name: c, image: x } ]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 3
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      topologySpreadConstraints: [ { maxSkew: 1, topologyKey: kubernetes.io/hostname, whenUnsatisfiable: ScheduleAnyway, labelSelector: { matchLabels: { app: web } } } ]
      tolerations: [ { key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 5 }, { key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 5 } ]
      containers: [ { name: c, image: x } ]
Y
kubectl rollout status sts/db --timeout=30s | tail -1; kubectl rollout status deploy/web --timeout=30s | tail -1; p kubectl get pods -o wide
N=$(kubectl get pod db-0 -o jsonpath='{.spec.nodeName}'); echo "== máy $N chết"; kubectl annotate node $N gia/tat=1; a=$SECONDS; c=
for i in $(seq 90); do m="$(kubectl get node $N --no-headers | awk '{print $2}') | $(kubectl get pods -o wide --no-headers | awk '{printf "%s %s %s | ",$1,$3,$7}')"; [ "$m" != "$c" ] && echo "t=$((SECONDS-a))s $m"; c=$m; case $m in *Terminating*) k=$((k+1)); [ $k -gt 22 ] && break;; esac; sleep 1; done
p kubectl get node $N -o jsonpath='{.spec.taints[*].key}'; echo; p kubectl get pods -o wide; p kubectl get sts,deploy
echo "== xóa thường"; p kubectl delete pod db-0 --timeout=5s; p kubectl get pod db-0
echo "== đánh dấu máy đã tắt hẳn"; p kubectl taint node $N node.kubernetes.io/out-of-service=nodeshutdown:NoExecute; for i in $(seq 40); do m="$(kubectl get pods -l app=db -o wide --no-headers | awk '{printf "%s %s %s | ",$1,$3,$7}')"; [ "$m" != "$d" ] && echo "t=+${i} $m"; d=$m; sleep 1; done; p kubectl get events --field-selector reason=DeletingNode
