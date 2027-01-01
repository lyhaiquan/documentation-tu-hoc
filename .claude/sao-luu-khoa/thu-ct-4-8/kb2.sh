# grace 20 s, toleration 10 s: thứ tự đuổi; StatefulSet kẹt; taint out-of-service
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
kubectl create ns shop
kubectl config set-context --current --namespace=shop >/dev/null
TOL='      tolerations:
      - {key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 10}
      - {key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 10}'
mau(){ cat <<Y
apiVersion: apps/v1
kind: $1
metadata: {name: $2}
spec:
$3
  selector: {matchLabels: {app: $2}}
  template:
    metadata: {labels: {app: $2}}
    spec:
      containers: [{name: c, image: nginx:1.29}]
$TOL
Y
}
kubectl cordon node-1 node-2 >/dev/null
mau StatefulSet db "  replicas: 1
  serviceName: db" | kubectl apply -f -
mau Deployment worker "  replicas: 1" | kubectl apply -f -
sleep 3; kubectl uncordon node-1 node-2 >/dev/null
mau Deployment web "  replicas: 3" | kubectl apply -f -
mau DaemonSet agent "" | kubectl apply -f -
kubectl expose deployment web --port=80
kubectl rollout status deploy/web --timeout=30s; sleep 3
kubectl get pods -o wide
export T0=$(date +%s.%N)
tat node-3; moc "kubelet node-3 ngừng báo cáo"
python3 -u $D/xem.py $T0 58 & X=$!
wait $X
echo "== trạng thái giây $(t)"
kubectl get nodes
kubectl get pods -o wide
kubectl get deploy,sts,ds
kubectl get pod db-0 -o jsonpath='{range .status.conditions[?(@.type=="DisruptionTarget")]}{.type}={.status} {.reason}: {.message}{"\n"}{end}'
kubectl get pod db-0 -o jsonpath='deletionTimestamp={.metadata.deletionTimestamp} grace={.metadata.deletionGracePeriodSeconds}{"\n"}'
T1=$(t); moc "gắn taint out-of-service"
python3 -u $D/xem.py $T0 90 & X=$!
sleep .8
kubectl taint node node-3 node.kubernetes.io/out-of-service=nodeshutdown:NoExecute
wait $X
kubectl get pods -o wide
echo "== node-3 sống lại"
bat node-3; moc "kubelet node-3 báo cáo trở lại"
sleep 8
kubectl get nodes
kubectl get node node-3 -o jsonpath='{range .spec.taints[*]}{.key}{"  "}{.effect}{"\n"}{end}'
echo "== audit"
python3 $D/audit.py $T0 90
