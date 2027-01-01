# NUT=1: API server không khai --service-cluster-ip-range ngay từ đầu (etcd trống), pod gọi API qua Service kubernetes
chay(){ echo "\$ $*"; eval "$*" 2>&1; }
for c in kcm sched api etcd; do tat $c; done; rm -rf $HOME/etcd-data; sed -i '/service-cluster-ip-range/d' co/api
for c in etcd api kcm sched; do bat $c || echo "$c không lên"; done; kubectl apply -f rbac-kubelet.yaml >/dev/null
nut node-0 '/lab/bat.sh tat kubelet; /lab/bat.sh kubelet; /lab/bat.sh tat kube-proxy; /lab/bat.sh kube-proxy' >/dev/null 2>&1
for i in $(seq 90); do [ "$(kubectl get no --no-headers 2>/dev/null | grep -c ' Ready')" = 1 ] && break; sleep 2; done
for i in $(seq 60); do kubectl get sa default >/dev/null 2>&1 && break; sleep 1; done
chay "kubectl get nodes"
kubectl run p --image=nginx:1.29-alpine >/dev/null; kubectl wait --for=condition=Ready pod/p --timeout=120s
chay "kubectl get svc kubernetes"
chay "kubectl exec p -- sh -c 'echo \$KUBERNETES_SERVICE_HOST'"
chay "kubectl exec p -- sh -c 'curl -sS -m 30 --cacert /var/run/secrets/kubernetes.io/serviceaccount/ca.crt https://\$KUBERNETES_SERVICE_HOST/version 2>&1 | head -n 3'"
