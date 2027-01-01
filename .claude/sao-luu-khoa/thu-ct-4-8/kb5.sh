# 3 trong 5 node chết cùng lúc (>=0,55 và >2 node). grace 20 s, toleration 5 s
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
kubectl create ns shop >/dev/null
kubectl config set-context --current --namespace=shop >/dev/null
cat <<Y | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  replicas: 5
  selector: {matchLabels: {app: web}}
  template:
    metadata: {labels: {app: web}}
    spec:
      topologySpreadConstraints: [{maxSkew: 1, topologyKey: kubernetes.io/hostname, whenUnsatisfiable: DoNotSchedule, labelSelector: {matchLabels: {app: web}}}]
      containers: [{name: c, image: nginx:1.29}]
      tolerations:
      - {key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 5}
      - {key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 5}
Y
kubectl rollout status deploy/web --timeout=30s
kubectl get pods -o wide
export T0=$(date +%s.%N)
kubectl annotate node node-3 node-4 node-5 gia/tat=1 >/dev/null; moc "node-3, node-4, node-5 im cùng lúc"
python3 -u $D/xem.py $T0 65
kubectl get nodes; kubectl get pods -o wide
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{": "}{range .spec.taints[*]}{.key}:{.effect} {end}{"\n"}{end}'
