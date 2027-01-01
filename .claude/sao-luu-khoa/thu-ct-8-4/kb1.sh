. $(dirname $0)/lib6.sh
cfg(){ { echo 'kind: EncryptionConfiguration
apiVersion: apiserver.config.k8s.io/v1
resources: [ { resources: [ secrets ], providers: ['; for k in "$@"; do case $k in khong) echo ' { identity: {} },';; *) echo " { aescbc: { keys: [ { name: $k, secret: $(printf '%-32s' khoa-$k | tr ' ' x | base64) } ] } },";; esac; done; echo '] } ]'; } > $HOME/encryption-config.yaml; tat api; bat api || tail -3 $HOME/log/api.log; echo "[cấu hình: $*]"; }
doc(){ etcdctl get /registry/secrets/default/$1 --print-value-only | tr -c '[:print:]' '.' | cut -c1-${2:-90}; }
dau(){ for s in $(kubectl get secrets -o name 2>/dev/null | cut -d/ -f2); do :; done; for s in $*; do printf '%-6s %s\n' $s "$(etcdctl get /registry/secrets/default/$s --print-value-only | head -c 30 | tr -c '[:print:]' '.')"; done; }
cfg khong; kubectl create secret generic db --from-literal=mk=mat-khau-that >/dev/null; echo "== 1 base64"; kubectl get secret db -o jsonpath='{.data.mk}'; echo; kubectl get secret db -o jsonpath='{.data.mk}' | base64 -d; echo; echo "-- etcd"; doc db 260; etcdctl get /registry/secrets/default/db --print-value-only | grep -a -o mat-khau-that; grep -c -a -r mat-khau-that $HOME/etcd* /var/lib/etcd* 2>/dev/null | grep -v ':0' | head -3
echo "== 2 bật mã hóa"; cfg k1 khong; kubectl create secret generic moi --from-literal=mk=x >/dev/null; dau db moi; echo "-- ghi lại tất cả"; kubectl get secrets -A -o json | kubectl replace -f - 2>&1; dau db moi
echo "== 3 xoay khóa"; cfg k1 k2 khong; kubectl create secret generic a --from-literal=mk=x >/dev/null; echo "-- khóa mới đứng sau"; dau db a; cfg k2 k1 khong; kubectl create secret generic b --from-literal=mk=x >/dev/null; echo "-- khóa mới đứng đầu"; dau db moi a b; kubectl get secret db -o jsonpath='{.data.mk}' | base64 -d; echo
echo "== 4 bỏ khóa cũ quá sớm"; cfg k2; kubectl get secret b -o name 2>&1; kubectl get secret db 2>&1; echo "-- liệt kê"; kubectl get secrets 2>&1
echo "== 5 làm đúng"; cfg k2 k1 khong; kubectl get secrets -A -o json | kubectl replace -f - >/dev/null 2>&1; dau db moi a b; cfg k2; kubectl get secrets 2>&1
echo "== 6 xóa Secret hỏng khóa"; kubectl create secret generic lac --from-literal=mk=x >/dev/null; cfg k3 ; kubectl delete secret lac 2>&1; kubectl get --raw '/readyz?verbose' 2>&1 | grep -v ok | head -4
