# ba "máy": mỗi máy etcd (TLS hai chiều) + API server + controller-manager + scheduler; một LB đứng trước
D=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-9
che(){ sed -u "s/$(hostname)/server/g"; }
main(){
tat sched; tat kcm; tat api; tat etcd
openssl req -x509 -newkey rsa:2048 -nodes -keyout etcd-ca.key -out etcd-ca.crt -days 30 -subj /CN=etcd-ca 2>/dev/null
eky(){ openssl req -newkey rsa:2048 -nodes -keyout $1.key -out $1.csr -subj /CN=$1 2>/dev/null
  printf 'extendedKeyUsage=serverAuth,clientAuth\nsubjectAltName=IP:127.0.0.1\n' > $1.ext
  openssl x509 -req -in $1.csr -CA etcd-ca.crt -CAkey etcd-ca.key -CAcreateserial -days 30 -extfile $1.ext -out $1.crt 2>/dev/null; }
for i in 1 2 3; do eky etcd$i; done; eky apiserver-etcd
CL="etcd1=https://127.0.0.1:2481,etcd2=https://127.0.0.1:2482,etcd3=https://127.0.0.1:2483"
EP=https://127.0.0.1:2471,https://127.0.0.1:2472,https://127.0.0.1:2473
E="etcdctl --cacert=etcd-ca.crt --cert=apiserver-etcd.crt --key=apiserver-etcd.key --command-timeout=3s"
declare -A P
etcd_(){ etcd --name=etcd$1 --data-dir=$HOME/e$1 --listen-client-urls=https://127.0.0.1:247$1 --advertise-client-urls=https://127.0.0.1:247$1 \
  --listen-peer-urls=https://127.0.0.1:248$1 --initial-advertise-peer-urls=https://127.0.0.1:248$1 --initial-cluster=$CL --initial-cluster-state=new \
  --client-cert-auth --trusted-ca-file=etcd-ca.crt --cert-file=etcd$1.crt --key-file=etcd$1.key \
  --peer-client-cert-auth --peer-trusted-ca-file=etcd-ca.crt --peer-cert-file=etcd$1.crt --peer-key-file=etcd$1.key --unsafe-no-fsync >log/e$1.log 2>&1 & P[e$1]=$!; }
for i in 1 2 3; do etcd_ $i; done
for i in $(seq 40); do $E --endpoints=$EP endpoint health >/dev/null 2>&1 && break; sleep .5; done
echo "== etcd ba ban, TLS hai chieu"
echo "\$ etcdctl --cacert=etcd-ca.crt endpoint health    # không đưa chứng chỉ client"
etcdctl --cacert=etcd-ca.crt --endpoints=https://127.0.0.1:2471 --command-timeout=3s endpoint health 2>&1 | grep -v '^{' | head -n 3
echo "-- log etcd1:"; grep -m1 -o 'tls: client didn[^"]*' log/e1.log
echo "\$ etcdctl … endpoint status -w table"
$E --endpoints=$EP endpoint status -w table 2>&1
grep -v "^--etcd-servers" co/api > co/api-ha; mapfile -t C < co/api-ha
for i in 1 2 3; do
  kube-apiserver "${C[@]}" --secure-port=645$i --etcd-servers=$EP --etcd-cafile=$HOME/etcd-ca.crt --etcd-certfile=$HOME/apiserver-etcd.crt --etcd-keyfile=$HOME/apiserver-etcd.key >log/a$i.log 2>&1 & P[a$i]=$!
  [ $i = 1 ] && for k in $(seq 80); do kubectl --server=https://127.0.0.1:6451 get --raw /readyz >/dev/null 2>&1 && break; sleep .5; done
done
python3 $D/lb.py >log/lb.log 2>&1 & P[lb]=$!
kubectl --server=https://127.0.0.1:6451 get --raw /readyz >/dev/null 2>&1 || { echo "API 1 KHÔNG LÊN"; tail -n 15 log/a1.log | cut -c1-300; exit 1; }
for i in 1 2 3; do for k in $(seq 80); do kubectl --server=https://127.0.0.1:645$i get --raw /readyz >/dev/null 2>&1 && break; sleep .5; done; done
mapfile -t M < co/kcm; mapfile -t S < co/sched
for i in 1 2 3; do
  kube-controller-manager "${M[@]}" --leader-elect=true --secure-port=1026$i >log/m$i.log 2>&1 & P[m$i]=$!
  kube-scheduler "${S[@]}" --leader-elect=true --secure-port=1027$i >log/s$i.log 2>&1 & P[s$i]=$!
done
for k in $(seq 40); do kubectl get lease -n kube-system kube-scheduler >/dev/null 2>&1 && kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
echo "== ba API server sau mot LB"
echo "\$ kubectl get lease -n kube-system -l apiserver.kubernetes.io/identity=kube-apiserver"
kubectl get lease -n kube-system -l apiserver.kubernetes.io/identity=kube-apiserver 2>&1
echo "\$ kubectl get endpointslice kubernetes"; kubectl get endpointslice kubernetes 2>&1
goi(){ ok=0; loi=0; for k in $(seq 30); do if kubectl get ns default --request-timeout=4s >/dev/null 2>&1; then ok=$((ok+1)); else loi=$((loi+1)); fi; done; echo "30 lần kubectl get: đạt $ok, lỗi $loi"; }
echo "cả ba API server sống: $(goi)"
may(){ for i in 1 2 3; do grep -qi 'successfully acquired lease' log/$1$i.log && kill -0 ${P[$1$i]} 2>/dev/null && printf 'máy %s ' $i; done; }
echo "controller-manager đang làm: $(may m)| scheduler đang làm: $(may s)"
m=$(may m | grep -o '[0-9]' | head -n 1)
echo "== mat mot may: may $m (etcd, API server, controller-manager, scheduler)"
t0=$(date +%s); kill -9 ${P[e$m]} ${P[a$m]} ${P[m$m]} ${P[s$m]}
echo "$(goi)"
echo "\$ kubectl create deployment sau-khi-mat --image=nginx:1.29-alpine"
kubectl create deployment sau-khi-mat --image=nginx:1.29-alpine --request-timeout=8s 2>&1
for k in $(seq 60); do [ -n "$(kubectl get rs -l app=sau-khi-mat -o name --request-timeout=4s 2>/dev/null)" ] && break; sleep 1; done
echo "ReplicaSet xuất hiện sau $(( $(date +%s)-t0 ))s kể từ lúc giết"
echo "\$ kubectl get rs,pods -l app=sau-khi-mat"; kubectl get rs,pods -l app=sau-khi-mat 2>&1
echo "\$ etcdctl … endpoint health"; $E --endpoints=$EP endpoint health 2>&1 | grep -v '^{'
n=1; [ $m = 1 ] && n=2
echo "== mat them may $n"
kill -9 ${P[e$n]} ${P[a$n]} ${P[m$n]} ${P[s$n]}; sleep 2
echo "\$ kubectl create configmap thu"; timeout 30 kubectl create configmap thu --request-timeout=15s 2>&1
echo "\$ kubectl get configmap kube-root-ca.crt"; timeout 30 kubectl get configmap kube-root-ca.crt --request-timeout=15s 2>&1
echo "\$ kubectl get deploy"; timeout 30 kubectl get deploy --request-timeout=15s 2>&1
echo "\$ kubectl get --raw /readyz"; timeout 30 kubectl get --raw /readyz --request-timeout=10s 2>&1 | grep -v '\[+\]' | head -n 6
for x in "${!P[@]}"; do kill -9 ${P[$x]} 2>/dev/null; done; wait 2>/dev/null
}
main 2>&1 | che
