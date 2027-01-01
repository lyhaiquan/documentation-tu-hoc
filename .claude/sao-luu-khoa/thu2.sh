kubectl create deployment web --image=nginx:1.29 --replicas=3 --dry-run=client -o json | python3 -c "
import json,sys; d=json.load(sys.stdin); d['spec']['template']['spec']['tolerations']=[{'key':k,'operator':'Exists','effect':'NoExecute','tolerationSeconds':3} for k in('node.kubernetes.io/not-ready','node.kubernetes.io/unreachable')]; print(json.dumps(d))" | kubectl apply -f -
kubectl rollout status deploy/web --timeout=20s; kubectl get po -o wide
kubectl annotate node node-2 gia/tat=1; S=$SECONDS; kubectl wait --for=condition=Ready=Unknown node/node-2 --timeout=60s; echo "NotReady sau $((SECONDS-S))s"; sleep 6; kubectl get no; kubectl get po -o wide
kubectl get --raw / >/dev/null; kubectl get po -v=8 2>&1 | grep -E "GET|Accept|Response Status" | head
kubectl scale deploy web --replicas=5; kubectl get deploy web -o yaml --show-managed-fields | sed -n '1,40p'
