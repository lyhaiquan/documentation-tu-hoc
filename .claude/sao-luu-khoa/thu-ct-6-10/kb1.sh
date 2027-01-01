# chạy với 4 node, KCM_THEM="--horizontal-pod-autoscaler-sync-period=15s" (mặc định)
H=$(dirname $0); p(){ echo "\$ $*"; "$@" 2>&1; }
kubectl cordon node-4 >/dev/null
dep(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: 2
  selector: { matchLabels: { app: $1 } }
  template: { metadata: { labels: { app: $1 } }, spec: { containers: [ { name: c, image: x $2 } ] } }
Y
}
hpa(){ cat <<Y
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: $1 }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: $1 }
  minReplicas: 2
  maxReplicas: 20
  metrics: [ { type: Resource, resource: { name: cpu, target: { type: Utilization, averageUtilization: 50 } } } ]
  behavior: { scaleDown: { stabilizationWindowSeconds: 40 } }
Y
}
ev(){ kubectl get events --field-selector involvedObject.name=$1,involvedObject.kind=HorizontalPodAutoscaler --sort-by=.metadata.creationTimestamp -o custom-columns=REASON:.reason,MESSAGE:.message --no-headers | cut -c1-300 | sort -u; }
dep web ', resources: { requests: { cpu: "1" } }' | kubectl apply -f -; dep khong | kubectl apply -f -; hpa web | kubectl apply -f -; hpa khong | kubectl apply -f -
echo "== 1 chưa có Metrics API"; sleep 17; p kubectl get hpa; ev web
echo "== 2 dựng số đo"; echo 1000 > tai; openssl req -x509 -newkey rsa:2048 -nodes -keyout m.key -out m.crt -subj /CN=localhost -days 1 2>/dev/null; python3 $H/metrics.py >m.log 2>&1 & 
cat <<Y | kubectl apply -f -
apiVersion: v1
kind: Service
metadata: { name: so-do, namespace: kube-system }
spec: { type: ExternalName, externalName: localhost, ports: [ { port: 8443 } ] }
---
apiVersion: apiregistration.k8s.io/v1
kind: APIService
metadata: { name: v1beta1.metrics.k8s.io }
spec: { group: metrics.k8s.io, version: v1beta1, groupPriorityMinimum: 100, versionPriority: 100, insecureSkipTLSVerify: true, service: { name: so-do, namespace: kube-system, port: 8443 } }
Y
for i in $(seq 20); do kubectl top pod >/dev/null 2>&1 && break; sleep 1; done; p kubectl top pod; sleep 20; p kubectl get hpa; echo "-- khong"; ev khong
kubectl delete hpa khong >/dev/null; kubectl delete deploy khong >/dev/null
theo(){ a=$SECONDS; c=; while [ $((SECONDS-a)) -lt $1 ]; do m=$(kubectl get hpa web -o jsonpath='đo={.status.currentMetrics[0].resource.current.averageUtilization}% muốn={.status.desiredReplicas}')" spec=$(kubectl get deploy web -o jsonpath='{.spec.replicas}') $(kubectl get pods -l app=web --no-headers | awk '{m[$3]++}END{for(k in m)printf "%s=%d ",k,m[k]}')"; [ "$m" != "$c" ] && echo "t=$((SECONDS-a))s $m"; c=$m; sleep 1; done; }
echo "== 3 lệch 8%: đứng yên"; echo 1080 > tai; theo 34
echo "== 4 tải vọt lên 7 CPU"; echo 7000 > tai; theo 50; ev web
echo "== 5 máy mới tới"; kubectl uncordon node-4; theo 20
echo "== 6 tải rơi về 1 CPU"; echo 1000 > tai; theo 75; ev web; p kubectl get hpa web -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.reason}: {.message}{"\n"}{end}'
echo "== 7 mặc định"; p kubectl explain hpa.spec.behavior.scaleDown.stabilizationWindowSeconds | tail -12
