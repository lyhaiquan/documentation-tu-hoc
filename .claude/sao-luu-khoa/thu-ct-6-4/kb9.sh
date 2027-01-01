. $(dirname $0)/lib6.sh
sleep 25
echo "== log"; n0 'grep -iE "eviction|summary stats|imagefs|cadvisor|filesystem|rootfs" /var/log/kubelet.log | cut -c1-420 | sed "s/^[A-Z][0-9]* [0-9:.]* *[0-9]* //" | sort | uniq -c | sort -rn | head -20'
echo "== summary"; kubectl get --raw /api/v1/nodes/node-0/proxy/stats/summary 2>&1 | head -c 1800
echo; echo "== configz"; kubectl get --raw /api/v1/nodes/node-0/proxy/configz 2>&1 | grep -o '"eviction[^}]*}' | head
echo "== mount"; n0 'df -h / /var/lib/containerd /var/lib/kubelet; mount | head -20; cat /sys/fs/cgroup/memory.stat 2>&1 | head -2; ls /sys/fs/cgroup | head -40'
echo DU
