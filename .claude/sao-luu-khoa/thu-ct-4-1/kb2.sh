M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-1
cp $M/web.yaml .
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
now(){ date +%s.%N; }; qua(){ python3 -c "print('%.1f s' % ($(now)-$1))"; }
# cất dòng lệnh để bật lại đúng như cũ
mapfile -d '' CM < /proc/$(pgrep -f 'kube-controller-manager --')/cmdline
mapfile -d '' SC < /proc/$(pgrep -f 'kube-scheduler --')/cmdline
tat(){ pkill -f "$1 --"; for i in $(seq 40); do pgrep -f "$1 --" >/dev/null || break; sleep .25; done; pgrep -f "$1 --" >/dev/null && echo "CHƯA TẮT $1" || echo "(đã tắt $1)"; }
bat_cm(){ (cd /tmp/k8s; exec "${CM[@]}" "$@" >>kcm2.log 2>&1) & sleep 1; }
bat_sc(){ (cd /tmp/k8s; exec "${SC[@]}" >>sched2.log 2>&1) & sleep 1; }
dep(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: ${2:-3}
  progressDeadlineSeconds: ${3:-600}
  selector: { matchLabels: { app: $1 } }
  template:
    metadata: { labels: { app: $1 } }
    spec:
      containers: [ { name: $1, image: nginx:1.29 } ]
Y
}
so(){ kubectl get deploy $1 -o jsonpath='generation={.metadata.generation} observedGeneration={.status.observedGeneration}{"\n"}conditions={.status.conditions}{"\n"}'; }

echo "===== A. controller-manager chết"
tat kube-controller-manager
echo "== apply"
kubectl apply -f web.yaml; echo "exit=$?"
sleep 20
echo "== 20 giây sau"
kubectl get deploy,rs,pods
echo "== events"
kubectl get events
echo "== status"
so web
echo "== rollout status --timeout=10s"
kubectl rollout status deployment/web --timeout=10s; echo "exit=$?"
echo "== progressDeadlineSeconds=5, chờ 20s bằng timeout của shell"
dep api 3 5 | kubectl apply -f -
timeout 20 kubectl rollout status deployment/api; echo "exit=$?"
so api
echo "== bật lại controller-manager"
t=$(now); bat_cm
kubectl rollout status deployment/web --timeout=60s; echo "exit=$?"; echo "xong sau $(qua $t)"
kubectl rollout status deployment/api --timeout=60s; echo "exit=$?"

echo "===== B. chỉ tắt replicaset-controller"
tat kube-controller-manager
bat_cm '--controllers=*,-replicaset-controller'
sleep 3
dep worker | kubectl apply -f -
sleep 8
echo "== 8 giây sau"
kubectl get deploy,rs,pods -l app=worker 2>&1
so worker
echo "== events"
kubectl get events 2>&1 | grep -E 'LAST SEEN|worker'
kubectl get rs -l app=worker -o jsonpath='rs observedGeneration={.items[0].status.observedGeneration} status={.items[0].status}{"\n"}'
tat kube-controller-manager
bat_cm
kubectl rollout status deployment/worker --timeout=60s

echo "===== C. scheduler chết"
tat kube-scheduler
dep cho 1 10 | kubectl apply -f -
echo "== rollout status, progressDeadlineSeconds=10"
t=$(now); kubectl rollout status deployment/cho --timeout=60s; echo "exit=$?"; echo "sau $(qua $t)"
echo "== pod"
kubectl get pods -l app=cho -o wide
P=$(kubectl get pods -l app=cho -o name)
echo "== events của pod"
kubectl events --for $P
echo "== conditions của pod"
kubectl get $P -o jsonpath='conditions={.status.conditions}{"\n"}nodeName={.spec.nodeName}{"\n"}'
so cho
echo "== bật lại scheduler"
t=$(now); bat_sc
kubectl rollout status deployment/cho --timeout=60s; echo "exit=$?"; echo "xong sau $(qua $t)"
kubectl get pods -l app=cho -o wide

echo "===== D. scheduler sống và từ chối"
kubectl run to-qua --image=nginx:1.29 --overrides='{"spec":{"containers":[{"name":"to-qua","image":"nginx:1.29","resources":{"requests":{"cpu":"8"}}}]}}'
sleep 3
kubectl get pod to-qua -o wide
echo "== events"
kubectl events --for pod/to-qua
kubectl get pod to-qua -o jsonpath='conditions={.status.conditions}{"\n"}'

echo "===== E. schedulerName không ai nhận"
kubectl run lac --image=nginx:1.29 --overrides='{"spec":{"schedulerName":"khong-co"}}'
sleep 5
kubectl get pod lac -o wide
echo "== events"
kubectl events --for pod/lac
kubectl get pod lac -o jsonpath='schedulerName={.spec.schedulerName} conditions={.status.conditions}{"\n"}'

echo "===== F. kubelet node-3 im"
kubectl annotate node node-3 gia/tat=1
sleep 6
kubectl run o-node-3 --image=nginx:1.29 --overrides='{"spec":{"nodeSelector":{"kubernetes.io/hostname":"node-3"}}}'
sleep 12
echo "== 12 giây sau"
kubectl get pod o-node-3 -o wide
echo "== events"
kubectl events --for pod/o-node-3
kubectl get pod o-node-3 -o jsonpath='phase={.status.phase} nodeName={.spec.nodeName}{"\n"}conditions={.status.conditions}{"\n"}containerStatuses={.status.containerStatuses}{"\n"}'
echo "== node"
kubectl get nodes

echo "===== G. tắt cả controller-manager lẫn scheduler, rồi scale"
tat kube-controller-manager; tat kube-scheduler
kubectl scale deployment web --replicas=5
sleep 10
kubectl get deploy web
so web
kubectl get pods -l app=web
