R(){ echo "\$ $*"; "$@"; }
pod(){ # ten cpu mem [them-spec] [nhan]
cat <<Y
apiVersion: v1
kind: Pod
metadata: {name: $1, labels: {app: ${5:-$1}}}
spec:
  ${4:-}
  containers: [{name: c, image: nginx:1.29, resources: {requests: {cpu: "$2", memory: "$3"}}}]
Y
}
dep(){ # ten so cpu mem [them-spec]
cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: {name: $1}
spec:
  replicas: $2
  selector: {matchLabels: {app: $1}}
  template:
    metadata: {labels: {app: $1}}
    spec:
      ${5:-}
      containers: [{name: c, image: nginx:1.29, resources: {requests: {cpu: "$3", memory: "$4"}}}]
Y
}
cho(){ for i in $(seq 30); do [ -z "$(kubectl get po -o name 2>/dev/null)" ] && return; sleep .5; done; }
ev(){ kubectl get events --field-selector involvedObject.name=$1,reason=FailedScheduling -o jsonpath='{range .items[*]}{.message}{"\n"}{end}' | tail -1; }
ten(){ kubectl get po -l app=$1 --field-selector=status.phase=Pending -o jsonpath='{.items[0].metadata.name}'; }
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done

echo "== 1 cum con trong ma Pending"
dep giu 3 3 1Gi | kubectl apply -f - >/dev/null; kubectl rollout status deploy/giu --timeout=30s >/dev/null
dep api 1 2 1Gi > api.yaml; R kubectl apply -f api.yaml
sleep 4
R kubectl get pods -o custom-columns=NAME:.metadata.name,STATUS:.status.phase,NODE:.spec.nodeName
P=$(ten api); echo '$ kubectl get events --field-selector reason=FailedScheduling'
kubectl get events --field-selector involvedObject.name=$P,reason=FailedScheduling
echo "-- message"; ev $P
echo "-- condition"; kubectl get po $P -o jsonpath='{range .status.conditions[?(@.type=="PodScheduled")]}{.type}={.status} reason={.reason}{"\n"}{end}'
echo '$ kubectl describe node node-1'; kubectl describe node node-1 | sed -n '/^Allocatable:/,/^ *pods:/p;/^Non-terminated/,/^Events/p' | grep -v '^Events'
echo "-- allocated 3 node"; for n in 1 2 3; do echo "node-$n: $(kubectl describe node node-$n | sed -n '/^Allocated resources/,/^Events/p' | grep -E '^ +cpu ')"; done
echo "== 2 nha cho"
t0=$(date +%s%N); R kubectl scale deploy giu --replicas=2
for i in $(seq 100); do n=$(kubectl get po $P -o jsonpath='{.spec.nodeName}'); [ -n "$n" ] && break; sleep .1; done
echo "api vao $n sau $(( ($(date +%s%N)-t0)/1000000 )) ms"
kubectl get events --field-selector involvedObject.name=$P -o custom-columns=REASON:.reason,COUNT:.count,MESSAGE:.message
kubectl delete deploy giu api >/dev/null; cho

echo "== 3 nhieu ly do cung luc"
for n in 1 2; do pod day-$n 3 1Gi "nodeSelector: {kubernetes.io/hostname: node-$n}" | kubectl apply -f - >/dev/null; done
sleep 3
R kubectl label node node-1 node-2 disktype=ssd
R kubectl taint node node-1 danh=rieng:NoSchedule
pod kho 2 1Gi "nodeSelector: {disktype: ssd}" | kubectl apply -f - >/dev/null; sleep 3
echo "kho (cpu 2, nodeSelector disktype=ssd):"; ev kho
pod to 5 10Gi | kubectl apply -f - >/dev/null; sleep 3
echo "to (cpu 5, memory 10Gi):"; ev to
R kubectl taint node node-1 danh-
R kubectl cordon node-3
pod cam 2 1Gi | kubectl apply -f - >/dev/null; sleep 3
echo "cam (cpu 2), node-3 da cordon:"; ev cam
kubectl uncordon node-3 >/dev/null; kubectl label node node-1 node-2 disktype- >/dev/null
kubectl delete po --all --grace-period=1 >/dev/null; cho

echo "== 4 anti-affinity 4 ban tren 3 node"
dep tach 4 100m 64Mi "affinity: {podAntiAffinity: {requiredDuringSchedulingIgnoredDuringExecution: [{topologyKey: kubernetes.io/hostname, labelSelector: {matchLabels: {app: tach}}}]}}" | kubectl apply -f - >/dev/null; sleep 4
R kubectl get pods -o custom-columns=NAME:.metadata.name,STATUS:.status.phase,NODE:.spec.nodeName
ev $(ten tach)
kubectl delete deploy tach >/dev/null; cho

echo "== 5 topology spread"
R kubectl label node node-1 node-2 topology.kubernetes.io/zone=a
R kubectl label node node-3 topology.kubernetes.io/zone=b
dep rai 6 1500m 256Mi "topologySpreadConstraints: [{maxSkew: 1, topologyKey: topology.kubernetes.io/zone, whenUnsatisfiable: DoNotSchedule, labelSelector: {matchLabels: {app: rai}}}]" | kubectl apply -f - >/dev/null; sleep 5
R kubectl get pods -o custom-columns=NAME:.metadata.name,STATUS:.status.phase,NODE:.spec.nodeName
ev $(ten rai)
kubectl delete deploy rai >/dev/null; cho

echo "== 6 node tra lai thi van trong"
R kubectl cordon node-3
dep web 6 500m 128Mi | kubectl apply -f - >/dev/null; kubectl rollout status deploy/web --timeout=30s >/dev/null
R kubectl uncordon node-3
sleep 15
echo "15 giay sau:"; kubectl get po -o custom-columns=NODE:.spec.nodeName --no-headers | sort | uniq -c
kubectl get no node-3 --no-headers

echo "== 7 taint NoSchedule so voi NoExecute"
R kubectl taint node node-1 bao-tri=co:NoSchedule
sleep 4; echo "sau NoSchedule, pod tren node-1: $(kubectl get po --field-selector spec.nodeName=node-1 --no-headers | wc -l)"
R kubectl taint node node-1 bao-tri=co:NoExecute
sleep 6; echo "sau NoExecute, pod tren node-1: $(kubectl get po --field-selector spec.nodeName=node-1 --no-headers | wc -l)"
kubectl get po -o custom-columns=NODE:.spec.nodeName --no-headers | sort | uniq -c
