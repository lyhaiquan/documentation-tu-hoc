# Run A: lắp từng lớp lên một máy trống. NUT=1 NODE=0 CNI=0
p(){ echo "\$ $*"; "$@" 2>&1; }
n(){ echo "node-0# $*"; CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
ready(){ kubectl get node node-0 -o jsonpath='{range .status.conditions[?(@.type=="Ready")]}{.status}{"  "}{.reason}{"  "}{.message}{"\n"}{end}' 2>&1; }
sc(){ n 'for k in net/ipv4/ip_forward net/bridge/bridge-nf-call-iptables; do printf "%s = " $k; cat /proc/sys/$k 2>/dev/null || echo "(chưa có)"; done; echo "br_netfilter: $(lsmod | grep -c ^br_netfilter)"'; }
echo "== 0. máy trống"
p kubectl get nodes
n 'uname -r; ls /etc/cni/net.d; echo "-- /opt/cni/bin"; ls /opt/cni/bin | tr "\n" " "; echo; echo "-- swap"; cat /proc/swaps; pgrep -l "containerd|kubelet|kube-proxy" || echo "chưa có tiến trình nào"'
sc
echo "== 1. chỉ bật kubelet"
n 'timeout 100 kubelet --config=/var/lib/kubelet/kubelet-config.yaml --kubeconfig=/var/lib/kubelet/kubeconfig --hostname-override=node-0 --v=2 >/var/log/kl1.log 2>&1; echo "mã thoát $?"'
n 'grep -E "^E|command failed|rpc error|RuntimeConfig|cgroup driver" /var/log/kl1.log | cut -c1-330 | tail -n 8; wc -l < /var/log/kl1.log'
p kubectl get nodes
echo "== 2. containerd, rồi kubelet (chưa CNI)"
n '/lab/bat.sh containerd; ctr version'
n 'crictl info 2>/dev/null | grep -B1 -A4 -E "\"type\": \"(Runtime|Network)Ready\""'
n '/lab/bat.sh kubelet'
for i in $(seq 60); do ready | grep -q . && break; sleep 2; done
sleep 10
p kubectl get nodes
echo '$ kubectl get node node-0 (điều kiện Ready)'; ready
echo '$ kubectl get node node-0 -o jsonpath taints'; kubectl get node node-0 -o jsonpath='{range .spec.taints[*]}{.key}:{.effect}{"\n"}{end}'
p kubectl get node node-0 -o jsonpath='{.spec.podCIDR}{"\n"}'
p kubectl get node node-0 --show-labels
echo "-- addresses, capacity, số image"
kubectl get node node-0 -o jsonpath='{.status.addresses}{"\n"}{.status.capacity}{"\n"}{.status.nodeInfo.containerRuntimeVersion}{"\n"}'
kubectl get node node-0 -o jsonpath='{range .status.images[*]}{.names[-1:]}{"\n"}{end}'
p kubectl get lease -n kube-node-lease
n 'grep -E "cgroup driver|Attempting to register|Successfully registered|Container runtime network not ready|PLEG" /var/log/kubelet.log | cut -c1-260 | head -n 8'
cat > app.yaml <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers: [ { name: web, image: "nginx:1.29-alpine" } ]
---
apiVersion: v1
kind: Service
metadata: { name: web }
spec:
  selector: { app: web }
  ports: [ { port: 80 } ]
---
apiVersion: v1
kind: Pod
metadata: { name: khach }
spec:
  containers: [ { name: khach, image: "busybox:1.37", command: ["sleep","3600"] } ]
Y
kubectl apply -f app.yaml >/dev/null
sleep 8
p kubectl get pods -o wide
p kubectl get events --field-selector reason=FailedScheduling -o custom-columns=OBJ:.involvedObject.name,MESSAGE:.message
echo "== 3. đặt file CNI"
n 'ps -o pid=,etime= -C kubelet'
S=$(date +%s); n 'cp /lab/10-bridge.conf /lab/99-loopback.conf /etc/cni/net.d/; ls /etc/cni/net.d'
for i in $(seq 60); do ready | grep -q ^True && break; sleep 1; done; echo "[Ready sau $(( $(date +%s)-S )) s]"
p kubectl get nodes
echo '$ điều kiện Ready'; ready
n 'ps -o pid=,etime= -C kubelet'
kubectl wait --for=condition=Ready pod --all --timeout=120s >/dev/null || echo WAIT-LOI
p kubectl get pods -o wide
sc
n 'ip -br addr show cni0; bridge link | cut -c1-90'
n 'crictl ps 2>/dev/null | cut -c1-200'
echo "== 4. chưa kube-proxy"
p kubectl get svc,endpointslices
CIP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}'); PIP=$(kubectl get pod -l app=web -o jsonpath='{.items[0].status.podIP}')
p kubectl exec khach -- wget -q -O /dev/null -T 5 http://$PIP && echo "-> pod IP: được"
p kubectl exec khach -- wget -q -O /dev/null -T 5 http://$CIP; echo "-> ClusterIP mã thoát $?"
n 'nft list tables; echo "(hết)"'
echo "== 5. bật kube-proxy (chưa br_netfilter)"
n '/lab/bat.sh kube-proxy'
S=$(date +%s); for i in $(seq 90); do nut node-0 'nft list table ip kube-proxy 2>/dev/null' | grep -q "$CIP" && break; sleep 2; done; echo "[luật có sau $(( $(date +%s)-S )) s]"
n 'nft list tables'
n 'nft list table ip kube-proxy | grep -E "'"$CIP"'" | head -n 3 | cut -c1-200'
sc
p kubectl exec khach -- wget -q -O /dev/null -T 5 http://$CIP; echo "-> ClusterIP mã thoát $?"
p kubectl exec khach -- wget -q -O /dev/null -T 5 http://$PIP; echo "-> pod IP mã thoát $?"
n 'grep -iE "br_netfilter|br-netfilter|bridge-nf|sysctl|warn|^E" /var/log/kube-proxy.log | cut -c1-260 | head'
echo "-- tcpdump trên cni0"
n "tcpdump -l -nn -i cni0 'tcp port 80 and tcp[tcpflags] & (tcp-syn|tcp-rst) != 0' >/tmp/td 2>/dev/null & echo \$! >/tmp/tdp; sleep 3"
kubectl exec khach -- wget -q -O /dev/null -T 3 http://$CIP >/dev/null 2>&1
n 'sleep 2; kill $(cat /tmp/tdp); sleep 1; cut -c1-120 /tmp/td | head -n 6'
echo "== 6. nạp br_netfilter"
n 'modprobe br_netfilter'
sc
p kubectl exec khach -- wget -q -O /dev/null -T 5 http://$CIP; echo "-> ClusterIP mã thoát $?"
echo "== 7. sai pause image"
n 'sed -i "s/pause:3.10.1/pause:3.99/" /etc/containerd/config.toml; pkill -x containerd; sleep 3; /lab/bat.sh containerd; grep sandbox /etc/containerd/config.toml'
sleep 5; kubectl run pause-sai --image=nginx:1.29-alpine >/dev/null; sleep 45
p kubectl get pod pause-sai
echo '$ kubectl get events (pause-sai)'; kubectl get events --field-selector involvedObject.name=pause-sai -o custom-columns=REASON:.reason,MESSAGE:.message | head -n 4 | cut -c1-420
