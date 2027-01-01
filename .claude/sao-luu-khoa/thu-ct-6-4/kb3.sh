. $(dirname $0)/lib6.sh
pod(){ local vm= vo=; [ -n "$VM" ] && { vm=", volumeMounts: [ { name: v, mountPath: /v } ]"; vo="volumes: [ { name: v, emptyDir: { medium: Memory } } ]"; }; cat <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec:
  nodeName: ${NO:-node-0}
  terminationGracePeriodSeconds: 1
  restartPolicy: ${RP:-Always}
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, '$3' ], resources: { $2 } $vm } ]
  $vo
Y
}
cg(){ nut node-0 "d=\$(ls -d /sys/fs/cgroup/kubepods*/pod$1 /sys/fs/cgroup/kubepods*/*/pod$1 2>/dev/null | head -1); echo \$d; for q in \$d/*/; do [ \"\$(cat /proc/\$(head -1 \$q/cgroup.procs)/comm 2>/dev/null)\" != pause ] && cd \$q; done; for f in cpu.weight cpu.max memory.max; do echo \"\$f = \$(cat \$f)\"; done; p=\$(head -1 cgroup.procs); echo oom_score_adj = \$(cat /proc/\$p/oom_score_adj)"; }
echo "== 1 ba hạng"; pod dam 'requests: { cpu: 250m, memory: 64Mi }, limits: { cpu: 250m, memory: 64Mi }' 'sleep 9999' | kubectl apply -f -
pod vua 'requests: { cpu: 500m, memory: 100Mi }, limits: { cpu: "1" }' 'sleep 9999' | kubectl apply -f -
pod tha '' 'sleep 9999' | kubectl apply -f -
kubectl wait --for=condition=Ready pod/dam pod/vua pod/tha --timeout=60s >/dev/null
p kubectl get pods -o custom-columns=POD:.metadata.name,HANG:.status.qosClass
for x in dam vua tha; do echo "-- $x"; cg $(kubectl get pod $x -o jsonpath='{.metadata.uid}'); done
echo "== 2 kìm CPU"; V='t=$(date +%s); i=0; while [ $i -lt 400000 ]; do i=$((i+1)); done; echo xong sau $(( $(date +%s)-t )) giay; grep -E "usage_usec|nr_|throttled" /sys/fs/cgroup/cpu.stat; sleep 999'
pod kim 'limits: { cpu: 200m }' "$V" | kubectl apply -f - >/dev/null; pod thong '' "$V" | kubectl apply -f - >/dev/null
for i in $(seq 90); do [ -n "$(kubectl logs kim 2>/dev/null)" ] && break; sleep 1; done; sleep 1; p kubectl logs thong; p kubectl logs kim; kubectl delete pod kim thong --now >/dev/null
echo "== 3 quá RAM"; pod no 'limits: { memory: 32Mi }' 'echo bat dau; tail /dev/zero' | kubectl apply -f -; sleep 14; p kubectl get pod no; p kubectl get pod no -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason} {.status.containerStatuses[0].lastState.terminated.exitCode}'; echo; nut node-0 'dmesg | grep -iE "oom|Killed process" | tail -3 | cut -c1-260'; kubectl delete pod no --now >/dev/null
echo "== 4 đổi tài nguyên tại chỗ"; p kubectl patch pod dam --subresource resize -p '{"spec":{"containers":[{"name":"c","resources":{"requests":{"cpu":"500m"},"limits":{"cpu":"500m"}}}]}}'; sleep 5; cg $(kubectl get pod dam -o jsonpath='{.metadata.uid}'); p kubectl get pod dam; p kubectl get pod dam -o jsonpath='{.status.containerStatuses[0].resources}'; echo; p kubectl patch pod dam --subresource resize -p '{"spec":{"containers":[{"name":"c","resources":{"limits":{"cpu":"600m"}}}]}}'
echo "== 5 xếp chỗ theo request"; kubectl describe node node-0 | sed -n '/^Allocatable/,/^System/p;/^Allocated/,/^Events/p'; for i in 1 2 3; do pod to$i 'requests: { cpu: 1500m }' 'sleep 9999' | sed '/nodeName/d' | kubectl apply -f - ; done; sleep 6; p kubectl get pods -o wide; kubectl get events --field-selector involvedObject.name=to3 -o custom-columns=REASON:.reason,MESSAGE:.message --no-headers; n0 'cat /proc/loadavg'
