# Run G: máy trống (chưa từng đăng ký), lỗi chồng nhau; containerd chết sau khi Ready; bài tập thiếu plugin. NUT=1 NODE=0 CNI=0
p(){ echo "\$ $*"; "$@" 2>&1; }
n(){ echo "node-0# $*"; CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
q(){ CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
ready(){ kubectl get node node-0 -o jsonpath='{range .status.conditions[?(@.type=="Ready")]}{.status}{"  "}{.reason}{"  "}{.message}{"\n"}{end}' 2>&1; }
fg(){ echo "node-0# kubelet …   # tiền cảnh"; q ': >/var/log/kfg.log; timeout 45 kubelet --config=/var/lib/kubelet/kubelet-config.yaml --kubeconfig=/var/lib/kubelet/kubeconfig --hostname-override=node-0 --v=2 >/var/log/kfg.log 2>&1; m=$?; echo "mã thoát $m"; grep -E "command failed|Failed to start ContainerManager" /var/log/kfg.log | tail -n 1 | cut -c1-420'; p kubectl get nodes; }
q 'modprobe br_netfilter; dd if=/dev/zero of=/swapfile bs=1M count=64 2>/dev/null; chmod 600 /swapfile; mkswap /swapfile >/dev/null; swapon /swapfile; sed -i "/failSwapOn/d" /var/lib/kubelet/kubelet-config.yaml'
echo "== máy mới: containerd tắt, swap bật, chưa CNI"; fg
q '/lab/bat.sh containerd'; echo "== đã bật containerd"; fg
q 'swapoff /swapfile; sed -i "s/SystemdCgroup = false/SystemdCgroup = true/" /etc/containerd/config.toml; pkill -x containerd; sleep 2; /lab/bat.sh containerd'
echo "== đã tắt swap, SystemdCgroup = true"; fg
q 'sed -i "s/SystemdCgroup = true/SystemdCgroup = false/" /etc/containerd/config.toml; pkill -x containerd; sleep 2; /lab/bat.sh containerd; /lab/bat.sh kubelet'
sleep 25; echo "== kubelet chạy được"; p kubectl get nodes; echo '$ điều kiện Ready'; ready
q 'cp /lab/10-bridge.conf /lab/99-loopback.conf /etc/cni/net.d/'
for i in $(seq 40); do ready | grep -q ^True && break; sleep 1; done; p kubectl get nodes
echo "== containerd chết sau khi Ready"
q 'pkill -x containerd'; S=$(date +%s); for i in $(seq 90); do ready | grep -q ^True || break; sleep 2; done; echo "[hết Ready sau $(( $(date +%s)-S )) s]"
echo '$ điều kiện Ready'; ready
n 'pgrep -x kubelet >/dev/null && echo "kubelet vẫn chạy"'
q '/lab/bat.sh containerd'; for i in $(seq 60); do ready | grep -q ^True && break; sleep 2; done; p kubectl get nodes
echo "== bài làm lại: thiếu plugin bridge"
n 'mv /opt/cni/bin/bridge /root/bridge.cat'
p kubectl run thu --image=nginx:1.29-alpine
sleep 20
p kubectl get pod thu
echo '$ kubectl get events --field-selector involvedObject.name=thu'; kubectl get events --field-selector involvedObject.name=thu 2>&1 | grep -E "REASON|Failed" | head -n 3 | cut -c1-420
n 'mv /root/bridge.cat /opt/cni/bin/bridge'
p kubectl wait --for=condition=Ready pod/thu --timeout=120s
p kubectl delete pod thu
