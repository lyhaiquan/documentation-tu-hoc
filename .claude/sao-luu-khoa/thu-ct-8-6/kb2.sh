. $(dirname $0)/lib6.sh
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: web }
spec: { terminationGracePeriodSeconds: 0, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, "mkdir /w; httpd -f -p 8080 -h /w" ] } ] }
Y
kubectl wait --for=condition=Ready pod/web --timeout=60s >/dev/null
kubectl exec web -- sh -c 'cp /bin/busybox /tmp/sleep; /tmp/sleep 9999 >/dev/null 2>&1 & sleep 1'
echo "== pid thuộc pod nào"; n0 'for p in $(pgrep -x sleep); do [ "$(readlink /proc/$p/exe)" = /tmp/sleep ] && { echo "pid $p  $(readlink /proc/$p/exe)"; cat /proc/$p/cgroup; }; done'; echo "uid pod web: $(kubectl get pod web -o jsonpath='{.metadata.uid}')"
echo "== đóng băng"; U=$(kubectl get pod web -o jsonpath='{.metadata.uid}'); n0 "G=\$(find /sys/fs/cgroup -type d -name '*$U*' | head -1); echo 1 > \$G/cgroup.freeze; sleep 1; grep frozen \$G/cgroup.events; P=\$(pgrep -x httpd); echo \"httpd: \$(grep State /proc/\$P/status)\"; ls -l /proc/\$P/root/tmp | tail -n +2"
p kubectl get pod web; echo "-- chờ kubelet"; sleep 8; p kubectl get pod web
