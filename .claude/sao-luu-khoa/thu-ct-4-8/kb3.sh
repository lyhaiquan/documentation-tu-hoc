# grace 20 s. Node im 40 s rồi sống lại: ai bị thay oan? Ba toleration 2 s, 30 s, 300 s
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-8/chung.sh
kubectl create ns shop >/dev/null
kubectl config set-context --current --namespace=shop >/dev/null
kubectl cordon node-1 node-2 >/dev/null
for s in 2 30 300; do cat <<Y | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: Deployment
metadata: {name: tol$s}
spec:
  replicas: 1
  selector: {matchLabels: {app: tol$s}}
  template:
    metadata: {labels: {app: tol$s}}
    spec:
      containers: [{name: c, image: nginx:1.29}]
      tolerations:
      - {key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: $s}
      - {key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: $s}
---
apiVersion: v1
kind: Service
metadata: {name: tol$s}
spec: {selector: {app: tol$s}, ports: [{port: 80}]}
Y
done
sleep 4; kubectl uncordon node-1 node-2 >/dev/null
kubectl get pods -o wide
export T0=$(date +%s.%N)
tat node-3; moc "kubelet node-3 ngừng báo cáo"
python3 -u $D/xem.py $T0 56 & X=$!
sleep 40; bat node-3; moc "node-3 báo cáo trở lại"
kubectl wait node/node-3 --for=condition=Ready --timeout=10s >/dev/null; moc "node-3 Ready"
sleep 3.5; kubectl annotate pod --all thuc=1 >/dev/null 2>&1; moc "(thúc kubelet giả đọc lại pod)"
wait $X
kubectl get pods -o wide
