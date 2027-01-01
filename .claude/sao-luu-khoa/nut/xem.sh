L=~/k8s-lab; ls -la /dev/net/tun; ldd $L/node/kubelet $L/node/kube-proxy $L/node/containerd $L/node/runc 2>&1 | grep -v "^/" | head -20
KC=$L/goc/boot/config-*; grep -E "CONFIG_(VIRTIO_NET|DEVTMPFS_MOUNT|MEMCG|PSI|IKCONFIG|NF_CONNTRACK|TUN|VXLAN|IP_NF_IPTABLES|NFT_COMPAT)=" $KC | tr '\n' ' '
for a in httpd nc telnetd udhcpc nsenter; do $L/goc/usr/bin/busybox --list 2>/dev/null | grep -x $a; done; $L/goc/bin/busybox --list 2>/dev/null | grep -xE "httpd|nc"; find $L/goc -name "busybox" -o -name nft -o -name "xtables-nft-multi" -o -name qemu-system-x86_64 -o -name conntrack -type f| sed "s#$HOME##"
which mkfs.ext4 depmod modprobe zstd bash ip mount ss tcpdump strace curl openssl iptables | tr '\n' ' '
