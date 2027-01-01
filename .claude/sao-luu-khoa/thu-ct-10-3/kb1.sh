. $(dirname $0)/lib6.sh
kubectl describe node node-0 | sed -n '/^Capacity/,/^System Info/p'
pod(){ cat <<Y | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { terminationGracePeriodSeconds: 1, volumes: [ { name: d, emptyDir: {} }, { name: m, emptyDir: { medium: Memory } } ], containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "$2" ], volumeMounts: [ { name: d, mountPath: /d }, { name: m, mountPath: /m } ], resources: { requests: { memory: 32Mi }, limits: { memory: ${3:-96Mi} } } } ] } }
Y
}
pod dem 'sleep 9999'; kubectl wait --for=condition=Ready pod/dem --timeout=60s >/dev/null
cg(){ U=$(kubectl get pod $1 -o jsonpath='{.metadata.uid}'); C=$(kubectl get pod $1 -o jsonpath='{.status.containerStatuses[0].containerID}'); C=${C#*//}; n0 "G=\$(find /sys/fs/cgroup -type d -name '*$C*' | head -1); cd \$G; awk '{printf \"current=%.1fMi \",\$1/1048576}' memory.current; awk '/^(anon|file|kernel|shmem|inactive_file|active_file|sock|slab) /{printf \"%s=%.1f \",\$1,\$2/1048576; v[\$1]=\$2} END{print \"\"}' memory.stat; awk -v c=\$(cat memory.current) '/^inactive_file /{printf \"working_set=%.1fMi\n\",(c-\$2)/1048576}' memory.stat; tr '\n' ' ' < memory.events; echo \"max=\$(cat memory.max) oom.group=\$(cat memory.oom.group)\"; [ -f memory.peak ] && awk '{printf \"peak=%.1fMi\n\",\$1/1048576}' memory.peak"; }
echo "== 1 lúc đầu"; cg dem
echo "== 2 đọc ghi file 300 MB, limit 96Mi"; kubectl exec dem -- sh -c 'dd if=/dev/zero of=/d/to bs=1M count=300 2>&1 | tail -1; cat /d/to > /dev/null'; cg dem; kubectl get pod dem --no-headers
echo "== 3 đọc lại lần hai (active_file)"; kubectl exec dem -- sh -c 'rm /d/to; dd if=/dev/zero of=/d/nho bs=1M count=40 2>/dev/null; sync; for i in 1 2 3 4; do cat /d/nho >/dev/null; done'; cg dem
echo "== 4 file trong RAM"; kubectl exec dem -- sh -c 'dd if=/dev/zero of=/m/x bs=1M count=40 2>/dev/null'; cg dem
echo "== metrics"; kubectl get --raw /api/v1/nodes/node-0/proxy/metrics/resource | grep 'container_memory_working_set_bytes{container="c"'; sleep 12; kubectl get --raw /api/v1/nodes/node-0/proxy/metrics/resource | grep 'container_memory_working_set_bytes{container="c"'
echo "== 5 tiến trình con ăn RAM, tiến trình chính chỉ ngủ"; pod con 'tail /dev/zero & wait; echo con chet, cha con song; sleep 9999'; sleep 14; kubectl get pod con --no-headers; kubectl get pod con -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason} {.status.containerStatuses[0].lastState.terminated.exitCode}{"\n"}'; kubectl logs con --previous; n0 'dmesg | grep -i "killed process\|oom_group\|oom.group\|constraint=" | tail -4 | cut -c1-260'; cg con
echo "== 6 tăng dần"; pod ro 'x=; while :; do x=\"$x$(head -c 1000000 /dev/zero | tr \"\\0\" a)\"; sleep .3; done' 64Mi; for i in $(seq 14); do sleep 2; cg ro 2>/dev/null | head -1 | cut -c1-60; done; kubectl get pod ro --no-headers; kubectl get pod ro -o jsonpath='{.status.containerStatuses[0].lastState}{"\n"}'
