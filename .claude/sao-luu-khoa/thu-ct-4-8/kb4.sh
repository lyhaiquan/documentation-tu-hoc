# 2 trong 3 node chết cùng lúc; sau đó cả 3. grace 20 s, toleration 5 s
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
kubectl create ns shop >/dev/null
kubectl config set-context --current --namespace=shop >/dev/null
cat > web.yaml <<Y
apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  replicas: 3
  selector: {matchLabels: {app: web}}
  template:
    metadata: {labels: {app: web}}
    spec:
      topologySpreadConstraints: [{maxSkew: 1, topologyKey: kubernetes.io/hostname, whenUnsatisfiable: ScheduleAnyway, labelSelector: {matchLabels: {app: web}}}]
      containers: [{name: c, image: nginx:1.29}]
      tolerations:
      - {key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 5}
      - {key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 5}
Y
kubectl apply -f web.yaml >/dev/null; kubectl rollout status deploy/web --timeout=30s
kubectl get pods -o wide
export T0=$(date +%s.%N)
kubectl annotate node node-2 node-3 gia/tat=1 >/dev/null; moc "node-2 và node-3 im cùng lúc"
python3 -u $D/xem.py $T0 55
kubectl get nodes; kubectl get pods -o wide
echo "== cả ba node chết"
kubectl annotate node node-2 node-3 gia/tat- >/dev/null; sleep 9; kubectl delete pod --all --force --grace-period=0 >/dev/null 2>&1; kubectl rollout status deploy/web --timeout=30s >/dev/null; sleep 3
kubectl get pods -o wide
export T0=$(date +%s.%N)
kubectl annotate node node-1 node-2 node-3 gia/tat=1 >/dev/null; moc "cả ba node im cùng lúc"
python3 -u $D/xem.py $T0 45
kubectl get nodes; kubectl get pods -o wide
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{": "}{range .spec.taints[*]}{.key}:{.effect} {end}{"\n"}{end}'
grep -h "disruption mode" kcm.log | sed -E 's/^.*\] "/kcm: "/'
