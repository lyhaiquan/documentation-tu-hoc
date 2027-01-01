. $(dirname $0)/lib6.sh
echo "== 1 dựng"; p kubectl create configmap cau-hinh --from-literal=GIA=100 --from-literal=app.conf="gia = 100"; p kubectl create secret generic mat --from-literal=khoa=gia-tri-thu
cat <<Y | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: app }
spec:
  nodeName: node-0
  terminationGracePeriodSeconds: 1
  containers:
  - name: c
    image: busybox:1.37
    command: [ sh, -c, 'sleep 99999' ]
    env: [ { name: GIA, valueFrom: { configMapKeyRef: { name: cau-hinh, key: GIA } } } ]
    volumeMounts:
    - { name: ch, mountPath: /etc/app }
    - { name: ch, mountPath: /etc/le/app.conf, subPath: app.conf }
    - { name: mat, mountPath: /etc/mat }
  volumes: [ { name: ch, configMap: { name: cau-hinh } }, { name: mat, secret: { secretName: mat } } ]
Y
kubectl wait --for=condition=Ready pod/app --timeout=60s
xem(){ kubectl exec app -- sh -c 'echo "env GIA=$GIA | volume: $(cat /etc/app/app.conf) | subPath: $(cat /etc/le/app.conf)"'; }
p kubectl exec app -- ls -la /etc/app; xem; p kubectl exec app -- sh -c 'grep -E " /etc/(app|mat|le)" /proc/mounts'
kubectl exec app -- sh -c 'exec 3</etc/app/app.conf; for i in $(seq 1500); do a=$(readlink /etc/app/..data); [ "$a" != "$b" ] && echo "$(date +%s) ..data -> $a"; b=$a; sleep .1; done' > doi & 
echo "== 2 sửa"; for g in 200 300; do a=$(date +%s%N); echo "sửa lúc $(date +%s)"; kubectl patch configmap cau-hinh -p "{\"data\":{\"GIA\":\"$g\",\"app.conf\":\"gia = $g\"}}"; for i in $(seq 300); do [ "$(kubectl exec app -- cat /etc/app/app.conf)" = "gia = $g" ] && break; sleep .3; done; echo "[volume đổi sau $(giay $a) s]"; xem; sleep 7; done
cat doi; p kubectl exec app -- ls -la /etc/app
p kubectl get pod app
echo "== 3 khởi động lại container"; kubectl exec app -- sh -c 'kill -9 -1' ; n0 'crictl ps -q --name c | head -1 | xargs crictl stop -t 0' | tail -1; sleep 12; p kubectl get pod app; xem
echo "== 4 immutable"; p kubectl create configmap ban-1 --from-literal=GIA=1; p kubectl patch configmap ban-1 -p '{"immutable":true}'; p kubectl patch configmap ban-1 -p '{"data":{"GIA":"2"}}'; p kubectl patch configmap ban-1 -p '{"immutable":false}'
echo "== 5 thiếu key"; kubectl run thieu --image=busybox:1.37 --overrides='{"spec":{"nodeName":"node-0","containers":[{"name":"c","image":"busybox:1.37","command":["sleep","99"],"env":[{"name":"X","valueFrom":{"configMapKeyRef":{"name":"khong-co","key":"X"}}}]}]}}'; sleep 6; p kubectl get pod thieu; kubectl get events --field-selector involvedObject.name=thieu -o custom-columns=REASON:.reason,MESSAGE:.message --no-headers | tail -1
echo "== 6 băm vào annotation"; h(){ kubectl get cm cau-hinh -o jsonpath='{.data}' | sha256sum | cut -c1-12; }
kubectl create deployment web --image=nginx:1.29-alpine >/dev/null; kubectl rollout status deploy/web --timeout=60s | tail -1
for g in 300 300 400; do kubectl patch configmap cau-hinh -p "{\"data\":{\"GIA\":\"$g\"}}"; echo "băm $(h)"; kubectl patch deploy web -p "{\"spec\":{\"template\":{\"metadata\":{\"annotations\":{\"bam-cau-hinh\":\"$(h)\"}}}}}"; sleep 1; kubectl get rs -l app=web --no-headers | wc -l; done
echo "== 7 giới hạn"; head -c 1100000 /dev/zero | tr '\0' a > to; p kubectl create configmap to --from-file=to
echo "== 8 Secret"; p kubectl get secret mat -o jsonpath='{.data.khoa}'; echo; n0 "ls -la /var/lib/kubelet/pods/*/volumes/kubernetes.io~secret/mat/ | head; mount | grep 'secret/mat'"
