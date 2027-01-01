set -e
mkdir -p ~/k8s-lab/bin ~/k8s-lab/tai; cd ~/k8s-lab/tai
V=$(curl -sL https://dl.k8s.io/release/stable-1.37.txt); echo "k8s $V"; [ -n "$V" ]
for b in kube-apiserver kube-controller-manager kube-scheduler kubectl; do
 ( curl -sfL -o $b https://dl.k8s.io/release/$V/bin/linux/amd64/$b; s=$(curl -sfL https://dl.k8s.io/release/$V/bin/linux/amd64/$b.sha256); echo "$s  $b" | sha256sum -c ) & done
E=v3.6.5; f=etcd-$E-linux-amd64.tar.gz
( curl -sfL -O https://github.com/etcd-io/etcd/releases/download/$E/$f; curl -sfL https://github.com/etcd-io/etcd/releases/download/$E/SHA256SUMS | grep " $f$" | sha256sum -c ) &
wait
tar xzf $f --strip-components=1 etcd-$E-linux-amd64/etcd etcd-$E-linux-amd64/etcdctl
mv kube* etcd etcdctl ../bin/; chmod +x ../bin/*; ls -la ../bin; ../bin/kube-apiserver --version; ../bin/etcd --version | head -1
which openssl
