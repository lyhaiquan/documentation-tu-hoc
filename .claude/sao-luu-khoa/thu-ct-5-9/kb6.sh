# etcd TRỐNG, đo tiếp: số revision, pod mới có chạy không, khởi động lại kubelet và kube-proxy thì sao
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-9/lib.sh
rev(){ etcdctl endpoint status -w json | grep -o '"revision":[0-9]*' | cut -d: -f2; }
main(){
nen
NP=30080; moc
echo "revision của etcd trước khi mất: $(rev)"
dong
echo "== mat etcd, bat lai TRONG"
tat sched; tat kcm; tat api; tat etcd; rm -rf /tmp/hw/etcd-data; bat etcd; bat api; bat kcm; bat sched; moc; sleep 20
echo "revision của etcd mới: $(rev)"
dong
echo "== tao pod moi trong cum moi, gan vao node-0"
kubectl run moi --image=nginx:1.29-alpine --overrides='{"spec":{"nodeName":"node-0","terminationGracePeriodSeconds":2}}' 2>&1
sleep 20
echo "\$ kubectl get pods -o wide"; kubectl get pods -o wide 2>&1
dong
echo "== khoi dong lai kubelet"
n0 "/lab/bat.sh tat kubelet; /lab/bat.sh kubelet"; moc
for i in $(seq 8); do dong; sleep 4; [ $(( $(date +%s)-t0 )) -gt 45 ] && break; done
echo "== khoi dong lai kube-proxy"
n0 "pkill -x kube-proxy; sleep 1; /lab/bat.sh kube-proxy"; moc
for i in 1 2 3; do sleep 5; dong; done
echo "\$ kubectl get nodes,pods"; kubectl get nodes,pods 2>&1
echo "== log kubelet"
n0 "grep -E 'SyncLoop (REMOVE|ADD)|Killing|orphan' /var/log/kubelet.log | tail -n 10 | cut -c1-260"
}
main 2>&1 | che
