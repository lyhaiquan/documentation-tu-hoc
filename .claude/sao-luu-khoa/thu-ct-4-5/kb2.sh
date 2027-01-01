M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-5
cp $M/dot.py .
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
the(){ kubectl get $1 $2 -o jsonpath='generation={.metadata.generation} observedGeneration={.status.observedGeneration} spec.replicas={.spec.replicas} status.replicas={.status.replicas}{"\n"}'; }
chay(){ echo "\$ $*"; "$@" 2>&1; }
echo "== 1. generation tăng khi nào (Deployment)"
kubectl create deployment web --image=nginx:1.29 --replicas=3 >/dev/null; kubectl rollout status deploy/web --timeout=60s >/dev/null; sleep 3
the deploy web
chay kubectl label deploy web doi=ban-hang; sleep 1; the deploy web
chay kubectl annotate deploy web ghi-chu=xin-chao; sleep 1; the deploy web
chay kubectl scale deploy web --replicas=5; sleep 3; the deploy web
echo "== 1b. generation của ReplicaSet"
RS=$(kubectl get rs -o name | head -1); the $RS ''
chay kubectl annotate $RS ghi-chu=xin-chao --overwrite; sleep 1; the $RS ''
echo "== 2. xóa tay một pod"
P=$(kubectl get pods -o name | head -1)
chay kubectl delete $P --wait=false; sleep 4
chay kubectl get pods
echo "== 3. status là số do controller ghi"
chay kubectl patch $RS --type=merge -p '{"status":{"replicas":99}}'
chay kubectl patch $RS --subresource=status --type=merge -p '{"status":{"replicas":99}}'
sleep 2; the $RS ''
echo "== 4. tắt controller-manager rồi sửa"
tr '\0' '\n' </proc/$(pgrep -f 'kube-controller-manager --')/cmdline > kcm.args
pkill -f 'kube-controller-manager --'; sleep 2; pgrep -f 'kube-controller-manager --' || echo "(đã tắt)"
chay kubectl scale deploy web --replicas=3; sleep 2; the deploy web
chay kubectl get deploy web
chay kubectl rollout status deploy/web --timeout=5s; echo "exit=$?"
mapfile -t A < kcm.args; "${A[@]}" >>kcm.log 2>&1 &
chay kubectl rollout status deploy/web --timeout=60s; echo "exit=$?"
the deploy web
echo "== 5. slow start: quota 5 pod, ReplicaSet muốn 20"
kubectl create ns cham >/dev/null
for i in $(seq 40); do kubectl -n cham get sa default >/dev/null 2>&1 && break; sleep .5; done
kubectl -n cham create quota q --hard=pods=5 >/dev/null
for i in $(seq 40); do [ "$(kubectl -n cham get quota q -o jsonpath='{.status.hard.pods}')" = 5 ] && break; sleep .5; done
rs(){ cat <<Y
apiVersion: apps/v1
kind: ReplicaSet
metadata: {name: $1, namespace: $2}
spec:
  replicas: 20
  selector: {matchLabels: {app: $1}}
  template:
    metadata: {labels: {app: $1}}
    spec: {containers: [{name: c, image: nginx:1.29}]}
Y
}
rs dong cham | kubectl apply -f -
sleep 8
echo '$ python3 dot.py cham    # các POST pod của replicaset-controller'
python3 dot.py cham > p.txt; head -24 p.txt; echo "tổng $(wc -l < p.txt) lần POST, $(grep -c ' 201' p.txt) lần 201, $(grep -c ' 403' p.txt) lần 403"
grep -E 'Too few replicas|Slow-start failure' kcm.log | grep cham/dong | head -5 | sed 's/^.*\] //'
chay kubectl -n cham get rs dong
kubectl -n cham get rs dong -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.reason}: {.message}{"\n"}{end}' | cut -c1-170
kubectl -n cham get rs dong -o jsonpath='generation={.metadata.generation} observedGeneration={.status.observedGeneration}{"\n"}'
echo "== 6. quota 0: khoảng cách giữa các lần thử"
kubectl create ns khoa >/dev/null
for i in $(seq 40); do kubectl -n khoa get sa default >/dev/null 2>&1 && break; sleep .5; done
kubectl -n khoa create quota q --hard=pods=0 >/dev/null
for i in $(seq 40); do [ "$(kubectl -n khoa get quota q -o jsonpath='{.status.hard.pods}')" = 0 ] && break; sleep .5; done
rs tac khoa | kubectl apply -f - >/dev/null
sleep 25
echo '$ python3 dot.py khoa'
python3 dot.py khoa
echo "== 7. hai bên tranh một trường"
the deploy web
for i in 1 2 3 4 5; do
  kubectl patch deploy web --field-manager=tu-co-gian -p '{"spec":{"replicas":5}}' >/dev/null; sleep 1
  kubectl patch deploy web --field-manager=ci-apply -p '{"spec":{"replicas":3}}' >/dev/null; sleep 1
done
the deploy web
echo '$ kubectl get deploy web -o yaml --show-managed-fields'
kubectl get deploy web -o yaml --show-managed-fields | python3 -c '
import sys,re
t=sys.stdin.read()
m=t[t.index("  managedFields:"):t.index("  name: web")]
for khoi in re.split(r"\n  - ",m)[1:]:
    if "f:replicas" in khoi.split("f:status")[0]:
        print("\n".join("  "+l for l in khoi.split("\n") if re.search(r"manager:|operation:|time:|f:replicas",l)))
'
