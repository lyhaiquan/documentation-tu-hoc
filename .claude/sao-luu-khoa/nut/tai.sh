#!/bin/bash
# Tải đồ dựng node thật cho Phần 5 vào ~/k8s-lab, đối chiếu mã băm. Không cài gì vào hệ thống.
set -e
L=$HOME/k8s-lab; mkdir -p $L/{bin,node,cni,goc,tai/deb,image,apt/lists/partial,apt/cache/archives/partial}; cd $L/tai
V=v1.37.4
for b in kubelet kube-proxy; do
  [ -x $L/node/$b ] || { curl -fsSO https://dl.k8s.io/release/$V/bin/linux/amd64/$b; echo "$(curl -fsS https://dl.k8s.io/release/$V/bin/linux/amd64/$b.sha256)  $b" | sha256sum -c -; install -m755 $b $L/node/$b; rm $b; }; done
G=https://github.com
f=containerd-static-2.4.4-linux-amd64.tar.gz; [ -x $L/node/containerd ] || { curl -fsSLO $G/containerd/containerd/releases/download/v2.4.4/$f; curl -fsSL $G/containerd/containerd/releases/download/v2.4.4/$f.sha256sum | sha256sum -c -; mkdir -p cd && tar xzf $f -C cd && cp cd/bin/* $L/node/; rm -r cd $f; }
[ -x $L/node/runc ] || { curl -fsSLo runc.amd64 $G/opencontainers/runc/releases/download/v1.5.4/runc.amd64; curl -fsSL $G/opencontainers/runc/releases/download/v1.5.4/runc.sha256sum | grep ' runc.amd64$' | sha256sum -c -; install -m755 runc.amd64 $L/node/runc; rm runc.amd64; }
f=cni-plugins-linux-amd64-v1.9.1.tgz; [ -x $L/cni/bridge ] || { curl -fsSLO $G/containernetworking/plugins/releases/download/v1.9.1/$f; curl -fsSL $G/containernetworking/plugins/releases/download/v1.9.1/$f.sha256 | sha256sum -c -; tar xzf $f -C $L/cni; rm $f; }
f=crictl-v1.37.0-linux-amd64.tar.gz; [ -x $L/node/crictl ] || { curl -fsSLO $G/kubernetes-sigs/cri-tools/releases/download/v1.37.0/$f; echo "$(curl -fsSL $G/kubernetes-sigs/cri-tools/releases/download/v1.37.0/$f.sha256 | awk '{print $1}')  $f" | sha256sum -c -; tar xzf $f -C $L/node; rm $f; }
ls $L/node $L/cni | tr '\n' ' '; echo
cd deb; A="-o Dir::State::lists=$L/apt/lists -o Dir::Cache=$L/apt/cache -o Debug::NoLocking=1"
apt-get $A update 2>&1 | grep -E "^(E|W|Err)" | head -5 || true
KV=$(apt-cache $A depends linux-image-virtual | awk '/Depends: linux-image-[0-9]/{print $2}'); echo "kernel $KV"
apt-get $A install --no-install-recommends --print-uris -y qemu-system-x86 busybox-static cpio nftables iptables conntrack $KV 2>/dev/null | grep "^'" | tr -d "'" > ds.txt
awk '{s+=$3} END {print NR" goi, "s/1e6" MB"}' ds.txt
awk '{print $1, $2}' ds.txt | xargs -P 6 -n 2 sh -c '[ -s "$1" ] || curl -fsS -o "$1" "$0"'
awk '{split($4,a,":"); print tolower(a[1]), a[2], $2}' ds.txt | while read k h f; do c=$(${k,,}sum "$f"); [ "${c%% *}" = "$h" ] || { echo "SAI MA BAM $f"; exit 1; }; done
echo "ma bam deb khop"; for f in *.deb; do dpkg -x "$f" $L/goc; done; rm *.deb
ls $L/goc/boot; du -sh $L
