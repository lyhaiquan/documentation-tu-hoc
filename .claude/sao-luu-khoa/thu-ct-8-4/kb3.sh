. $(dirname $0)/lib6.sh
sed -n '/^cfg()/,/cấu hình:/p' $(dirname $0)/kb1.sh > c.sh; . ./c.sh
cfg k1; kubectl create secret generic lac --from-literal=mk=x >/dev/null; kubectl create configmap thuong --from-literal=a=1 >/dev/null
echo "== đánh mất k1"; CHO=12; export CHO; cfg k3 >/dev/null 2>&1; echo "readyz: $(kubectl get --raw /readyz 2>&1 | grep -v '\[+\]' | head -4)"; echo "-- việc khác"; kubectl get cm thuong 2>&1; echo "-- xóa"; kubectl delete secret lac 2>&1; echo "-- namespace"; kubectl create ns tam >/dev/null; kubectl -n tam get sa 2>&1 | head -3
echo "== chỉ cần đưa k1 lại"; cfg k3 k1 | tail -1; kubectl get secret lac 2>&1; kubectl get --raw /readyz; echo
