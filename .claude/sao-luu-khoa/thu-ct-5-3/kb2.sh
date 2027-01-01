# kb2: kubelet thật trên node-0 (NUT=1 NODE=0)
chay(){ echo "\$ $*"; eval "$*" 2>&1; }
bk(){ nut node-0 '/lab/bat.sh kubelet'; }
tk(){ nut node-0 '/lab/bat.sh tat kubelet'; }
loi(){ nut node-0 "grep -i forbidden /var/log/kubelet.log | grep -m1 -i '$1' | cut -c1-420"; }

echo "== bật worker đúng cách"
nut node-0 'modprobe br_netfilter; sysctl -qw net.bridge.bridge-nf-call-iptables=1 net.ipv4.ip_forward=1; /lab/bat.sh containerd'
bk
for i in $(seq 90); do kubectl get no node-0 --no-headers 2>/dev/null | grep -q ' Ready' && break; sleep 1; done
chay "kubectl get nodes"
kubectl create secret generic web-tls --from-literal=khoa=gia-tri-thu-web
printf 'apiVersion: v1\nkind: Pod\nmetadata: {name: web}\nspec:\n  nodeName: node-0\n  containers: [{name: c, image: "nginx:1.29-alpine", volumeMounts: [{name: a, mountPath: /bi-mat}]}]\n  volumes: [{name: a, secret: {secretName: web-tls}}]\n' | kubectl apply -f -
kubectl wait --for=condition=Ready pod/web --timeout=120s

echo "== trên đĩa của node-0"
chay "nut node-0 'ls /var/lib/kubelet/'"
chay "nut node-0 'grep -c client-key-data /var/lib/kubelet/kubeconfig'"
chay "nut node-0 'find /var/lib/kubelet/pods -path \"*web-tls/khoa\" | head -n 1'"
chay "nut node-0 'cat /var/lib/kubelet/pods/*/volumes/kubernetes.io~secret/a/khoa; echo'"
chay "nut node-0 'mount | grep kubernetes.io~secret | cut -c1-200'"

echo "== ca A: kubelet của node-0 cầm kubeconfig của node-1"
tk; kubectl delete pod web --force --grace-period=0 2>/dev/null; kubectl delete node node-0
gui node-0 node-1.kubeconfig /var/lib/kubelet/kubeconfig
nut node-0 ': > /var/log/kubelet.log'; bk; sleep 25
chay "kubectl get nodes"
loi 'node-0'
loi 'register'
nut node-0 "grep -ci forbidden /var/log/kubelet.log"

echo "== ca B: API server quên Node trong authorization-mode"
tk
gui node-0 node-0.kubeconfig /var/lib/kubelet/kubeconfig
tat api; sed -i 's/^--authorization-mode=Node,RBAC/--authorization-mode=RBAC/' co/api; bat api; echo "api lên lại: $?"
chay "grep authorization-mode co/api"
nut node-0 ': > /var/log/kubelet.log'; bk; sleep 25
chay "kubectl get nodes"
loi 'register'
loi 'nodes'
nut node-0 "grep -ci forbidden /var/log/kubelet.log"
echo "== trả lại Node,RBAC"
tat api; sed -i 's/^--authorization-mode=RBAC/--authorization-mode=Node,RBAC/' co/api; bat api; echo "api lên lại: $?"
for i in $(seq 60); do kubectl get no node-0 --no-headers 2>/dev/null | grep -q ' Ready' && break; sleep 1; done
chay "kubectl get nodes"
