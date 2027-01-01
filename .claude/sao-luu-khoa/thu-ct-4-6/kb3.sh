R(){ echo "\$ $*"; "$@"; }
pod(){ # ten cpu mem [node]
local nn=""; [ -n "${4:-}" ] && nn="nodeName: $4"
cat <<Y
apiVersion: v1
kind: Pod
metadata: {name: $1}
spec:
  $nn
  containers: [{name: c, image: nginx:1.29, resources: {requests: {cpu: "$2", memory: "$3"}}}]
Y
}
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
pkill -f 'kube-scheduler --'; for i in $(seq 20); do pgrep -f 'kube-scheduler --' >/dev/null || break; sleep .2; done
kube-scheduler --kubeconfig=$KUBECONFIG --leader-elect=false --bind-address=127.0.0.1 -v=10 >/tmp/k8s/v10.log 2>&1 &
pod tai-1 2 1Gi node-1 | kubectl apply -f - >/dev/null
pod tai-2 1 4Gi node-2 | kubectl apply -f - >/dev/null
pod tai-3 2 4Gi node-3 | kubectl apply -f - >/dev/null
sleep 6
diem(){ # in các dòng điểm của pod $1, bỏ phần đầu dòng log
  grep -E "\"(Listed internal info for allocatable resources, requested resources and score|Plugin scored node for pod|Calculated node's final score for pod)\"" /tmp/k8s/v10.log | grep "pod=\"shop/$1\"" | sed -E 's/^.*(schedule_one|resource_allocation)[^]]*\] //; s/^.*\] "/"/'
}
echo "== 1 cham diem"
pod moi 500m 2Gi | kubectl apply -f - >/dev/null; sleep 3
R kubectl get pod moi -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
diem moi
echo "== 2 them taint PreferNoSchedule cho node-1"
kubectl delete pod moi --grace-period=1 >/dev/null; sleep 4
R kubectl taint node node-1 cu=ky:PreferNoSchedule
pod moi2 500m 2Gi | kubectl apply -f - >/dev/null; sleep 3
R kubectl get pod moi2 -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
diem moi2 | grep -E 'TaintToleration|final'
kubectl taint node node-1 cu- >/dev/null; kubectl delete pod moi2 --grace-period=1 >/dev/null; sleep 4
echo "== 3 hang doi"
pod lon 3500m 1Gi | kubectl apply -f - >/dev/null; sleep 8
R kubectl label node node-1 mau=xanh
sleep 3
R kubectl delete pod tai-2 --grace-period=1
sleep 8
kubectl get pod lon -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
grep -E 'shop/lon' /tmp/k8s/v10.log | grep -E '"(About to try and schedule pod|Unable to schedule pod; no fit; waiting|Successfully bound pod to node|Pod moved to an internal scheduling queue|Unable to schedule pod; no fit)"|internal scheduling queue' | sed -E 's/^I[0-9]+ ([0-9:.]{12}).*\] "/\1 "/; s/err="[^"]*"//; s/podUID="[^"]*" ?//' | head -40
