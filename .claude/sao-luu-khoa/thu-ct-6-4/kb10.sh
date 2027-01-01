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
kl(){ kubectl get --raw /api/v1/nodes/node-0/proxy/stats/summary | python3 -c 'import json,sys; print(json.load(sys.stdin)["node"]["memory"]["availableBytes"]//1048576)'; }
ma(){ CHO=8 nut node-0 'awk "/MemAvailable/{print int(\$2/1024)}" /proc/meminfo' 2>/dev/null | tr -dc 0-9; }
echo "== 3 quá RAM"; pod phinh 'limits: { memory: 32Mi }' 'echo bat dau; tail /dev/zero' | kubectl apply -f - >/dev/null
for i in $(seq 40); do [ -n "$(kubectl get pod phinh -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason}')" ] && break; sleep 1; done
p kubectl get pod phinh; p kubectl get pod phinh -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason} {.status.containerStatuses[0].lastState.terminated.exitCode}'; echo; kubectl delete pod phinh --now >/dev/null
echo "== 7 node cạn RAM"
pod dam 'requests: { cpu: 100m, memory: 64Mi }, limits: { cpu: 100m, memory: 64Mi }' 'sleep 9999' | kubectl apply -f - >/dev/null
nap(){ echo "i=0; while [ \$i -lt $1 ]; do dd if=/dev/zero of=/v/\$i bs=1M count=2 2>/dev/null; i=\$((i+1)); sleep $2; done; sleep 9999"; }
VM=1 pod trong-muc 'requests: { memory: 300Mi }' "$(nap 100 .1)" | kubectl apply -f - >/dev/null
VM=1 pod vuot 'requests: { memory: 50Mi }' "$(nap 75 .1)" | kubectl apply -f - >/dev/null
kubectl wait --for=condition=Ready pod/dam pod/trong-muc pod/vuot --timeout=90s >/dev/null; sleep 35
A=$(kl); N=$((A/10*10-100)); echo "trước khi có tha: kernel nói còn $(ma)Mi, kubelet thấy còn ${A}Mi, đặt ngưỡng memory.available<${N}Mi"
nut node-0 "/lab/bat.sh tat kubelet; KUBELET_THEM='--eviction-hard=memory.available<${N}Mi' /lab/bat.sh kubelet" >/dev/null 2>&1; sleep 12
VM=1 pod tha '' "$(nap 94 .2)" | kubectl apply -f - >/dev/null
T=$SECONDS; d=0; for i in $(seq 40); do s="$(kubectl get pods --no-headers | awk '{printf "%s=%s ",$1,$3}')"; echo "t=$((SECONDS-T))s kernel $(ma)Mi kubelet $(kl)Mi $s"; case "$s" in *Evicted*|*Error*|*Failed*) d=$((d+1));; esac; [ $d -ge 4 ] && break; sleep 2; done
kubectl get node node-0 -o jsonpath='MemoryPressure={.status.conditions[?(@.type=="MemoryPressure")].status}'; echo
p kubectl get pods; for x in tha vuot trong-muc dam; do echo "$x: $(kubectl get pod $x -o jsonpath='{.status.reason} | {.status.message}')"; done
p kubectl get node node-0 -o jsonpath='{.spec.taints}'; echo; n0 'grep -iE "eviction manager: (must|pods ranked|pod is evicted|attempting)" /var/log/kubelet.log | cut -c1-300 | head -8'
