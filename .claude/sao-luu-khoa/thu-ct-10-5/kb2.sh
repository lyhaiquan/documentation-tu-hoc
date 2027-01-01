. $(dirname $0)/lib6.sh; B=busybox:1.37
cat <<'Y' | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: kin, labels: { app: kin } }, spec: { terminationGracePeriodSeconds: 1, containers: [ { name: app, image: "registry.k8s.io/pause:3.10.1", imagePullPolicy: IfNotPresent } ] } }
---
{ apiVersion: v1, kind: Pod, metadata: { name: u1, labels: { app: u1 } }, spec: { terminationGracePeriodSeconds: 1, containers: [ { name: app, image: "busybox:1.37", securityContext: { runAsUser: 1000 }, command: [ sh, -c, "echo xin chao > /tmp/a; exec sleep 9999" ] } ] } }
Y
sleep 8; p kubectl get pods
echo "== 1 không có shell"; p kubectl exec kin -- sh
echo "== 2 debug pod không shell"; kubectl debug kin --image=$B --profile=general --target=app -c d1 -- sh -c 'ps -o pid,user,args; ls -l /proc/1/root/; id -u' 2>&1 | tail -1; sleep 5; kubectl logs kin -c d1
echo "== 3 debug là root, app là 1000"; for f in general restricted baseline sysadmin; do kubectl debug u1 --image=$B --profile=$f --target=app -c d-$f -- sh -c 'id -u; grep CapEff /proc/self/status; cat /proc/1/root/tmp/a' >/dev/null 2>&1; done; sleep 9; for f in general restricted baseline sysadmin; do echo "-- $f $(kubectl get pod u1 -o jsonpath="{.spec.ephemeralContainers[?(@.name=='d-$f')].securityContext}")"; kubectl logs u1 -c d-$f 2>&1 | head -4; done
kubectl get pod u1 -o jsonpath='{range .status.ephemeralContainerStatuses[*]}{.name} {.state.waiting.reason} {.state.waiting.message}{"\n"}{end}' | cut -c1-200
echo "== 4 pod khởi động lại không"; kubectl get pod u1 kin
