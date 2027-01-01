. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base; kubectl create secret generic mau0 --from-literal=k=v >/dev/null
P=$(pod 0)
echo "== phá: chặn 10250 trên node-0"
n0 iptables -I INPUT -p tcp --dport 10250 -j DROP
(s=$SECONDS; o=$(timeout 100 kubectl logs $P --tail=1 2>&1); echo "\$ kubectl logs $P --tail=1"; echo "$o"; echo "[mã $?, mất $((SECONDS-s)) s]") >a1 &
(s=$SECONDS; o=$(timeout 100 kubectl exec $P -- hostname 2>&1); echo "\$ kubectl exec $P -- hostname"; echo "$o"; echo "[mất $((SECONDS-s)) s]") >a2 &
(timeout 90 kubectl port-forward pod/$P 18000:80 >pf0 2>&1 & for j in $(seq 40); do grep -q Forwarding pf0 && break; sleep .5; done; s=$SECONDS; c=$(curl -s -m 80 -o /dev/null -w '%{http_code}' localhost:18000); echo "\$ kubectl port-forward pod/$P 18000:80  rồi  curl localhost:18000"; echo "curl: mã HTTP $c [mất $((SECONDS-s)) s]"; sleep 2; cat pf0) >a3 &
wait; cat a1 a2 a3; pkill -f 'port-forward pod/' 2>/dev/null
p kubectl get nodes
n0 iptables -D INPUT -p tcp --dport 10250 -j DROP
p sh -c "kubectl exec $P -- hostname"
echo "== phá: bỏ encryption config: API server có sẵn sàng không"
cp co/api api.goc; tat api; sed -i '/--encryption-provider-config/d' co/api; CHO=40 bat api; echo "bat api: mã $?"
p sh -c "kubectl get --raw '/readyz?verbose' 2>&1 | grep -v '\[+\]' | head -n 12 | cut -c1-200"
p sh -c "kubectl get --raw /livez 2>&1; echo"
p sh -c "grep -m 2 'not transformable' log/api.log | cut -c1-260"
p kubectl get pods
cp api.goc co/api; tat api; bat api; echo "bat api: mã $?"
p sh -c "kubectl get --raw /readyz; echo"
echo "== tắt scheduler: Event của pod"
tat sched
kubectl create deployment cho --image=nginx:1.29-alpine >/dev/null; sleep 20
p kubectl get pods -l app=cho
p sh -c 'kubectl get events --field-selector involvedObject.kind=Pod | grep -c cho-'
bat sched
