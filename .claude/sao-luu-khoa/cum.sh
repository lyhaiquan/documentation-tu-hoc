#!/bin/bash
# dùng: bash cum.sh <kich-ban.sh> [so_node]   Dựng cụm thử trong netns riêng, chạy kịch bản, rồi tắt và xóa hết.
KB=$(readlink -f "$1"); N=${2:-3}; HERE=$(dirname "$(readlink -f "$0")")
if [ -z "$TRONG" ]; then
  for i in $(seq 1200); do exec 9>/tmp/k8s-lab-0.lock; flock -n 9 && break; [ $i = 1200 ] && { echo "cụm đang bận quá lâu"; exit 9; }; sleep .5; done
  TRONG=1 exec unshare -Urnmpf --mount-proc --kill-child bash "$0" "$KB" "$N"
fi
export HOME=/tmp/k8s; mount -t tmpfs t /tmp; mkdir -p $HOME; LAB=$(getent passwd | awk -F: '$3>=1000&&$3<60000{print $6}' | while read h; do [ -d "$h/k8s-lab/bin" ] && echo "$h/k8s-lab/bin" && break; done)
export PATH=$LAB:$PATH; cd $HOME
ip link set lo up; ip link add d0 type dummy; ip addr add 192.0.2.10/24 dev d0; ip link set d0 up; ip route add default dev d0
T=$(openssl rand -hex 16); openssl genrsa -out sa.key 2048 2>/dev/null; openssl rsa -in sa.key -pubout -out sa.pub 2>/dev/null
echo "$T,quan-tri,1,\"system:masters\"" > tk.csv
etcd --data-dir $HOME/etcd --listen-client-urls http://127.0.0.1:2379 --advertise-client-urls http://127.0.0.1:2379 --listen-peer-urls http://127.0.0.1:2380 --initial-advertise-peer-urls http://127.0.0.1:2380 --initial-cluster default=http://127.0.0.1:2380 --unsafe-no-fsync >etcd.log 2>&1 &
kube-apiserver --etcd-servers=http://127.0.0.1:2379 --cert-dir=$HOME/pki --advertise-address=192.0.2.10 --bind-address=127.0.0.1 --secure-port=6443 --service-cluster-ip-range=10.96.0.0/16 --token-auth-file=tk.csv --authorization-mode=Node,RBAC --service-account-issuer=https://kubernetes.default.svc --service-account-key-file=sa.pub --service-account-signing-key-file=sa.key --allow-privileged=true $APISERVER_THEM >api.log 2>&1 &
export KUBECONFIG=$HOME/kubeconfig
kubectl config set-cluster thu --server=https://127.0.0.1:6443 --insecure-skip-tls-verify=true >/dev/null
kubectl config set-credentials quan-tri --token=$T >/dev/null
kubectl config set-context thu --cluster=thu --user=quan-tri >/dev/null; kubectl config use-context thu >/dev/null
for i in $(seq 80); do kubectl get --raw /readyz >/dev/null 2>&1 && break; sleep .5; done
kubectl get --raw /readyz >/dev/null 2>&1 || { echo "APISERVER KHÔNG LÊN"; tail -5 api.log; exit 1; }
kube-controller-manager --kubeconfig=$KUBECONFIG --service-account-private-key-file=sa.key --use-service-account-credentials=true --leader-elect=false --bind-address=127.0.0.1 --allocate-node-cidrs=true --cluster-cidr=10.244.0.0/16 $KCM_THEM >kcm.log 2>&1 &
kube-scheduler --kubeconfig=$KUBECONFIG --leader-elect=false --bind-address=127.0.0.1 >sched.log 2>&1 &
export COLUMNS=200
python3 $HERE/kubelet-gia.py https://127.0.0.1:6443 $T $N >kubelet-gia.log 2>&1 &
for i in $(seq 60); do kubectl get sa default >/dev/null 2>&1 && [ "$(kubectl get no --no-headers 2>/dev/null | grep -c ' Ready')" = "$N" ] && break; sleep .5; done
timeout -k 5 ${GIAY:-170} bash "$KB" 2>&1; ma=$?; [ $ma = 124 ] && echo "KỊCH BẢN QUÁ GIỜ, đã cắt"; exit $ma
