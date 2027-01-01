. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); 
R=192.168.50.1:5000
pod(){ cat <<Y | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { terminationGracePeriodSeconds: 1, restartPolicy: ${RP:-Always}, containers: [ { name: c, image: "$2", $3 } ] } }
Y
}
B=busybox:1.37
pod c-1 $B 'command: [ sh, -c, "echo thieu bien DB_URL >&2; exit 1" ]'; pod c-0 $B 'command: [ sh, -c, "echo xong; exit 0" ]'; pod c-lenh $B 'command: [ khong-co-lenh ]'; pod c-shell $B 'command: [ sh, -c, "khong-co-lenh" ]'; pod c-quyen $B 'command: [ /etc/passwd ]'; pod c-term $B 'command: [ sh, -c, "sleep 3; kill -TERM $$" ]'; pod c-segv $B 'command: [ sh, -c, "sleep 1; kill -SEGV $$" ]'; pod c-oom $B 'command: [ sh, -c, "tail /dev/zero" ], resources: { limits: { memory: 32Mi } }'; pod c-song $B 'command: [ sh, -c, "sleep 999" ], livenessProbe: { exec: { command: [ "false" ] }, periodSeconds: 2, failureThreshold: 2 }'
pod c-cfg $B 'env: [ { name: A, valueFrom: { configMapKeyRef: { name: khong-co, key: a } } } ]'
for i in 1 2 3; do sleep 25; kubectl get pods --no-headers | awk '{printf "%s=%s(%s) ",$1,$3,$4}'; echo; done; p kubectl get pods
echo "== lý do chờ"; kubectl get pods -o json | python3 -c '
import json,sys
for p in json.load(sys.stdin)["items"]:
    for c in p["status"].get("containerStatuses",[]):
        s=c["state"]; l=c.get("lastState",{}).get("terminated",{}) ; k=list(s)[0] if s else "-"; v=s.get(k,{})
        print("%-9s %s %s | lần trước: %s %s sig=%s | %s"%(p["metadata"]["name"],k,v.get("reason",""),l.get("reason",""),l.get("exitCode",""),l.get("signal",""),(v.get("message") or l.get("message") or "")[:330]))'
echo "== log"; p kubectl logs c-1; p kubectl logs c-1 --previous; p kubectl logs c-lenh; for x in c-1 c-0 c-lenh c-oom c-term c-segv c-song; do echo "$x $(kubectl get pod $x -o jsonpath='{.status.containerStatuses[0].lastState.terminated.exitCode} {.status.containerStatuses[0].lastState.terminated.reason} {.status.containerStatuses[0].restartCount}')"; done
kubectl get events --field-selector involvedObject.name=c-song -o custom-columns=R:.reason,N:.count,M:.message --no-headers | cut -c1-200; kubectl get events --field-selector involvedObject.name=c-cfg -o custom-columns=R:.reason,N:.count,M:.message --no-headers | cut -c1-200
