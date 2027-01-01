. $(dirname $0)/lib6.sh
# app: loại  ngay = thoát ngay khi có TERM | dieu = bỏ qua TERM | prestop = ngủ 5 s trước TERM | nginx
app(){ case $1 in
  ngay|prestop) c='mkdir /w; echo ok > /w/index.html; httpd -f -p 80 -h /w & k=$!; trap "date +%T.TERM; kill -9 $k; exit 0" TERM; while :; do sleep .2; done';;
  dieu) c='mkdir /w; echo ok > /w/index.html; httpd -f -p 80 -h /w & wait; sleep 999';; esac
cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: 3
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  selector: { matchLabels: { app: $1 } }
  template:
    metadata: { labels: { app: $1 } }
    spec:
      terminationGracePeriodSeconds: ${2:-30}
      containers:
      - name: c
        image: busybox:1.37
        env: [ { name: BAN, value: "${3:-1}" } ]
        command: [ sh, -c, '$c' ]
        readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 }
$([ $1 = prestop ] && echo '        lifecycle: { preStop: { sleep: { seconds: 5 } } }')
Y
}
kubectl explain pod.spec.containers.lifecycle.preStop.sleep 2>&1 | head -20
for a in ngay prestop; do app $a | kubectl apply -f - >/dev/null; kubectl expose deploy $a --type=NodePort --port=80 >/dev/null; done
for a in ngay prestop; do kubectl rollout status deploy/$a --timeout=90s | tail -1; done; sleep 8
for v in 1 2; do for a in ngay prestop; do q=$(kubectl get svc $a -o jsonpath='{.spec.ports[0].nodePort}')
echo "== $a: rollout lần $v khi đang có khách"; goi g$a$v $q; app $a 30 1$v | kubectl apply -f -; kubectl rollout status deploy/$a --timeout=90s | tail -1; sleep 6; thoi; tong g$a$v; done; done
echo "== kiện curl lỗi gì"; q=$(kubectl get svc ngay -o jsonpath='{.spec.ports[0].nodePort}'); (for i in $(seq 400); do curl -s -S -m 3 -o /dev/null http://192.168.50.20:$q/ 2>&1; done | sort | uniq -c) & l=$!; app ngay 30 9 | kubectl apply -f - >/dev/null; wait $l
