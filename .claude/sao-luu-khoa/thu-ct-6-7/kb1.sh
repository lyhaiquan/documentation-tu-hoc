. $(dirname $0)/lib6.sh
nut node-0 'mkdir -p /dia/0 /dia/1 /dia/2'; nut node-1 'mkdir -p /dia/0 /dia/1 /dia/2'
{ echo 'apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata: { name: tai-cho }
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer'; for n in 0 1; do for i in 0 1; do echo "---
apiVersion: v1
kind: PersistentVolume
metadata: { name: dia-$n$i }
spec:
  capacity: { storage: 1Gi }
  accessModes: [ ReadWriteOnce ]
  storageClassName: tai-cho
  local: { path: /dia/$i }
  nodeAffinity: { required: { nodeSelectorTerms: [ { matchExpressions: [ { key: kubernetes.io/hostname, operator: In, values: [ node-$n ] } ] } ] } }"; done; done; } | kubectl apply -f - >/dev/null
sts(){ cat <<Y
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: db }
spec:
  serviceName: db
  replicas: ${2:-3}
  selector: { matchLabels: { app: db } }
  updateStrategy: { type: RollingUpdate, rollingUpdate: { partition: ${3:-0} } }
  template:
    metadata: { labels: { app: db } }
    spec:
      terminationGracePeriodSeconds: 2
      containers:
      - name: c
        image: busybox:1.37
        env: [ { name: BAN, value: "$1" } ]
        command: [ sh, -c, 'echo "\$(date +%s) \$HOSTNAME ban \$BAN" >> /data/so.txt; mkdir /w; ln -s /data/so.txt /w/index.html; exec httpd -f -p 80 -h /w' ]
        readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 }
        volumeMounts: [ { name: data, mountPath: /data } ]
  volumeClaimTemplates: [ { metadata: { name: data }, spec: { storageClassName: tai-cho, accessModes: [ ReadWriteOnce ], resources: { requests: { storage: 1Gi } } } } ]
Y
}
kubectl create service clusterip db --clusterip=None --tcp=80:80 >/dev/null
xem(){ a=$(date +%s%N); c=; while [ $(( ($(date +%s%N)-a)/1000000000 )) -lt $1 ]; do m=$(kubectl get pods -l app=db --no-headers 2>/dev/null | awk '{printf "%s %s %s | ",$1,$2,$3}'); [ "$m" != "$c" ] && { printf 't=%5ss %s\n' "$(giay $a)" "$m"; c=$m; }; sleep .2; done; }
echo "== 1 dựng"; sts 1 | kubectl apply -f -; xem 25; p kubectl get pods -l app=db -o wide; p kubectl get pvc
p kubectl get endpointslice -l kubernetes.io/service-name=db -o jsonpath='{range .items[*].endpoints[*]}{.hostname}{" "}{.addresses[0]}{"\n"}{end}'; p kubectl get pod db-1 -o jsonpath='{.spec.hostname}.{.spec.subdomain}{"  "}{.metadata.labels}'; echo
echo "== 2 xóa db-1"; U=$(kubectl get pod db-1 -o jsonpath='{.metadata.uid}' | cut -c1-8); kubectl delete pod db-1 --wait=false; xem 14; echo "uid $U… -> $(kubectl get pod db-1 -o jsonpath='{.metadata.uid}' | cut -c1-8)…"; p kubectl get pod db-1 -o wide; p kubectl exec db-1 -- cat /data/so.txt; p kubectl get pvc data-db-1
echo "== 3 thu nhỏ, phóng lại"; kubectl scale sts db --replicas=1; xem 12; p kubectl get pvc; kubectl scale sts db --replicas=3; xem 16; p kubectl exec db-2 -- cat /data/so.txt
echo "== 4 partition"; sts 2 3 2 | kubectl apply -f -; xem 14; for i in 0 1 2; do echo "db-$i: $(kubectl get pod db-$i -o jsonpath='{.spec.containers[0].env[0].value} {.metadata.labels.controller-revision-hash}')"; done; p kubectl get sts db -o jsonpath='{.status.currentRevision} {.status.updateRevision} {.status.updatedReplicas}'; echo; sts 2 3 0 | kubectl apply -f -; xem 22
echo "== 5 bản hỏng"; sts 3 | sed 's/busybox:1.37/busybox:9.99/' | kubectl apply -f -; xem 10; p kubectl get pods -l app=db; sts 2 | kubectl apply -f -; echo "[đã trả lại image đúng]"; xem 12; p kubectl get pods -l app=db; p kubectl delete pod db-2; xem 10
