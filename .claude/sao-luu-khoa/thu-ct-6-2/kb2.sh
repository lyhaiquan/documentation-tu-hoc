. $(dirname $0)/lib6.sh
# app gọi "db" trong health: liveness phụ thuộc db (nhom=xau) và readiness phụ thuộc db (nhom=tot)
db(){ cat <<Y
apiVersion: v1
kind: Pod
metadata: { name: db, labels: { app: db } }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 1
  containers: [ { name: db, image: "nginx:1.29-alpine" } ]
Y
}
db | kubectl apply -f - >/dev/null; kubectl expose pod db --port=80 >/dev/null
DB=$(kubectl get svc db -o jsonpath='{.spec.clusterIP}')
app(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: 3
  selector: { matchLabels: { app: $1 } }
  template:
    metadata: { labels: { app: $1 } }
    spec:
      terminationGracePeriodSeconds: 1
      containers:
      - name: c
        image: busybox:1.37
        command: [ sh, -c, 'mkdir -p /w/cgi-bin; echo ok > /w/index.html; printf "#!/bin/sh\nwget -q -T 1 -O /dev/null http://$DB/ && printf \"Content-type: text/plain\\n\\nok\\n\" || printf \"Status: 503\\nContent-type: text/plain\\n\\nmat db\\n\"\n" > /w/cgi-bin/db; chmod +x /w/cgi-bin/db; sleep 5; exec httpd -f -p 80 -h /w' ]
        $2: { httpGet: { path: /cgi-bin/db, port: 80 }, periodSeconds: 3, timeoutSeconds: 3, failureThreshold: 3, initialDelaySeconds: ${3:-0} }
Y
}
app xau livenessProbe 8 | kubectl apply -f - ; app tot readinessProbe | kubectl apply -f -
for d in xau tot; do kubectl expose deploy $d --type=NodePort --port=80 >/dev/null; done
kubectl rollout status deploy/xau --timeout=90s | tail -1; kubectl rollout status deploy/tot --timeout=90s | tail -1; sleep 10
qx=$(kubectl get svc xau -o jsonpath='{.spec.ports[0].nodePort}'); qt=$(kubectl get svc tot -o jsonpath='{.spec.ports[0].nodePort}')
p kubectl get pods -l 'app in (xau,tot)'; p curl -s -w ' HTTP %{http_code}\n' http://192.168.50.20:$qx/cgi-bin/db
echo "== db chết"; goi gx $qx; goi gt $qt; a=$(date +%s%N); kubectl delete pod db --now | cat
for i in $(seq 12); do sleep 5; echo "t=$(giay $a)s xau: $(kubectl get pods -l app=xau --no-headers | awk '{printf "%s/%s/%s  ",$2,$3,$4}') | tot: $(kubectl get pods -l app=tot --no-headers | awk '{printf "%s/%s/%s  ",$2,$3,$4}')"; done
p kubectl get pods -l 'app in (xau,tot)'
echo "== db về"; b=$(date +%s%N); db | kubectl apply -f -; for d in tot xau; do for i in $(seq 300); do [ "$(kubectl get deploy $d -o jsonpath='{.status.readyReplicas}')" = 3 ] && { [ $d = tot ] || [ "$(kubectl get pods -l app=xau --no-headers | grep -c Running)" = 3 ]; } && break; sleep .3; done; echo "$d đủ 3 bản sau $(giay $b) s"; done; sleep 20
p kubectl get pods -l 'app in (xau,tot)'; thoi; echo "xau:"; tong gx; echo "tot:"; tong gt
echo "== hết giờ tính là hỏng"; cat <<Y | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: tre }
spec:
  nodeName: node-1
  containers:
  - name: c
    image: busybox:1.37
    command: [ sh, -c, 'mkdir -p /w/cgi-bin; printf "#!/bin/sh\nsleep 2\nprintf \"Content-type: text/plain\\n\\nok\\n\"\n" > /w/cgi-bin/x; chmod +x /w/cgi-bin/x; exec httpd -f -p 80 -h /w' ]
    readinessProbe: { httpGet: { path: /cgi-bin/x, port: 80 }, periodSeconds: 3 }
Y
sleep 14; p kubectl get pod tre; kubectl get events --field-selector involvedObject.name=tre -o custom-columns=REASON:.reason,LAN:.count,MESSAGE:.message --no-headers | cut -c1-230
