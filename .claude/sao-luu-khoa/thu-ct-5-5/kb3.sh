# Run E: ba lỗi chồng nhau, sửa từng cái. NUT=1 (máy đã lắp đủ rồi mới phá)
p(){ echo "\$ $*"; "$@" 2>&1; }
n(){ echo "node-0# $*"; CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
q(){ CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
ready(){ kubectl get node node-0 -o jsonpath='{range .status.conditions[?(@.type=="Ready")]}{.status}{"  "}{.reason}{"  "}{.message}{"\n"}{end}' 2>&1; }
fg(){ q ': >/var/log/kfg.log; timeout 45 kubelet --config=/var/lib/kubelet/kubelet-config.yaml --kubeconfig=/var/lib/kubelet/kubeconfig --hostname-override=node-0 --v=2 >/var/log/kfg.log 2>&1; m=$?; echo "mã thoát $m"; grep -E "command failed|run Kubelet|Failed to" /var/log/kfg.log | tail -n 2 | cut -c1-420'; }
echo "== dựng ba lỗi: swap bật + failSwapOn mặc định, containerd tắt, không có file CNI"
q '/lab/bat.sh tat kubelet; dd if=/dev/zero of=/swapfile bs=1M count=64 2>/dev/null; chmod 600 /swapfile; mkswap /swapfile >/dev/null; swapon /swapfile; sed -i "/failSwapOn/d" /var/lib/kubelet/kubelet-config.yaml; pkill -x containerd; rm /etc/cni/net.d/10-bridge.conf /etc/cni/net.d/99-loopback.conf; sleep 3'
n 'cat /proc/swaps; grep -c failSwapOn /var/lib/kubelet/kubelet-config.yaml; pgrep -x containerd || echo "containerd không chạy"; ls /etc/cni/net.d | wc -l'
echo "== lần 1"; echo "node-0# kubelet …   # tiền cảnh"; fg
n '/lab/bat.sh containerd'
echo "== lần 2 (đã bật containerd)"; echo "node-0# kubelet …   # tiền cảnh"; fg
n 'swapoff -a'
echo "== lần 3 (đã tắt swap)"
q ': >/var/log/kubelet.log; /lab/bat.sh kubelet'
sleep 30; echo '$ điều kiện Ready'; ready
n 'cp /lab/10-bridge.conf /lab/99-loopback.conf /etc/cni/net.d/'
S=$(date +%s); for i in $(seq 40); do ready | grep -q ^True && break; sleep 1; done; echo "== lần 4: Ready sau $(( $(date +%s)-S )) s"; ready
echo "== swap với failSwapOn: false"
q '/lab/bat.sh tat kubelet; swapon /swapfile; echo "failSwapOn: false" >> /var/lib/kubelet/kubelet-config.yaml; : >/var/log/kubelet.log; /lab/bat.sh kubelet'
sleep 15
n 'cat /proc/swaps'
kubectl run s1 --image=busybox:1.37 --command -- sleep 600 >/dev/null; kubectl wait --for=condition=Ready pod/s1 --timeout=100s >/dev/null || echo WAIT-LOI
p kubectl get nodes
p kubectl exec s1 -- cat /sys/fs/cgroup/memory.swap.max
n 'grep -i "swapBehavior\|NoSwap\|swap is on" /var/log/kubelet.log | head -n 3 | cut -c1-260'
