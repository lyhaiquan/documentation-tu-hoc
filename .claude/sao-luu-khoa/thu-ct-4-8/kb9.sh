# (1) chạy đúng khối "Làm lại trên máy thật"; (2) PDB có chặn việc đuổi không; (3) --force với StatefulSet
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
export T0=$(date +%s.%N)
for n in node-1 node-2 node-3; do python3 $D/lease.py $n > lease-$n.log 2>&1 & done
sleep 2
echo "== lam lai"; bash $D/lam-lai.sh
echo "== PDB"
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
pkill -f 'lease.py node-3'
cat <<Y | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: StatefulSet
metadata: {name: db}
spec:
  serviceName: db
  replicas: 1
  selector: {matchLabels: {app: db}}
  template:
    metadata: {labels: {app: db}}
    spec:
      nodeSelector: {}
      containers: [{name: c, image: postgres:18}]
      tolerations:
      - {key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 5}
      - {key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 5}
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: {name: db}
spec: {maxUnavailable: 0, selector: {matchLabels: {app: db}}}
Y
kubectl rollout status sts/db --timeout=30s >/dev/null; sleep 3
NODE=$(kubectl get pod db-0 -o jsonpath='{.spec.nodeName}'); echo "db-0 ở $NODE"
kubectl get pdb db
echo '$ kubectl drain '$NODE' --ignore-daemonsets --timeout=8s'
kubectl drain $NODE --ignore-daemonsets --timeout=8s 2>&1 | tail -4
kubectl uncordon $NODE >/dev/null
export T0=$(date +%s.%N)
pkill -f "lease.py $NODE"; tat $NODE; moc "$NODE im"
python3 -u $D/xem.py $T0 45
kubectl get pod db-0 -o wide
kubectl get pod db-0 -o jsonpath='{range .status.conditions[?(@.type=="DisruptionTarget")]}{.type}={.status} {.reason}: {.message}{"\n"}{end}'
echo "== force"
echo '$ kubectl delete pod db-0 --force --grace-period=0'
kubectl delete pod db-0 --force --grace-period=0
sleep 4
kubectl get pod db-0 -o wide
