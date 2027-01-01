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
echo "== 3 quá RAM"; pod phinh 'limits: { memory: 32Mi }' 'echo bat dau; tail /dev/zero' | kubectl apply -f -; sleep 14; p kubectl get pod phinh; p kubectl get pod phinh -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason} {.status.containerStatuses[0].lastState.terminated.exitCode}'; echo; nut node-0 'dmesg | grep -iE "oom|Killed process" | tail -3 | cut -c1-260'; kubectl delete pod phinh --now --now >/dev/null
echo "== 5 xếp chỗ theo request"; for i in 1 2 3 4 5; do pod to$i 'requests: { cpu: 1500m }' 'sleep 9999' | sed '/nodeName/d' | kubectl apply -f - ; done; sleep 12; p kubectl get pods -o wide; p kubectl get events --field-selector reason=FailedScheduling -o custom-columns=POD:.involvedObject.name,MESSAGE:.message --no-headers; n0 'cat /proc/loadavg'
