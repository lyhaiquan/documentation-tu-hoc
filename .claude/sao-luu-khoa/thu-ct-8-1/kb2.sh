. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd)
LD_LIBRARY_PATH= gcc -static -O1 $D/ai.c -o ai; gui node-0 ai /lab/ai; nut node-0 'chmod 4755 /lab/ai; mkdir -p /var/lib/kubelet/seccomp; echo "{\"defaultAction\":\"SCMP_ACT_ALLOW\",\"syscalls\":[{\"names\":[\"mkdir\",\"mkdirat\"],\"action\":\"SCMP_ACT_ERRNO\",\"errnoRet\":1}]}" > /var/lib/kubelet/seccomp/cam-mkdir.json'
cat > thu.sh <<'T'
t(){ n=$1; shift; r=$("$@" 2>&1); m=$?; if [ $m = 0 ] || { [ "$1" = timeout ] && [ $m = 143 -o $m = 124 ]; }; then echo "$n|được"; else r=$(echo "$r" | tail -1); echo "$n|${r##*: }"; fi; }
t "chown" chown 5 /tmp/f
nc -l -p 80 >/dev/null 2>/tmp/nc & sleep 1; if kill $! 2>/dev/null; then echo "cổng 80|được"; else echo "cổng 80|$(sed "s/.*: //" /tmp/nc)"; fi
t "ping" ping -c1 -W1 127.0.0.1
t "mknod" mknod /tmp/n$$ c 1 3
mkdir -p /tmp/m; t "mount" mount -t tmpfs x /tmp/m
t "đổi hostname" hostname x
g(){ r=$(date -s @$(date +%s) 2>&1 >/dev/null); [ -z "$r" ] || { echo "$r"; return 1; }; }; t "đổi giờ" g
t "unshare -U" unshare -U true
t "ghi /etc" sh -c 'echo > /etc/thu'
T
kubectl create configmap thu --from-file=thu.sh >/dev/null
pod(){ cat <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec: { terminationGracePeriodSeconds: 1, $3 volumes: [ { name: t, configMap: { name: thu } }, { name: h, hostPath: { path: /lab } }, { name: tmp, emptyDir: {} } ],
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "touch /tmp/f; exec sleep 9999" ], securityContext: { $2 }, volumeMounts: [ { name: t, mountPath: /t }, { name: h, mountPath: /lab }, { name: tmp, mountPath: /tmp } ] } ] }
---
Y
}
{ pod mac-dinh ""; pod thuong "runAsUser: 1000"; pod bo-het "capabilities: { drop: [ ALL ] }"; pod chat "runAsUser: 1000, allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ ALL ] }, seccompProfile: { type: RuntimeDefault }"
pod loc "seccompProfile: { type: RuntimeDefault }"; pod dac-quyen "privileged: true"; pod ns-rieng "" "hostUsers: false,"; pod cam "seccompProfile: { type: Localhost, localhostProfile: cam-mkdir.json }"; } | kubectl apply -f - >/dev/null
kubectl wait --for=condition=Ready pod --all --timeout=100s 2>&1 | grep -v met; kubectl get pods --no-headers
for x in mac-dinh thuong bo-het chat loc dac-quyen ns-rieng cam; do echo "== $x"; kubectl exec $x -- sh -c 'grep -E "^(Uid|CapEff|CapBnd|NoNewPrivs|Seccomp):" /proc/1/status; echo uid_map $(cat /proc/1/uid_map); sh /t/thu.sh 2>/dev/null; /lab/ai; echo "cổng thường từ $(cat /proc/sys/net/ipv4/ip_unprivileged_port_start)"' 2>&1; done
echo "== giải nghĩa"; LD_LIBRARY_PATH= capsh --decode=00000000a80425fb
