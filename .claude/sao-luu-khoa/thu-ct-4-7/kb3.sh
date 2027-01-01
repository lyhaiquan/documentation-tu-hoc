kubectl create ns shop >/dev/null
kubectl -n shop create deploy web --image=nginx:1.29 --replicas=3 >/dev/null
kubectl -n shop rollout status deploy/web --timeout=30s >/dev/null
echo "== cả cụm"
kubectl -n shop get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,PHASE:.status.phase
echo "== watch đúng như kubelet của node-1: list rồi theo dõi"
timeout 14 kubectl get pods -A --field-selector spec.nodeName=node-1 --watch --output-watch-events >w.txt 2>&1 &
W=$!
sleep 1
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: cho, namespace: shop }
spec:
  schedulingGates: [ { name: thu/cho } ]
  nodeSelector: { kubernetes.io/hostname: node-1 }
  containers: [ { name: c, image: nginx:1.29 } ]
Y
sleep 2
echo "== pod cho chưa có node"
kubectl -n shop get pod cho -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,PHASE:.status.phase
echo "== số dòng watch của node-1 nhắc tới pod cho: $(grep -c ' cho ' w.txt)"
kubectl -n shop patch pod cho --type=json -p '[{"op":"remove","path":"/spec/schedulingGates"}]'
sleep 3
kubectl -n shop delete pod cho --wait=false
sleep 4
wait $W
cat w.txt
echo "== URL kubectl gọi"
kubectl get pods -A --field-selector spec.nodeName=node-1 -v=6 2>&1 | grep -o 'url="[^"]*"' | head -2
kubectl get pods -A --field-selector spec.nodeName=node-1 -v=8 2>&1 | grep -E 'GET|url=' | head -3
