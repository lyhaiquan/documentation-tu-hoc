# Run B/C/D: NUT=1, máy đã lắp đủ (br_netfilter, ip_forward bật), rồi phá từng thứ
p(){ echo "\$ $*"; "$@" 2>&1; }
n(){ echo "node-0# $*"; CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
q(){ CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
ready(){ kubectl get node node-0 -o jsonpath='{range .status.conditions[?(@.type=="Ready")]}{.status}{"  "}{.reason}{"  "}{.message}{"\n"}{end}' 2>&1; }
goi(){ p curl -s -o /dev/null -w '%{http_code}\n' -m 6 http://$1; echo "-> mã thoát $?"; }
fg(){ q 'timeout 60 kubelet --config=/var/lib/kubelet/kubelet-config.yaml --kubeconfig=/var/lib/kubelet/kubeconfig --hostname-override=node-0 --v=2 >/var/log/kfg.log 2>&1; m=$?; echo "mã thoát $m"; grep -E "^E|command failed|run Kubelet" /var/log/kfg.log | tail -n 2 | cut -c1-400'; }
tatk(){ q '/lab/bat.sh tat kubelet'; }
batk(){ q ': >/var/log/kubelet.log; /lab/bat.sh kubelet'; }
cho(){ kubectl wait --for=condition=Ready "$@" --timeout=100s >/dev/null || echo "WAIT-LOI $*"; }
ev(){ kubectl get events --field-selector involvedObject.name=$1 -o custom-columns=REASON:.reason,MESSAGE:.message | grep -E "REASON|Fail" | head -n 3 | cut -c1-420; }
pod(){ kubectl run $1 --image=nginx:1.29-alpine >/dev/null; }
pip(){ kubectl get pod $1 -o jsonpath='{.status.podIP}'; }
kubectl create deployment web --image=nginx:1.29-alpine --replicas=2 >/dev/null; kubectl expose deployment web --port=80 >/dev/null
kubectl run khach --image=busybox:1.37 --command -- sleep 3600 >/dev/null; cho pod --all
CIP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}'); PIP=$(kubectl get pod -l app=web -o jsonpath='{.items[0].status.podIP}')
wc_(){ p kubectl exec khach -- wget -q -O /dev/null -T 5 http://$1; echo "-> mã thoát $?"; }
sleep 8
echo "== B1 ip_forward=0"
goi $PIP
n 'sysctl -w net.ipv4.ip_forward=0'
goi $PIP
pod moi; cho pod/moi
n 'echo "ip_forward = $(cat /proc/sys/net/ipv4/ip_forward)"  # sau khi có pod mới'
goi $PIP
echo "== B2 bridge-nf-call-iptables, chế độ nftables"
n 'sysctl -w net.bridge.bridge-nf-call-iptables=0'
wc_ $CIP
n 'sysctl -w net.bridge.bridge-nf-call-iptables=1'
wc_ $CIP
echo "== B3 chế độ iptables"
q '/lab/bat.sh tat kube-proxy; nft delete table ip kube-proxy; nft delete table ip6 kube-proxy; sed -i "s/mode: \"nftables\"/mode: \"iptables\"/" /var/lib/kube-proxy/kube-proxy-config.yaml; : >/var/log/kube-proxy.log; /lab/bat.sh kube-proxy; sleep 15'
n 'grep mode /var/lib/kube-proxy/kube-proxy-config.yaml; nft list tables; iptables-save -t nat | grep -c KUBE-'
n 'sysctl -w net.bridge.bridge-nf-call-iptables=0'
wc_ $CIP
n 'sysctl -w net.bridge.bridge-nf-call-iptables=1'
wc_ $CIP
q 'grep -iE "br_netfilter|bridge-nf|warn" /var/log/kube-proxy.log | head -3 | cut -c1-300'
echo "== C3 thiếu plugin bridge"
n 'mv /opt/cni/bin/bridge /root/bridge.cat'
sleep 6; echo '$ điều kiện Ready'; ready
pod thieu; sleep 25
p kubectl get pod thieu
p ev thieu
n 'mv /root/bridge.cat /opt/cni/bin/bridge'
S=$(date +%s); cho pod/thieu; echo "[pod chạy sau khi trả plugin: $(( $(date +%s)-S )) s]"
p kubectl get pod thieu -o wide
echo "== C4 file CNI cũ còn sót"
q 'sed -e "s/\"bridge\": \"cni0\"/\"bridge\": \"cnicu\"/" -e "s#10.200.0.0/24#10.99.0.0/24#" -e "s/\"name\": \"bridge\"/\"name\": \"cu\"/" /etc/cni/net.d/10-bridge.conf > /etc/cni/net.d/05-cu.conf'
n 'ls /etc/cni/net.d'
sleep 6
pod sau; cho pod/sau
p kubectl get pods -o wide
p kubectl get nodes
goi $(pip sau)
wc_ $(pip sau)
q 'rm /etc/cni/net.d/05-cu.conf'
echo "== C5 sai pause image"
q 'sed -i "s/pause:3.10.1/pause:3.99/" /etc/containerd/config.toml; pkill -x containerd; sleep 2; /lab/bat.sh containerd'
sleep 5; pod pause-sai; sleep 30
p kubectl get pod pause-sai
p ev pause-sai
q 'sed -i "s/pause:3.99/pause:3.10.1/" /etc/containerd/config.toml; pkill -x containerd; sleep 2; /lab/bat.sh containerd'
cho pod/pause-sai
echo "== C2 cgroup driver"
tatk; q 'sed -i "s/cgroupDriver: cgroupfs/cgroupDriver: systemd/" /var/lib/kubelet/kubelet-config.yaml'
batk; sleep 25
n 'grep cgroupDriver /var/lib/kubelet/kubelet-config.yaml; grep SystemdCgroup /etc/containerd/config.toml'
n 'grep -iE "cgroup driver|cgroupDriver=" /var/log/kubelet.log | head -n 3 | cut -c1-260'
pod cg1; cho pod/cg1; p kubectl get pod cg1
echo "-- containerd SystemdCgroup=true, máy không có systemd"
tatk; q 'sed -i "s/SystemdCgroup = false/SystemdCgroup = true/" /etc/containerd/config.toml; pkill -x containerd; sleep 2; /lab/bat.sh containerd'
n 'fgrep SystemdCgroup /etc/containerd/config.toml'
echo "node-0# kubelet …   # chạy ở tiền cảnh"; fg
q 'sed -i "s/SystemdCgroup = true/SystemdCgroup = false/" /etc/containerd/config.toml; sed -i "s/cgroupDriver: systemd/cgroupDriver: cgroupfs/" /var/lib/kubelet/kubelet-config.yaml; pkill -x containerd; sleep 2; /lab/bat.sh containerd'
batk; sleep 20
echo "== D kubelet chết"
n 'crictl ps 2>/dev/null | cut -c1-200'
q 'crictl ps -q | sort' > id1
tatk
n 'pgrep -x kubelet || echo "kubelet đã tắt"; pgrep -c -f containerd-shim; crictl ps 2>/dev/null | cut -c1-200'
goi $PIP
S=$(date +%s); for i in $(seq 40); do ready | grep -q ^Unknown && break; sleep 3; done; echo "[Unknown sau $(( $(date +%s)-S )) s]"
p kubectl get nodes
p kubectl get pods
goi $PIP
batk; for i in $(seq 40); do ready | grep -q ^True && break; sleep 2; done; sleep 15
p kubectl get nodes
q 'crictl ps -q | sort' > id2
echo "container trước khi tắt: $(wc -l < id1), giữ nguyên ID sau khi bật lại: $(comm -12 id1 id2 | wc -l)"
p kubectl get pods
