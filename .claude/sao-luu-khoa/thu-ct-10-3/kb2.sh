. $(dirname $0)/lib6.sh
cat <<'Y' | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: dem }, spec: { terminationGracePeriodSeconds: 1, volumes: [ { name: d, emptyDir: {} } ], containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "sleep 9999" ], volumeMounts: [ { name: d, mountPath: /d } ], resources: { requests: { memory: 32Mi }, limits: { memory: 96Mi } } } ] } }
Y
kubectl wait --for=condition=Ready pod/dem --timeout=60s >/dev/null
echo "== dd 300 MB"; kubectl exec dem -- sh -c 'dd if=/dev/zero of=/d/to bs=1M count=300 2>&1 | tail -1'
C=$(kubectl get pod dem -o jsonpath='{.status.containerStatuses[0].containerID}'); C=${C#*//}
echo "== events ở hai mức"; n0 "G=\$(find /sys/fs/cgroup -type d -name '*$C*' | head -1); for g in \$G \$G/..; do echo \"max=\$(cat \$g/memory.max) \$(tr '\n' ' ' < \$g/memory.events)\"; done; echo local; tr '\n' ' ' < \$G/memory.events.local"
echo "== trong container thấy gì"; p kubectl exec dem -- free -m; p kubectl exec dem -- cat /sys/fs/cgroup/memory.max /sys/fs/cgroup/memory.current
echo "== hai lệnh cùng lúc: con chết, exec"; kubectl exec dem -- sh -c 'tail /dev/zero; echo ma=$?'; sleep 4; kubectl get pod dem --no-headers; kubectl get pod dem -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason} {.status.containerStatuses[0].lastState.terminated.exitCode}{"\n"}'
echo "== cgroup của container mới sau khi bị giết"; C=$(kubectl get pod dem -o jsonpath='{.status.containerStatuses[0].containerID}'); C=${C#*//}; n0 "G=\$(find /sys/fs/cgroup -type d -name '*$C*' | head -1); for g in \$G \$G/..; do echo \"\$(tr '\n' ' ' < \$g/memory.events)\"; done"
