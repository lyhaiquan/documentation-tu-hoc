#!/bin/bash
# Dựng đĩa gốc của máy ảo worker: ~/k8s-lab/node.ext4 (chạy một lần)
set -e; export L=$HOME/k8s-lab; G=$L/goc; H=$(dirname "$(readlink -f "$0")"); R=$(mktemp -d $L/r.XXXX); trap 'rm -rf "$R"' EXIT
mkdir -p $R/{proc,sys,dev,run,tmp,root,lab,www/cgi-bin,etc/cni/net.d,etc/containerd,opt/cni/bin,var/lib/kubelet,var/lib/kube-proxy,var/lib/kubernetes,var/log,var/run,usr/{bin,sbin,lib,lib64,local/bin}}
ln -s usr/bin $R/bin; ln -s usr/sbin $R/sbin; ln -s usr/lib $R/lib; ln -s usr/lib64 $R/lib64; rmdir $R/var/run; ln -s ../run $R/var/run
cp -r $G/lib/modules $R/usr/lib/; cp $G/usr/bin/busybox $R/usr/bin/
cp $L/node/{kubelet,kube-proxy,containerd,containerd-shim-runc-v2,ctr,crictl,runc} $R/usr/local/bin/; cp $L/cni/* $R/opt/cni/bin/
export LD_LIBRARY_PATH=$G/usr/lib/x86_64-linux-gnu
chep(){ cp -L "$1" $R$2; ldd "$1" 2>/dev/null | grep -oE '/[^ ]+' | grep '\.so' | while read l; do d=/usr/lib/x86_64-linux-gnu; [ "${l%/*}" = /lib64 ] && d=/usr/lib64; mkdir -p $R$d; cp -Lu $l $R$d/; done; }
for b in pgrep pkill bash mount umount findmnt ss ps strace curl openssl nsenter lsns stat; do chep $(which $b) /usr/bin/; done
for b in ip bridge modprobe depmod sysctl tcpdump losetup; do chep $(which $b) /usr/sbin/; done
chep $G/usr/sbin/nft /usr/sbin/; chep $G/usr/sbin/conntrack /usr/sbin/; chep $G/usr/sbin/xtables-nft-multi /usr/sbin/; chep $L/node/kubelet /tmp/ ; rm $R/tmp/kubelet
cp -r $G/usr/lib/x86_64-linux-gnu/xtables $R/usr/lib/x86_64-linux-gnu/ 2>/dev/null || true
for n in iptables iptables-save iptables-restore ip6tables ip6tables-save ip6tables-restore; do ln -s xtables-nft-multi $R/usr/sbin/$n; done
echo 'root:x:0:0::/root:/bin/bash' > $R/etc/passwd; echo 'root:x:0:' > $R/etc/group; echo 'nameserver 10.32.0.10' > $R/etc/resolv.conf; echo 'hosts: files dns' > $R/etc/nsswitch.conf
cp $L/image/*.tar $R/lab/; cp $H/trong-may/* $R/lab/; mv $R/lab/init $R/init; mv $R/lab/x $R/www/cgi-bin/x; mv $R/lab/config.toml $R/etc/containerd/; chmod +x $R/init $R/www/cgi-bin/x $R/lab/*.sh
depmod -b $R 6.8.0-163-generic || depmod -b $R $(ls $R/usr/lib/modules); rm -f $L/node.ext4; truncate -s 2500M $L/node.ext4; unshare -Ur mkfs.ext4 -q -d $R $L/node.ext4
# khởi động một lần để nạp sẵn image
export QEMU_MODULE_DIR=$G/usr/lib/x86_64-linux-gnu/qemu
timeout 110 $G/usr/bin/qemu-system-x86_64 -L $G/usr/share/seabios -L $G/usr/share/qemu -accel tcg,thread=multi -cpu max -smp 4 -m 1500 -nic none -display none -serial stdio -monitor none -no-reboot \
 -kernel $G/boot/vmlinuz-* -drive file=$L/node.ext4,format=raw,if=virtio -append "root=/dev/vda rw console=ttyS0 quiet loglevel=4 panic=-1 init=/init TEN=nap NAP=1" </dev/null | tr -d '\r' | tail -15
du -h $L/node.ext4 | cut -f1
