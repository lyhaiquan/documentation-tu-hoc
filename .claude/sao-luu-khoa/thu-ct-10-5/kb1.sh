. $(dirname $0)/lib6.sh; B=busybox:1.37
cat <<'Y' | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: kin, labels: { app: kin } }, spec: { terminationGracePeriodSeconds: 1, containers: [ { name: app, image: "registry.k8s.io/pause:3.10" } ] } }
---
{ apiVersion: v1, kind: Pod, metadata: { name: web, labels: { app: web } }, spec: { terminationGracePeriodSeconds: 1, securityContext: { runAsUser: 1000 }, containers: [ { name: app, image: "busybox:1.37", env: [ { name: MAT_KHAU, value: bi-mat } ], command: [ sh, -c, "echo xin chao > /tmp/index.html; exec httpd -f -p 8080 -h /tmp" ], resources: { limits: { memory: 32Mi } } } ] } }
---
{ apiVersion: v1, kind: Pod, metadata: { name: chet, labels: { app: chet } }, spec: { terminationGracePeriodSeconds: 1, containers: [ { name: app, image: "busybox:1.37", command: [ sh, -c, "exit 3" ], livenessProbe: { exec: { command: [ "true" ] } } } ] } }
Y
n0 'crictl images' | head; sleep 12; p kubectl get pods
echo "== 1 không có shell"; p kubectl exec kin -- sh -c id
dbg(){ kubectl debug "$@" 2>&1; }
echo "== 2 không --target"; dbg web --image=$B --profile=general -c d1 -- sh -c 'ps -o pid,args; wget -qO- http://127.0.0.1:8080/; id; sleep 1' ; sleep 6; kubectl logs web -c d1
echo "== 3 có --target"; dbg web --image=$B --profile=general --target=app -c d2 -- sh -c 'id; ps -o pid,user,args; ls -l /proc/1/root/tmp; cat /proc/1/root/tmp/index.html; tr "\0" "\n" < /proc/1/environ | grep MAT; netstat -ltn'; sleep 6; kubectl logs web -c d2
echo "== 4 profile sysadmin / netadmin / restricted"; for f in legacy restricted netadmin sysadmin; do dbg web --image=$B --profile=$f --target=app -c d-$f -- sh -c 'id -u; grep CapEff /proc/self/status; cat /proc/1/root/tmp/index.html' >/dev/null; done; sleep 9; for f in legacy restricted netadmin sysadmin; do echo "-- $f"; kubectl get pod web -o jsonpath="{.spec.ephemeralContainers[?(@.name=='d-$f')].securityContext}{'\n'}"; kubectl logs web -c d-$f 2>&1; done
p kubectl get pod web; kubectl get pod web -o jsonpath='{range .status.ephemeralContainerStatuses[*]}{.name} {.state}{"\n"}{end}' | cut -c1-200
echo "== 5 không gỡ được"; kubectl patch pod web --subresource=ephemeralcontainers --type=json -p '[{"op":"remove","path":"/spec/ephemeralContainers"}]' 2>&1 | cut -c1-300
echo "== 6 sao chép pod chết"; dbg chet --copy-to=chet-soi --container=app -- sh -c 'sleep 999'; sleep 6; p kubectl get pods; kubectl get pod chet-soi -o jsonpath='nhãn={.metadata.labels} probe={.spec.containers[0].livenessProbe} lệnh={.spec.containers[0].command}{"\n"}'; kubectl exec chet-soi -- sh -c 'exit 3'; echo "mã $?"
echo "== 7 node"; dbg node/node-0 --image=$B --profile=sysadmin -- sh -c 'id -u; ls /host | head -5; chroot /host sh -c "crictl ps | head -3; hostname"' ; sleep 7; N=$(kubectl get pods -o name | grep node-debugger); kubectl logs $N; kubectl get $N -o jsonpath='pid={.spec.hostPID} net={.spec.hostNetwork} ipc={.spec.hostIPC} vol={.spec.volumes[?(@.name=="host-root")].hostPath.path}{"\n"}'; p kubectl get pods
echo "== 8 quyền"; kubectl create role xem --verb=get,list --resource=pods,pods/log >/dev/null; kubectl create rolebinding xem --role=xem --user=lan >/dev/null; kubectl create role sua --verb=patch,update --resource=pods >/dev/null; kubectl create rolebinding sua --role=sua --user=lan >/dev/null; kubectl debug web --image=$B -c z --as=lan -- true 2>&1 | tail -1; kubectl label ns default pod-security.kubernetes.io/enforce=restricted >/dev/null 2>&1; kubectl debug kin --image=$B -c z2 --profile=sysadmin -- true 2>&1 | tail -1 | cut -c1-300
