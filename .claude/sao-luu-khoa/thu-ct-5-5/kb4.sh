# Run F: swap bật + failSwapOn=false, kubelet ở cgroup gốc so với ở cgroup con. NUT=1
p(){ echo "\$ $*"; "$@" 2>&1; }
n(){ echo "node-0# $*"; CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
q(){ CHO=${CHO:-90} nut node-0 "$*" 2>&1; }
pod(){ kubectl run $1 --image=busybox:1.37 --command -- sleep 600 >/dev/null; kubectl wait --for=condition=Ready pod/$1 --timeout=100s >/dev/null || echo WAIT-LOI; }
q '/lab/bat.sh tat kubelet; dd if=/dev/zero of=/swapfile bs=1M count=64 2>/dev/null; chmod 600 /swapfile; mkswap /swapfile >/dev/null; swapon /swapfile; /lab/bat.sh kubelet'
sleep 12
echo "== kubelet ở cgroup gốc"
n 'cat /proc/$(pgrep -x kubelet)/cgroup'
pod s1
p kubectl exec s1 -- cat /sys/fs/cgroup/memory.swap.max
echo "== kubelet ở cgroup con"
q '/lab/bat.sh tat kubelet; mkdir -p /sys/fs/cgroup/dichvu; echo $$ > /sys/fs/cgroup/dichvu/cgroup.procs; /lab/bat.sh kubelet'
sleep 12
n 'cat /proc/$(pgrep -x kubelet)/cgroup'
pod s2
p kubectl exec s2 -- cat /sys/fs/cgroup/memory.swap.max
