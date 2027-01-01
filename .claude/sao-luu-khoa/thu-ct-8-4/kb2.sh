. $(dirname $0)/lib6.sh
kubectl create secret generic db --from-literal=mk=mat-khau-that >/dev/null; sleep 1; cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: bien }
spec: { terminationGracePeriodSeconds: 0, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "sleep 9999 & wait" ], env: [ { name: MK, valueFrom: { secretKeyRef: { name: db, key: mk } } } ] } ] }
---
apiVersion: v1
kind: Pod
metadata: { name: tep }
spec: { terminationGracePeriodSeconds: 0, securityContext: { runAsUser: 1000, fsGroup: 1000 }, volumes: [ { name: s, secret: { secretName: db, defaultMode: 0400 } } ], containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "sleep 9999 & wait" ], volumeMounts: [ { name: s, mountPath: /s, readOnly: true } ] } ] }
Y
kubectl wait --for=condition=Ready pod --all --timeout=60s >/dev/null
echo "== biến môi trường: tiến trình con cũng có"; kubectl exec bien -- sh -c 'for p in 1 $(pgrep sleep); do echo "$(cat /proc/$p/comm): $(tr "\0" "\n" < /proc/$p/environ | grep MK)"; done'
echo "== containerd ghi vào đĩa"; n0 'crictl inspect $(crictl ps -q --name c --label io.kubernetes.pod.name=bien) | grep -n "MK=\|\"MK\"" | head -3; grep -l -r "mat-khau-that" /run/containerd/io.containerd.runtime.v2.task /var/lib/containerd/io.containerd.metadata.v1.bolt 2>/dev/null | sed "s/[0-9a-f]\{50,\}/…/"'
echo "== file"; kubectl exec tep -- sh -c 'ls -lL /s; cat /s/mk; echo; mount | grep " /s "; tr "\0" "\n" < /proc/1/environ | grep -c MK'
echo "== từ node"; n0 'mount | grep secret | head -2 | sed "s/[0-9a-f-]\{36\}/<uid>/"; cat /var/lib/kubelet/pods/*/volumes/kubernetes.io~secret/s/mk; echo; grep -l -r mat-khau-that /var/lib/containerd/io.containerd.metadata.v1.bolt /var/lib/kubelet 2>/dev/null | sed "s/[0-9a-f-]\{36\}/<uid>/"'
p kubectl describe pod bien | grep -A2 Environment
