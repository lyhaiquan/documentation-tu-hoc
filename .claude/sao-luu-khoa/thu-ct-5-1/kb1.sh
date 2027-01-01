# Chặn 10250 trên node-0: get nodes, logs, exec, port-forward
p(){ echo "\$ $*"; "$@" 2>&1; }
cat <<Y | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: web, labels: { app: web } }
spec:
  nodeSelector: { kubernetes.io/hostname: node-0 }
  containers: [ { name: web, image: "nginx:1.29-alpine" } ]
Y
kubectl wait --for=condition=Ready pod/web --timeout=80s >/dev/null
echo "== trước khi chặn"
p kubectl get pods -o wide
echo "\$ ss -tnp | grep -c :10250    # trên server, chưa gọi logs lần nào"; ss -tnp | grep -c :10250
echo "== chặn"
p nut node-0 'iptables -I INPUT -p tcp --dport 10250 -j DROP'
T0=$(date +%s)
moc(){ echo "[giây $(( $(date +%s)-T0 )) sau khi chặn]"; }
moc; echo "lease renewTime: $(kubectl -n kube-node-lease get lease node-0 -o jsonpath='{.spec.renewTime}')"
( echo '$ kubectl logs web'; s=$(date +%s); timeout 70 kubectl logs web 2>&1; echo "mã thoát $?, mất $(( $(date +%s)-s )) s" ) > l1 &
( echo '$ kubectl logs web --request-timeout=5s'; s=$(date +%s); timeout 70 kubectl logs web --request-timeout=5s 2>&1; echo "mã thoát $?, mất $(( $(date +%s)-s )) s" ) > l2 &
( echo '$ kubectl exec web -- hostname'; s=$(date +%s); timeout 70 kubectl exec web -- hostname 2>&1; echo "mã thoát $?, mất $(( $(date +%s)-s )) s" ) > l3 &
( timeout 45 kubectl port-forward pod/web 8080:80 > pf 2>&1 & for i in $(seq 20); do grep -q Forwarding pf && break; sleep .5; done; echo '$ kubectl port-forward pod/web 8080:80 &  rồi  curl localhost:8080'; curl -s -m 40 -o /dev/null -w 'curl: mã HTTP %{http_code}\n' localhost:8080; echo "mã thoát curl $?"; sleep 2; cat pf ) > l4 &
sleep 3; echo "== SYN đang chờ trên server"; p sh -c "ss -tnp | grep :10250"
wait
cat l1; cat l2; cat l3; cat l4
pkill -f 'port-forward pod/web' 2>/dev/null
while [ $(( $(date +%s)-T0 )) -lt 65 ]; do sleep 2; done
echo "== hơn một phút sau"
moc; echo "lease renewTime: $(kubectl -n kube-node-lease get lease node-0 -o jsonpath='{.spec.renewTime}')"
p kubectl get nodes
p kubectl get pods -o wide
echo "== gỡ"
p nut node-0 'iptables -D INPUT -p tcp --dport 10250 -j DROP'
p sh -c 'kubectl logs web | tail -n 3'
p kubectl exec web -- hostname
echo "== logs -f đang mở"
kubectl logs -f web >/dev/null 2>&1 & f=$!; sleep 4
echo "\$ ss -tnp | grep :10250    # trên server, lúc đang logs -f"; ss -tnp | grep :10250
kill $f
