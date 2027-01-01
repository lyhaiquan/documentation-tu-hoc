# mất etcd, bật lại bằng kho TRỐNG
. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-9/lib.sh
main(){
nen
kubectl create secret generic db --from-literal=pw=gia-tri-thu >/dev/null
echo "== truoc"
echo "\$ kubectl get nodes,deploy,svc,pods"; kubectl get nodes,deploy,svc,pods
echo "id container tran: $(idc tran)"
moc; dong
echo "== pha A: server mất đĩa: tắt scheduler, controller-manager, API server, etcd"
tat sched; tat kcm; tat api; tat etcd; moc
for i in 1 2 3 4; do dong; sleep 4; done
echo "\$ kubectl get pods"; kubectl get pods --request-timeout=3s 2>&1 | tail -n 1
echo "== pha B: xóa etcd-data, bật lại mọi thứ với kho trống"
rm -rf /tmp/hw/etcd-data
bat etcd; bat api; moc; bat kcm; bat sched
for i in $(seq 14); do dong; sleep 3; [ $(( $(date +%s)-t0 )) -gt 75 ] && break; done
echo "== sau"
echo "\$ kubectl get nodes"; kubectl get nodes 2>&1
echo "\$ kubectl get deploy,svc,pods,secret"; kubectl get deploy,svc,pods,secret 2>&1
echo "== log kubelet"
n0 "grep -E 'SyncLoop (REMOVE|DELETE)|Killing container|not found|Unable to register|Successfully registered' /var/log/kubelet.log | tail -n 40 | cut -c1-330"
echo "== log kube-proxy"
n0 "tail -n 8 /var/log/kube-proxy.log | cut -c1-250"
echo "== khoi dong lai kubelet"
n0 "/lab/bat.sh tat kubelet; /lab/bat.sh kubelet"; sleep 15
echo "\$ kubectl get nodes"; kubectl get nodes 2>&1
}
main 2>&1 | che
