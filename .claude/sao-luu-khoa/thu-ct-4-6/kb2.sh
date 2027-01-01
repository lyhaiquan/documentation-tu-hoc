R(){ echo "\$ $*"; "$@"; }
pod(){ # ten cpu lop node
local ns=""; [ -n "${4:-}" ] && ns="nodeSelector: {kubernetes.io/hostname: $4}"
cat <<Y
apiVersion: v1
kind: Pod
metadata: {name: $1}
spec:
  ${3:+priorityClassName: $3}
  $ns
  containers: [{name: c, image: nginx:1.29, resources: {requests: {cpu: "$2", memory: 256Mi}}}]
Y
}
ev(){ kubectl get events --field-selector involvedObject.name=$1,reason=$2 -o jsonpath='{range .items[*]}{.message}{"\n"}{end}' | tail -1; }
cot='NAME:.metadata.name,PRIO:.spec.priority,NODE:.spec.nodeName,STATUS:.status.phase,NOMINATED:.status.nominatedNodeName,DELETING:.metadata.deletionTimestamp'
cho(){ for i in $(seq 30); do [ -z "$(kubectl get po -o name 2>/dev/null)" ] && return; sleep .5; done; }
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
for x in thap:10 vua:50 cao:100 rat-cao:1000; do kubectl create priorityclass ${x%:*} --value=${x#*:} >/dev/null; done
echo "== 1 chiem cho"
pod thap-a 1500m thap node-1 | kubectl apply -f - >/dev/null
pod thap-b 1500m thap node-1 | kubectl apply -f - >/dev/null
pod vua-1 3 vua node-2 | kubectl apply -f - >/dev/null
pod cao-1 3 cao node-3 | kubectl apply -f - >/dev/null
for i in $(seq 30); do [ "$(kubectl get po --no-headers | grep -c Running)" = 4 ] && break; sleep .5; done
for p in thap-a thap-b vua-1 cao-1; do kubectl annotate po $p gia/bo-qua=1 >/dev/null; done
pod gap 3 rat-cao > gap.yaml; R kubectl apply -f gap.yaml
sleep 4
R kubectl get pods -o custom-columns=$cot
echo "-- events gap"; ev gap FailedScheduling
echo "-- events nan nhan"; for p in thap-a thap-b vua-1 cao-1; do m=$(ev $p Preempted); [ -n "$m" ] && echo "pod/$p  Preempted  $m"; done
echo "-- condition thap-a"; kubectl get po thap-a -o jsonpath='{range .status.conditions[?(@.type=="DisruptionTarget")]}{.type}={.status} reason={.reason} message={.message}{"\n"}{end}'
echo "-- kubelet xac nhan tat xong"
kubectl annotate po thap-a thap-b gia/bo-qua- >/dev/null; sleep 6
kubectl get pods -o custom-columns=$cot
kubectl delete po --all --grace-period=0 --force >/dev/null 2>&1; cho

echo "== 2 preemptionPolicy Never"
kubectl apply -f - <<Y >/dev/null
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata: {name: cho-doi}
value: 1000
preemptionPolicy: Never
Y
for n in 1 2 3; do pod day-$n 3 thap node-$n | kubectl apply -f - >/dev/null; done; sleep 3
pod lich-su 2 cho-doi | kubectl apply -f - >/dev/null; sleep 4
R kubectl get pods -o custom-columns=$cot
ev lich-su FailedScheduling
kubectl delete po --all --grace-period=0 --force >/dev/null 2>&1; cho

echo "== 3 PriorityClass mac dinh"
for n in 1 2 3; do pod cu-$n 3 "" node-$n | kubectl apply -f - >/dev/null; done; sleep 3
R kubectl create priorityclass mac-dinh --value=500 --global-default
sleep 2
pod moi 2 | kubectl apply -f - >/dev/null; sleep 6
R kubectl get pods -o custom-columns=NAME:.metadata.name,PRIO:.spec.priority,CLASS:.spec.priorityClassName,NODE:.spec.nodeName,STATUS:.status.phase
kubectl get events --field-selector reason=Preempted -o custom-columns=OBJECT:.involvedObject.name,REASON:.reason
