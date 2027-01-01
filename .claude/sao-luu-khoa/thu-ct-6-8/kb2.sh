p(){ echo "\$ $*"; "$@" 2>&1; }
cj(){ cat <<Y
apiVersion: batch/v1
kind: CronJob
metadata: { name: $1 }
spec:
  schedule: "$3"
  concurrencyPolicy: $2
  ${4:-}
  jobTemplate: { spec: { template: { spec: { restartPolicy: Never, containers: [ { name: c, image: x } ] } } } }
Y
}
while [ $(date +%-S) -gt 45 ]; do sleep 1; done
cj chong Allow '* * * * *' | kubectl apply -f -; cj cam Forbid '* * * * *' | kubectl apply -f -; cj thay Replace '* * * * *' | kubectl apply -f -
cj han Allow '* * * * *' 'startingDeadlineSeconds: 20' | kubectl apply -f -
xem(){ kubectl get jobs --no-headers -o custom-columns=T:.metadata.name,G:.metadata.creationTimestamp | awk '{split($1,a,"-"); printf "  %s tạo %s\n",$1,substr($2,12,8)}'; }
sleep 125; echo "== sau hai mốc, giờ $(date -u +%T)"; p kubectl get cronjob; xem; kubectl get events --field-selector involvedObject.kind=CronJob -o custom-columns=TEN:.involvedObject.name,REASON:.reason,MESSAGE:.message --no-headers | sort | uniq
echo "== tắt controller-manager qua một mốc"; while [ $(date +%-S) -gt 50 ] || [ $(date +%-S) -lt 40 ]; do sleep .5; done; C=$(tr '\0' '\n' < /proc/$(pgrep -f 'kube-controller-manager --')/cmdline | sed 's/^/"/;s/$/"/' | tr '\n' ' '); echo "tắt $(date -u +%T)"; pkill -f 'kube-controller-manager --'; sleep 45; (cd /tmp/k8s; eval "$C >>kcm.log 2>&1 &"); echo "bật $(date -u +%T)"; sleep 10; xem | tail -20; kubectl get events --field-selector involvedObject.kind=CronJob,type=Warning -o custom-columns=TEN:.involvedObject.name,REASON:.reason,MESSAGE:.message --no-headers; grep -iE "missed|starting deadline" /tmp/k8s/kcm.log | tail -3 | cut -c1-260
p kubectl get cronjob
