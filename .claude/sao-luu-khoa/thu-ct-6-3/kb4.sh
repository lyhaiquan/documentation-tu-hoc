. $(dirname $0)/lib6.sh
# pod và bộ luật cùng nằm trên node-0 nên dùng chung đồng hồ /proc/uptime
pod(){ cat <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1, labels: { app: x } }
spec:
  nodeName: $2
  terminationGracePeriodSeconds: 8
  containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'mkdir /w; echo ok > /w/index.html; httpd -f -p 80 -h /w & bao(){ read a b < /proc/uptime; echo TERM \$a; sleep 5; exit 0; }; trap bao TERM; sleep 9999 & wait \$!; sleep 9999' ], readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 } } ]
Y
}
pod giu node-1 | kubectl apply -f - ; for i in 1 2 3 4 5 6; do pod v$i node-0; echo ---; done | kubectl apply -f - >/dev/null
kubectl expose pod giu --port=80 --name=x --selector=app=x >/dev/null; kubectl wait --for=condition=Ready pod -l app=x --timeout=90s >/dev/null; sleep 8
for i in 1 2 3 4 5 6; do IP=$(kubectl get pod v$i -o jsonpath='{.status.podIP}')
nut node-0 "for i in \$(seq 70); do echo \$(cut -d' ' -f1 /proc/uptime) \$(nft list table ip kube-proxy | grep -c '$IP:80\\|$IP . 80'); done" > luat$i & l=$!; kubectl logs -f v$i > log$i & sleep 1.5
kubectl delete pod v$i --wait=false >/dev/null; wait $l; T=$(awk '/TERM/{print $2}' log$i); awk -v T=$T -v i=$i '$2==0&&!x{x=1; printf "lần %d: SIGTERM lúc %.2f, luật đổi trong khoảng %.2f–%.2f, tức %+.2f đến %+.2f s\n",i,T,c,$1,c-T,$1-T} {c=$1} END{if(!x) print "lần " i ": chưa thấy luật đổi, TERM=" T " cuối=" c}' luat$i; done
