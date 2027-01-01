. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base; kubectl create secret generic mau0 --from-literal=k=v >/dev/null
thu "cụm lành"
echo "== đường của exec"
P=$(pod 0); kubectl exec $P -- sleep 40 >/dev/null 2>&1 & e=$!; sleep 6
echo "\$ ss -tnp | grep 10250    # trên server, lúc exec đang mở"; ss -tnp | grep 10250
echo "\$ ss -tnp    # trên node-0, lúc exec đang mở"; n0 "ss -tnp | grep -E 'kubelet|containerd'"
echo "\$ ss -tlnp | grep containerd    # trên node-0"; n0 "ss -tlnp | grep containerd"
kill $e 2>/dev/null
echo '$ kubectl exec -v=8 ... (lọc dòng yêu cầu)'; kubectl exec -v=8 $P -- true 2>&1 | grep -iE 'exec\?|websocket|upgrade|spdy|Response Status|Sec-' | head -n 14 | cut -c1-220
echo "== feature gate liên quan"
kubectl get --raw /metrics | grep '^kubernetes_feature_enabled' | grep -E 'WebSocket|KubeletFineGrained|StreamingProxy|PortForwardWeb'
echo "-- kubelet"; kubectl get --raw /api/v1/nodes/node-0/proxy/metrics | grep '^kubernetes_feature_enabled' | grep -E 'WebSocket|KubeletFineGrained|StreamingProxy|PortForwardWeb'
echo "== phá: xóa RBAC kube-apiserver-to-kubelet"
p kubectl delete clusterrolebinding system:kube-apiserver
p kubectl delete clusterrole system:kube-apiserver-to-kubelet
thu "xóa RBAC, kubelet chưa khởi động lại"
for i in 0 1; do nut node-$i "/lab/bat.sh tat kubelet; /lab/bat.sh kubelet" >/dev/null; done; sleep 20; kubectl wait --for=condition=Ready node --all --timeout=60s >/dev/null
thu "xóa RBAC, sau khi kubelet khởi động lại"
p kubectl logs $(pod 0) --tail=1
p kubectl get --raw /api/v1/nodes/node-0/proxy/healthz
kubectl apply -f $HOME/rbac-kubelet.yaml >/dev/null; T0=$SECONDS
for i in $(seq 40); do kubectl logs $(pod 0) --tail=1 >/dev/null 2>&1 && break; sleep 2; done; echo "[logs chạy lại sau $((SECONDS-T0)) s kể từ khi apply RBAC]"
thu "đặt lại RBAC"
echo "== phá: bỏ encryption config"
cp co/api api.goc; tat api; sed -i '/--encryption-provider-config/d' co/api; bat api || echo "api không lên"; sleep 8
thu "bỏ --encryption-provider-config"
p kubectl get secret mau0
p kubectl get secrets
kubectl create secret generic tran --from-literal=mykey=mydata >/dev/null
echo '$ etcdctl get /registry/secrets/default/tran | hexdump -C | head -n 5'; etcdctl get /registry/secrets/default/tran | od -A x -t x1z -v | head -n 5
cp api.goc co/api; tat api; bat api; sleep 8
thu "đặt lại encryption config"
echo "== secret tạo lúc mã hóa tắt"
p kubectl get secret tran -o jsonpath='{.data.mykey}{"\n"}'
p sh -c "etcdctl get /registry/secrets/default/tran --print-value-only | grep -a -c mydata"
p sh -c 'kubectl get secrets -A -o json | kubectl replace -f - | head -n 3'
p sh -c "etcdctl get /registry/secrets/default/tran --print-value-only | grep -a -c mydata"
p sh -c "etcdctl get /registry/secrets/default/tran --print-value-only | head -c 22; echo"
