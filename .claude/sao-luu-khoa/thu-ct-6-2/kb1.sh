. $(dirname $0)/lib6.sh
ev(){ kubectl get events --field-selector involvedObject.name=$1 --sort-by=.metadata.creationTimestamp -o custom-columns=REASON:.reason,LAN:.count,MESSAGE:.message --no-headers 2>&1 | cut -c1-230; }
cat <<Y | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: song, labels: { app: ba } }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 2
  containers:
  - name: c
    image: busybox:1.37
    command: [ sh, -c, 'touch /tmp/song /tmp/san; sleep 3600 & wait' ]
    livenessProbe: { exec: { command: [ cat, /tmp/song ] }, periodSeconds: 3, failureThreshold: 3 }
    readinessProbe: { exec: { command: [ cat, /tmp/san ] }, periodSeconds: 3, failureThreshold: 1 }
---
apiVersion: v1
kind: Pod
metadata: { name: cham }
spec:
  nodeName: node-1
  terminationGracePeriodSeconds: 1
  containers:
  - name: c
    image: busybox:1.37
    command: [ sh, -c, 'mkdir /w; sleep 25; echo ok > /w/index.html; exec httpd -f -p 80 -h /w' ]
    livenessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 5, failureThreshold: 3 }
---
apiVersion: v1
kind: Pod
metadata: { name: cham-startup }
spec:
  nodeName: node-1
  terminationGracePeriodSeconds: 1
  containers:
  - name: c
    image: busybox:1.37
    command: [ sh, -c, 'mkdir /w; sleep 25; echo ok > /w/index.html; exec httpd -f -p 80 -h /w' ]
    startupProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 2, failureThreshold: 30 }
    livenessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 5, failureThreshold: 3 }
---
apiVersion: v1
kind: Service
metadata: { name: ba }
spec: { selector: { app: ba }, ports: [ { port: 80 } ] }
Y
kubectl wait --for=condition=Ready pod/song --timeout=60s
eps(){ kubectl get endpointslice -l kubernetes.io/service-name=ba -o jsonpath='{range .items[*].endpoints[*]}{.addresses[0]} ready={.conditions.ready} serving={.conditions.serving} terminating={.conditions.terminating}{"\n"}{end}'; }
echo "== 1 readiness hỏng"; echo '$ kubectl get endpointslice (rút gọn)'; eps; p kubectl exec song -- rm /tmp/san; sleep 6; eps; p kubectl get pod song; p kubectl exec song -- touch /tmp/san; sleep 6; eps
echo "== 2 liveness hỏng"; p kubectl exec song -- rm /tmp/song; a=$(date +%s%N); for i in $(seq 120); do r=$(kubectl get pod song -o jsonpath='{.status.containerStatuses[0].restartCount}'); [ "$r" = 1 ] && break; sleep .5; done; echo "[khởi động lại sau $(giay $a) s]"; sleep 4; p kubectl get pod song; ev song; p kubectl get pod song -o jsonpath='{.status.containerStatuses[0].lastState}'; echo
sleep 35; echo "== 3 app khởi động chậm"; p kubectl get pod cham cham-startup; ev cham; echo --; ev cham-startup
p kubectl get pod cham-startup -o jsonpath='{.status.containerStatuses[0].started}'; echo
echo "== 4 ai thăm"; kubectl run ng --image=nginx:1.29-alpine --overrides='{"spec":{"nodeName":"node-0","containers":[{"name":"ng","image":"nginx:1.29-alpine","readinessProbe":{"httpGet":{"path":"/","port":80},"periodSeconds":2}}]}}'; kubectl wait --for=condition=Ready pod/ng --timeout=60s; sleep 3; p kubectl logs ng --tail=2; echo '$ ip -br -4 addr show cni0   # node-0'; n0 ip -br -4 addr show cni0
echo "== 5 mặc định"; p kubectl get pod ng -o jsonpath='{.spec.containers[0].readinessProbe}'; echo
echo "== 6 grpc và lỗi"; p kubectl exec cham-startup -- ps
