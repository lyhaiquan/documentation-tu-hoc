T=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-6
nut node-0 'cp /opt/cni/bin/bridge /lab/bridge-that'; gui node-0 $T/boc-treo.sh /opt/cni/bin/bridge; nut node-0 'chmod +x /opt/cni/bin/bridge'
pod(){ kubectl apply -f - >/dev/null <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 1
  containers: [ { name: c, image: "nginx:1.29-alpine" } ]
Y
}
echo "== một lời gọi treo"; pod treo; sleep 5; pod lanh; kubectl wait --for=condition=Ready pod/lanh --timeout=60s; sleep 10
echo '$ kubectl get pods'; kubectl get pods
echo '$ kubectl describe pod treo'; kubectl describe pod treo | sed -n '/^Events/,$p'
nut node-0 'echo "$ ps"; ps -eo pid,ppid,etime,args | grep -E "[s]leep 600|[o]pt/cni"; echo "$ cat /var/log/cni-treo"; cat /var/log/cni-treo'
echo "== treo khi đang giữ khóa sổ địa chỉ"
gui node-0 /usr/bin/flock /lab/flock
nut node-0 'chmod +x /lab/flock; setsid /lab/flock /var/lib/cni/networks/bridge/lock sleep 90 </dev/null >/dev/null 2>&1 & sleep 2; /lab/flock -n /var/lib/cni/networks/bridge/lock true && echo "khóa đang RẢNH" || echo "khóa đang bị giữ 90 giây"; ps -eo pid,args | grep "[s]leep 90"'
pod sau1; pod sau2; sleep 30; echo '$ kubectl get pods'; kubectl get pods
echo '$ kubectl describe pod sau1'; kubectl describe pod sau1 | sed -n '/^Events/,$p'
nut node-0 'echo "$ ps"; ps -eo pid,etime,args | grep -E "[o]pt/cni|[f]lock|/opt/cni/bin/[h]ost|^ *[0-9]+ +[0-9:]+ +[h]ost-local"'
echo "== nhả khóa"; nut node-0 'pkill -f "sleep 90"'; kubectl wait --for=condition=Ready pod/sau1 pod/sau2 --timeout=80s; kubectl get pods
