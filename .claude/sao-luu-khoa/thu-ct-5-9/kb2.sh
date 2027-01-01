# khôi phục thẳng từ bản chụp (có --bump-revision --mark-compacted)
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-9/lib.sh
rv(){ kubectl get deploy web -o jsonpath='{.metadata.resourceVersion}'; }
main(){
nen
echo "== truoc khi chup"
echo "\$ kubectl get pods"; kubectl get pods
idw=$(idc tran); echo "id container tran: $idw"
echo "== chup"
echo "\$ etcdctl snapshot save sao-luu.db"; etcdctl snapshot save sao-luu.db 2>&1 | tail -n 3
echo "\$ etcdutl snapshot status sao-luu.db -w table"; etcdutl snapshot status sao-luu.db -w table 2>&1
echo "RV deploy/web luc chup: $(rv)"
echo "== sau khi chup: tao pod sau, xoa pod tran"
kubectl run sau --image=nginx:1.29-alpine --overrides='{"spec":{"terminationGracePeriodSeconds":2}}'
kubectl wait pod/sau --for=condition=Ready --timeout=60s
kubectl delete pod tran --timeout=60s
kubectl scale deploy web --replicas=3; kubectl rollout status deploy/web --timeout=60s | tail -n 1
echo "\$ kubectl get pods"; kubectl get pods
echo "id container sau: $(idc sau)"
RV1=$(rv); echo "RV deploy/web truoc khi mat: $RV1"
echo "== server mat: tat control plane va etcd"
moc; tat sched; tat kcm; tat api; tat etcd
echo "\$ etcdutl snapshot restore sao-luu.db --bump-revision 1000000000 --mark-compacted"
etcdutl snapshot restore sao-luu.db --data-dir $HOME/etcd-moi --name controller --initial-cluster controller=http://127.0.0.1:2380 --initial-advertise-peer-urls http://127.0.0.1:2380 --bump-revision 1000000000 --mark-compacted 2>&1 | grep -E 'restoring|restored|bump|compact|added' | sed 's/"ts":"[^"]*",//' | cut -c1-200
sed -i "s|^--data-dir=.*|--data-dir=$HOME/etcd-moi|" co/etcd
bat etcd; bat api; moc; bat kcm; bat sched
echo "== sau khi khoi phuc"
for i in $(seq 12); do dong; sleep 3; [ $(( $(date +%s)-t0 )) -gt 40 ] && break; done
echo "\$ kubectl get nodes"; kubectl get nodes
echo "\$ kubectl get pods"; kubectl get pods
echo "id container tran: $(idc tran)   (truoc: $idw)"
echo "id container sau : $(idc sau)"
echo "RV deploy/web sau khoi phuc: $(rv)"
kubectl create cm moi >/dev/null; echo "RV cua object moi tao: $(kubectl get cm moi -o jsonpath='{.metadata.resourceVersion}')"
echo "== log kubelet"
n0 "grep -E 'SyncLoop (REMOVE|DELETE|ADD)|Killing container|too old resource|compacted' /var/log/kubelet.log | tail -n 14 | cut -c1-330"
}
main 2>&1 | che
