# bản chụp đem sang "máy mới": khóa mã hóa khác, có và không bump revision
che(){ sed -u "s/$(hostname)/server/g"; }
main(){
ET="--name controller --initial-cluster controller=http://127.0.0.1:2380 --initial-advertise-peer-urls http://127.0.0.1:2380"
# mỗi lần khôi phục vào một thư mục mới (kp1, kp2), không xóa gì
khoiphuc(){ tat sched; tat kcm; tat api; tat etcd; etcdutl snapshot restore sao-luu.db --data-dir $HOME/$1 $ET $2 >log/restore-$1.log 2>&1 || cat log/restore-$1.log; sed -i "s|^--data-dir=.*|--data-dir=$HOME/$1|" co/etcd; bat etcd; bat api; }
rv(){ kubectl get cm c1 -o jsonpath='{.metadata.resourceVersion}'; }
kubectl create secret generic db --from-literal=pw=gia-tri-thu >/dev/null; kubectl create cm c1 --from-literal=k=v >/dev/null
etcdctl snapshot save sao-luu.db >/dev/null 2>&1; echo "RV cm/c1 lúc chụp: $(rv)"
for i in $(seq 40); do kubectl create cm x$i >/dev/null; done
kubectl annotate cm c1 lan=2 >/dev/null; CU=$(rv); echo "RV cm/c1 ngay trước khi mất: $CU"
cp encryption-config.yaml khoa-that.yaml
hoi(){ echo "\$ kubectl get --raw '…/configmaps?resourceVersion=$CU&resourceVersionMatch=NotOlderThan'"; timeout 20 kubectl get --raw "/api/v1/namespaces/default/configmaps?resourceVersion=$CU&resourceVersionMatch=NotOlderThan" 2>&1 | head -c 160; echo; }
xem(){ echo "\$ kubectl get --raw '…/configmaps?watch=1&resourceVersion=$CU'"; timeout 8 kubectl get --raw "/api/v1/namespaces/default/configmaps?watch=1&resourceVersion=$CU&timeoutSeconds=5" 2>&1 | head -n 2 | cut -c1-260; echo "(hết luồng)"; }
echo "== khoi phuc KHONG bump"
khoiphuc kp1 ""
kubectl create cm sau >/dev/null; echo "RV object mới tạo sau khôi phục: $(kubectl get cm sau -o jsonpath='{.metadata.resourceVersion}')"
hoi; xem
echo "== khoi phuc CO bump"
khoiphuc kp2 "--bump-revision 1000000000 --mark-compacted"
kubectl create cm sau >/dev/null; echo "RV object mới tạo sau khôi phục: $(kubectl get cm sau -o jsonpath='{.metadata.resourceVersion}')"
hoi; xem
echo "== may moi sinh khoa ma hoa moi"
sed -i "s|secret: [^ }]*|secret: $(head -c 32 /dev/urandom | base64 | tr '|' '_')|" encryption-config.yaml
tat api; bat api; echo "bat api trả mã $?"
echo "\$ kubectl get configmap c1"; kubectl get cm c1 2>&1
echo "\$ kubectl get secret db"; timeout 20 kubectl get secret db 2>&1 | head -c 250; echo
echo "\$ kubectl get secrets -A"; timeout 20 kubectl get secrets -A 2>&1 | head -c 250; echo
echo "== tra lai khoa cu"
cp khoa-that.yaml encryption-config.yaml; tat api; bat api
echo "\$ kubectl get secret db"; kubectl get secret db 2>&1
}
main 2>&1 | che
