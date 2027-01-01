#!/bin/bash
# dùng: bash cum-that.sh <kich-ban.sh>     Cụm kiểu Hard Way: control plane thật (server) + worker thật trong máy ảo (node-0, node-1).
# Biến: NUT=0|1|2 số máy ảo (mặc định 2) · CP=0 không bật control plane · NODE=0 máy ảo lên nhưng không bật containerd/kubelet/kube-proxy
#       CNI=0 không đặt file CNI · ROUTE=0 không thêm route pod giữa các máy · RAM=MB mỗi máy (900) · GIAY=trần kịch bản (170)
KB=$(readlink -f "$1"); export HERE=$(dirname "$(readlink -f "$0")") NUT=${NUT:-2} CP=${CP:-1} NODE=${NODE:-1} CNI=${CNI:-1} ROUTE=${ROUTE:-1}
if [ -z "$TRONG" ]; then
  for i in $(seq 1200); do exec 9>/tmp/k8s-lab-0.lock; flock -n 9 && break; [ $i = 1200 ] && { echo "cụm đang bận quá lâu"; exit 9; }; sleep .5; done
  TRONG=1 exec unshare -Urnmpf --mount-proc --kill-child bash "$0" "$KB"
fi
L=$(getent passwd | awk -F: '$3>=1000&&$3<60000{print $6}' | while read h; do [ -d "$h/k8s-lab/bin" ] && echo "$h/k8s-lab" && break; done); G=$L/goc
mkdir -p $L/tam; rm -rf $L/tam/*; mount -t tmpfs t /tmp; export HOME=/tmp/hw; mkdir -p $HOME/{bin,co,log}; cp $HERE/cong-cu/* $HOME/bin/; sed -i 's/\r$//' $HOME/bin/*; chmod +x $HOME/bin/*
ln -s $L/node/crictl $L/cni $HOME/ 2>/dev/null; export PATH=$HOME/bin:$L/bin:$G/usr/sbin:$G/usr/bin:$PATH LD_LIBRARY_PATH=$G/usr/lib/x86_64-linux-gnu QEMU_MODULE_DIR=$G/usr/lib/x86_64-linux-gnu/qemu; cd $HOME
echo server > /tmp/hn; printf '127.0.0.1 localhost\n192.168.50.1 server server.kubernetes.local\n192.168.50.20 node-0\n192.168.50.21 node-1\n' > /tmp/hosts; mount --bind /tmp/hosts /etc/hosts
unshare -u true 2>/dev/null; ip link set lo up; ip link add br0 type bridge; ip addr add 192.168.50.1/24 dev br0; ip link set br0 up; ip route add default dev br0; echo 1 > /proc/sys/net/ipv4/ip_forward
for i in $(seq 0 $((NUT-1))); do
  ip tuntap add tap$i mode tap; ip link set tap$i master br0 up
  TMPDIR=$L/tam qemu-system-x86_64 -L $G/usr/share/seabios -L $G/usr/share/qemu -accel tcg,thread=multi -cpu max -smp 3 -m ${RAM:-900} -display none -serial file:$HOME/log/node-$i.console -monitor none -no-reboot \
   -kernel $G/boot/vmlinuz-* -drive file=$L/node.ext4,format=raw,if=virtio,snapshot=on -netdev tap,id=n,ifname=tap$i,script=no,downscript=no -device virtio-net-pci,netdev=n,mac=52:54:00:00:00:2$i,romfile= \
   -append "root=/dev/vda rw console=ttyS0 quiet loglevel=4 panic=-1 net.ifnames=0 init=/init TEN=node-$i IP=192.168.50.2$i" </dev/null >/dev/null 2>$HOME/log/qemu-$i.err &
done
tao-chung-chi
export KUBECONFIG=$HOME/admin.kubeconfig COLUMNS=200
[ $CP = 1 ] && { bat etcd; bat api; bat kcm; bat sched; kubectl apply -f $HOME/rbac-kubelet.yaml >/dev/null; }
for i in $(seq 0 $((NUT-1))); do (dung-node node-$i) & c="$c $!"; done; wait $c
[ $NODE$CP = 11 ] && [ $CNI = 1 ] && [ $NUT -gt 0 ] && for i in $(seq 100); do [ "$(kubectl get no --no-headers 2>/dev/null | grep -c ' Ready')" = $NUT ] && break; sleep .5; done
echo "[cụm lên sau ${SECONDS}s]" >&2
timeout -k 5 ${GIAY:-170} bash "$KB" 2>&1; ma=$?; [ $ma = 124 ] && echo "KỊCH BẢN QUÁ GIỜ, đã cắt"; rm -rf $L/tam/*; exit $ma
