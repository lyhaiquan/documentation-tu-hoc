. $(dirname $0)/lib6.sh
app(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 4
  progressDeadlineSeconds: ${HAN:-600}
  strategy: ${CL:-{ type: RollingUpdate, rollingUpdate: { maxSurge: 1, maxUnavailable: 1 \} \}}
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      terminationGracePeriodSeconds: 10
      containers:
      - name: web
        image: ${ANH:-busybox:1.37}
        env: [ { name: BAN, value: "$1" } ]
        command: [ sh, -c, 'trap "sleep 3; exit 0" TERM; mkdir /w; echo ban-\$BAN > /w/index.html; sleep 4; httpd -f -p 80 -h /w & while :; do sleep 1; done' ]
$([ -z "$KHONG" ] && echo '        readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 }')
Y
}
app 1 | kubectl apply -f - ; kubectl expose deploy web --type=NodePort --port=80 >/dev/null; kubectl rollout status deploy/web --timeout=90s | tail -1
Q=$(kubectl get svc web -o jsonpath='{.spec.ports[0].nodePort}'); sleep 6
echo "== 1 rolling update có readiness"; p kubectl get rs -l app=web
goi g1 $Q; app 2 | kubectl apply -f -; theo 45 web; p kubectl rollout status deploy/web --timeout=60s; thoi; tong g1; awk '{print $3}' g1 | uniq -c | head -20
p kubectl get rs -l app=web; p kubectl get pods -l app=web --show-labels --field-selector status.phase=Running
echo "== 2 lịch sử, quay lui"; p kubectl rollout history deploy/web; p kubectl rollout undo deploy/web; kubectl rollout status deploy/web --timeout=90s | tail -1; p kubectl rollout history deploy/web; p kubectl get rs -l app=web
p kubectl get rs -l app=web -o custom-columns=TEN:.metadata.name,MUON:.spec.replicas,REV:".metadata.annotations.deployment\.kubernetes\.io/revision",CU:".metadata.annotations.deployment\.kubernetes\.io/revision-history"
echo "== 3 image sai: kẹt mà không rớt"; goi g3 $Q; HAN=20 ANH=busybox:9.99 app 3 | kubectl apply -f -; theo 28 web; p kubectl get pods -l app=web; p kubectl rollout status deploy/web --timeout=5s; echo "mã $?"
p kubectl get deploy web -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.reason}: {.message}{"\n"}{end}'; thoi; tong g3
p kubectl get deploy web; p kubectl rollout undo deploy/web; kubectl rollout status deploy/web --timeout=60s | tail -1; p kubectl get rs -l app=web
