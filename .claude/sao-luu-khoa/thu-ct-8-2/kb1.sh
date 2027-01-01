. $(dirname $0)/lib6.sh
B='image: "busybox:1.37"'; OK='allowPrivilegeEscalation: false, runAsNonRoot: true, capabilities: { drop: [ ALL ] }, seccompProfile: { type: RuntimeDefault }'
mk(){ cat > $1.yaml <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec: { $4 containers: [ { name: c, $B, $3 securityContext: { $2 } } ] }
Y
}
mk p1-trong "" ; mk p2-dac-quyen "privileged: true"; mk p3-o-dia "" "" 'volumes: [ { name: h, hostPath: { path: / } } ],'; mk p4-mang-node "" "" "hostNetwork: true,"; mk p5-pid-node "" "" "hostPID: true,"
mk p6-sys-admin "capabilities: { add: [ SYS_ADMIN ] }"; mk p7-net-bind "capabilities: { add: [ NET_BIND_SERVICE ] }"; mk p8-cong-node "" "ports: [ { containerPort: 80, hostPort: 80 } ],"; mk p9-khong-root "runAsNonRoot: true, runAsUser: 1000"; mk p10-chat "$OK"
for m in privileged baseline restricted; do kubectl create ns $m >/dev/null; kubectl label ns $m pod-security.kubernetes.io/enforce=$m >/dev/null; done
sleep 1; for i in p1-trong p2-dac-quyen p3-o-dia p4-mang-node p5-pid-node p6-sys-admin p7-net-bind p8-cong-node p9-khong-root p10-chat; do printf '%-14s' $i; for m in privileged baseline restricted; do kubectl -n $m apply --dry-run=server -f $i.yaml >/dev/null 2>&1 && printf '%-8s' qua || printf '%-8s' chặn; done; echo; done
echo "== lời báo"; for i in p2-dac-quyen p3-o-dia p6-sys-admin; do kubectl -n baseline apply -f $i.yaml 2>&1; done; echo "-- restricted"; for i in p1-trong p9-khong-root; do kubectl -n restricted apply -f $i.yaml 2>&1; done
echo "== namespace đang chạy"; kubectl create ns shop >/dev/null; kubectl -n shop apply -f p1-trong.yaml >/dev/null; kubectl -n shop apply -f p2-dac-quyen.yaml >/dev/null; sleep 3
p kubectl label --dry-run=server --overwrite ns shop pod-security.kubernetes.io/enforce=baseline
p kubectl label --overwrite ns shop pod-security.kubernetes.io/enforce=baseline pod-security.kubernetes.io/warn=restricted pod-security.kubernetes.io/audit=restricted; p kubectl -n shop get pods
kubectl -n shop delete pod p2-dac-quyen --grace-period=0 --force >/dev/null 2>&1; echo "-- tạo lại"; kubectl -n shop apply -f p2-dac-quyen.yaml 2>&1
echo "== Deployment"; cat > d.yaml <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata: { name: theo-doi }
spec: { replicas: 2, selector: { matchLabels: { app: td } }, template: { metadata: { labels: { app: td } }, spec: { hostNetwork: true, containers: [ { name: c, image: "busybox:1.37" } ] } } }
Y
p kubectl -n shop apply -f d.yaml; sleep 4; p kubectl -n shop get deploy theo-doi; kubectl -n shop get events --field-selector reason=FailedCreate -o custom-columns=M:.message --no-headers | head -1; kubectl -n shop get deploy theo-doi -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.reason}{"\n"}{end}'
echo "== sửa từng bước"; cat > ap.txt <<Y
chưa gì|
allowPrivilegeEscalation|allowPrivilegeEscalation: false
+ drop ALL|allowPrivilegeEscalation: false, capabilities: { drop: [ ALL ] }
+ runAsNonRoot|allowPrivilegeEscalation: false, capabilities: { drop: [ ALL ] }, runAsNonRoot: true
+ seccomp|$OK
Y
while IFS='|' read a b; do mk s "$b"; echo "-- $a"; kubectl -n restricted apply --dry-run=server -f s.yaml 2>&1 | sed 's/.*violates PodSecurity/violates PodSecurity/'; done < ap.txt
echo "== ghim phiên bản"; p kubectl label --overwrite ns shop pod-security.kubernetes.io/enforce-version=v1.24; kubectl label --overwrite ns shop pod-security.kubernetes.io/enforce=baselin 2>&1
echo "== ai được miễn"; kubectl -n restricted auth can-i create pods --as=system:serviceaccount:restricted:default
