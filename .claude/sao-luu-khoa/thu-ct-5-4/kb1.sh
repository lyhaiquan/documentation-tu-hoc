source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
echo "== 1. API server khi chưa có etcd"
do_api
echo "-- số dòng log: $(wc -l < log/api.log), trong đó dòng grpc 'createTransport failed': $(grep -c 'createTransport failed' log/api.log)"
echo "-- dòng đầu có chữ etcd / lỗi:"
grep -nE '^[EF][0-9]{4}|^Error|context deadline|connection refused' log/api.log | head -4 | cut -c1-260
echo "-- dòng cuối:"; tail -n 3 log/api.log | cut -c1-260
echo "-- dòng số của lỗi quyết định:"; grep -nE '^F|^Error|error creating storage|context deadline exceeded' log/api.log | cut -c1-300 | tail -n 4

echo "== 2. lặp kiểu Restart=on-failure, RestartSec=5 (3 vòng)"
mapfile -t c < co/api; t0=$(ms)
for v in 1 2 3; do echo "t=$(giay $t0)s  bật lần $v"; timeout 60 kube-apiserver "${c[@]}" >log/api.log 2>&1; ma=$?; echo "t=$(giay $t0)s  chết, mã $ma"; sleep 5; done

echo "== 3. bật etcd rồi API server"
t=$(ms); bat etcd; echo "etcd trả lời sau $(giay $t) s"
do_api
chay "kubectl get --raw /readyz?verbose | sed -n '1,9p;\$p'"
chay "kubectl get --raw /readyz?verbose | grep -c '^\[+\]'"
chay "kubectl get --raw /livez"; echo
chay "kubectl get componentstatuses"
chay "kubectl get ns"
echo "== 4. tắt etcd khi API server đang chạy"
tat etcd; for s in 1 5 15; do sleep $s; echo "sau thêm ${s}s: API $(song api) livez=$(anon /livez) readyz=$(anon /readyz)"; done
chay "curl -s --cacert ca.crt --cert admin.crt --key admin.key '$API/readyz?verbose' | grep -v '^\[+\]'"
chay "timeout 20 kubectl get ns --request-timeout=10s"
chay "timeout 20 kubectl create ns thu --request-timeout=10s"
bat etcd; for i in $(seq 60); do [ "$(anon /readyz)" = 200 ] && break; sleep .5; done; echo "bật lại etcd: readyz=$(anon /readyz), API $(song api), không khởi động lại"
