. $(dirname $0)/lib6.sh
job(){ cat <<Y
apiVersion: batch/v1
kind: Job
metadata: { name: $1 }
spec:
  $2
  template:
    metadata: { labels: { viec: $1 } }
    spec:
      restartPolicy: Never
      terminationGracePeriodSeconds: 1
      containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, '$3' ] } ]
Y
}
theoj(){ a=$(date +%s%N); c=; while [ $(( ($(date +%s%N)-a)/1000000000 )) -lt $2 ]; do m=$(kubectl get job $1 -o jsonpath='chạy={.status.active} xong={.status.succeeded} hỏng={.status.failed} chờ-đếm={.status.uncountedTerminatedPods} {.status.conditions[*].type}/{.status.conditions[*].reason}'); [ "$m" != "$c" ] && { printf 't=%5ss %s\n' "$(giay $a)" "$m"; c=$m; }; case $m in *Complete/*|*Failed/*) [ -n "$xg" ] && break; xg=1;; esac; sleep .25; done; xg=; }
echo "== 1 sáu việc, ba song song"; job sau 'completions: 6
  parallelism: 3
  completionMode: Indexed' 'echo việc số $JOB_COMPLETION_INDEX; sleep 3' | kubectl apply -f -; sleep 1; p kubectl get pod -l viec=sau -o jsonpath='{.items[0].metadata.finalizers}'; echo; theoj sau 50; p kubectl get job sau; p kubectl get pods -l viec=sau; p kubectl logs -l viec=sau --prefix --tail=1; p kubectl get job sau -o jsonpath='{.status.completedIndexes}'; echo
echo "== 2 hỏng mãi"; job hong 'backoffLimit: 3' 'echo thu; exit 1' | kubectl apply -f -; theoj hong 110; p kubectl get job hong; p kubectl get pods -l viec=hong; kubectl get pods -l viec=hong --sort-by=.metadata.creationTimestamp -o jsonpath='{range .items[*]}{.metadata.creationTimestamp}{"\n"}{end}' | while read t; do s=$(date -d $t +%s); echo "tạo lúc +$((s-${f:=$s})) s"; done; kubectl get job hong -o jsonpath='{.status.conditions[*].message}'; echo
echo "== 3 xóa pod đang chạy: việc chạy hai lần"; job tien '
  completions: 1' 'echo tru tien; sleep 8; echo xong' | kubectl apply -f -; kubectl wait --for=condition=Ready pod -l viec=tien --timeout=30s >/dev/null; P=$(kubectl get pod -l viec=tien -o name); kubectl delete $P --wait=false; theoj tien 40; p kubectl get pods -l viec=tien; p kubectl get job tien
echo "== 4 podFailurePolicy"; job pfp 'backoffLimit: 6
  podFailurePolicy: { rules: [ { action: FailJob, onExitCodes: { operator: In, values: [ 42 ] } } ] }' 'exit 42' | kubectl apply -f -; theoj pfp 25; kubectl get job pfp -o jsonpath='{.status.conditions[*].message}'; echo
echo "== 5 DaemonSet"; cat <<Y | kubectl apply -f -
apiVersion: apps/v1
kind: DaemonSet
metadata: { name: gom-log }
spec:
  selector: { matchLabels: { app: gom-log } }
  template:
    metadata: { labels: { app: gom-log } }
    spec: { terminationGracePeriodSeconds: 1, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'exec sleep 9999' ] } ] }
Y
kubectl cordon node-1; kubectl rollout status ds/gom-log --timeout=40s | tail -1; p kubectl get ds gom-log; p kubectl get pods -l app=gom-log -o wide; p kubectl get pod -l app=gom-log -o jsonpath='{range .items[0].spec.tolerations[*]}{.key}:{.effect}{"\n"}{end}'; p kubectl get pod -l app=gom-log -o jsonpath='{.items[0].spec.affinity}'; echo
