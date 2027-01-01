# khôi phục KHÔNG bump revision: kubelet có biết pod tạo sau bản chụp đã biến mất không
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-9/lib.sh
rev(){ etcdctl endpoint status -w json | grep -o '"revision":[0-9]*' | cut -d: -f2; }
main(){
nen
echo "== chup"
etcdctl snapshot save sao-luu.db >/dev/null 2>&1; echo "revision lúc chụp: $(rev)"
kubectl run sau --image=nginx:1.29-alpine --overrides='{"spec":{"terminationGracePeriodSeconds":2}}'
kubectl wait pod/sau --for=condition=Ready --timeout=60s
for i in $(seq 60); do kubectl create cm x$i >/dev/null; done
echo "revision ngay trước khi mất: $(rev)"
echo "== khoi phuc khong bump"
tat sched; tat kcm; tat api; tat etcd
etcdutl snapshot restore sao-luu.db --data-dir $HOME/etcd-moi --name controller --initial-cluster controller=http://127.0.0.1:2380 --initial-advertise-peer-urls http://127.0.0.1:2380 >log/r.log 2>&1 || cat log/r.log
sed -i "s|^--data-dir=.*|--data-dir=$HOME/etcd-moi|" co/etcd
bat etcd; bat api; bat kcm; bat sched; moc
echo "revision sau khi khôi phục: $(rev)"
for i in $(seq 8); do dong; sleep 4; [ $(( $(date +%s)-t0 )) -gt 40 ] && break; done
echo "\$ kubectl get pods"; kubectl get pods
}
main 2>&1 | che
