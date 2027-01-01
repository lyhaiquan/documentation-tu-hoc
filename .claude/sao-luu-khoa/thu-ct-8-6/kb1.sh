. $(dirname $0)/lib6.sh
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: o-dia }
spec: { terminationGracePeriodSeconds: 0, volumes: [ { name: h, hostPath: { path: / } } ], containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ], volumeMounts: [ { name: h, mountPath: /host } ] } ] }
---
apiVersion: v1
kind: Pod
metadata: { name: pid-node }
spec: { terminationGracePeriodSeconds: 0, hostPID: true, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ], securityContext: { privileged: true } } ] }
---
apiVersion: v1
kind: Pod
metadata: { name: pid-thuong }
spec: { terminationGracePeriodSeconds: 0, hostPID: true, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ] } ] }
---
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata: { name: gvisor }
handler: runsc
---
apiVersion: v1
kind: Pod
metadata: { name: hop-cat }
spec: { runtimeClassName: gvisor, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ] } ] }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec: { replicas: 2, selector: { matchLabels: { app: web } }, template: { metadata: { labels: { app: web } }, spec: { terminationGracePeriodSeconds: 0, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "mkdir /w; hostname > /w/index.html; httpd -f -p 8080 -h /w" ] } ] } } }
---
apiVersion: v1
kind: Service
metadata: { name: web }
spec: { selector: { app: web }, ports: [ { port: 80, targetPort: 8080 } ] }
Y
kubectl rollout status deploy/web --timeout=80s >/dev/null; kubectl wait --for=condition=Ready pod/o-dia pod/pid-node pod/pid-thuong --timeout=60s >/dev/null
echo "== 1 ổ đĩa của node"; kubectl exec o-dia -- sh -c 'hostname; ls /host/var/lib/kubelet | tr "\n" " "; echo; chroot /host sh -c "crictl ps -q | wc -l"' 2>&1
echo "== 2 vào namespace của node"; kubectl exec pid-node -- sh -c 'hostname; nsenter -t 1 -m -u -n -p sh -c "hostname; id -u; cat /proc/1/comm"' 2>&1; echo "-- chỉ hostPID, không đặc quyền"; kubectl exec pid-thuong -- sh -c 'ps | wc -l; nsenter -t 1 -m -u -n -p hostname; ls /proc/1/root/ | head -2; K=$(pgrep kubelet); tr "\0" " " < /proc/$K/cmdline | cut -c1-90' 2>&1
echo "== 3 RuntimeClass chưa cài"; kubectl get pod hop-cat --no-headers; kubectl get events --field-selector involvedObject.name=hop-cat -o custom-columns=M:.message --no-headers | grep -i runtime | head -1
echo "== 4 nghe kernel"; W=$(kubectl get pod -l app=web -o jsonpath='{.items[0].metadata.name}')
n0 'T=/sys/kernel/tracing; mount -t tracefs t $T 2>/dev/null; cd $T; echo > trace; echo 1 > events/sched/sched_process_exec/enable; echo "filename.ustring ~ \"*serviceaccount*\"" > events/syscalls/sys_enter_openat/filter && echo 1 > events/syscalls/sys_enter_openat/enable; echo 1 > events/syscalls/sys_enter_connect/enable; echo "comm != \"kubelet\" && comm != \"containerd\"" > events/syscalls/sys_enter_connect/filter; echo 1 > tracing_on'
sleep 4; echo "-- lúc bình thường"; n0 'grep -c . /sys/kernel/tracing/trace; grep -v "^#" /sys/kernel/tracing/trace | sed "s/^ *//" | cut -c1-150 | tail -8; echo > /sys/kernel/tracing/trace'
kubectl exec $W -- sh -c 'id; cat /var/run/secrets/kubernetes.io/serviceaccount/token >/dev/null; wget -qO /tmp/x http://127.0.0.1:8080/; cp /bin/busybox /tmp/sleep; chmod +x /tmp/sleep; /tmp/sleep 30 & sleep 1' >/dev/null 2>&1; sleep 1
echo "-- lúc bị tấn công"; n0 'grep -v "^#" /sys/kernel/tracing/trace | grep -v "curl\|/x-\|grep-\|sed-" | sed "s/^ *//" | cut -c1-170 | head -40'
echo "-- pid nào thuộc pod nào"; n0 'P=$(pgrep -x sleep | while read p; do [ "$(readlink /proc/$p/exe)" = /tmp/sleep ] && echo $p; done | head -1); cat /proc/$P/cgroup | sed "s/[0-9a-f-]\{36,\}/…/g"; readlink /proc/$P/exe'
echo "== 5 cách ly"; p kubectl get pods -l app=web; p kubectl label pod $W app=dieu-tra --overwrite; sleep 7; p kubectl get pods -L app -l 'app in (web,dieu-tra)'; kubectl get endpointslice -l kubernetes.io/service-name=web -o jsonpath='{range .items[*].endpoints[*]}{.targetRef.name}{"\n"}{end}'
U=$(kubectl get pod $W -o jsonpath='{.metadata.uid}'); n0 "G=\$(find /sys/fs/cgroup -type d -name '*$U*' | head -1); echo 1 > \$G/cgroup.freeze; sleep .5; cat \$G/cgroup.events; P=\$(head -1 \$(ls -d \$G/*/ | tail -1)cgroup.procs); grep State /proc/\$P/status; ls -l /proc/\$P/root/tmp | sed 1d"
kubectl get pod $W --no-headers
