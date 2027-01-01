. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); python3 $D/reg.py > reg.log 2>&1 &
n0 'grep -n -A3 "config_path\|registry" /etc/containerd/config.toml; mkdir -p "/etc/containerd/certs.d/192.168.50.1:5000"; printf "server = \"http://192.168.50.1:5000\"\n[host.\"http://192.168.50.1:5000\"]\n  capabilities = [\"pull\",\"resolve\"]\n" > "/etc/containerd/certs.d/192.168.50.1:5000/hosts.toml"; containerd config dump 2>/dev/null | grep config_path'
R=192.168.50.1:5000
pod(){ cat <<Y | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { terminationGracePeriodSeconds: 1, restartPolicy: ${RP:-Always}, containers: [ { name: c, image: "$2", $3 } ] } }
Y
}
B=busybox:1.37
pod k-404 $R/khong/web:1; pod k-401 $R/mat/web:1; pod k-403 $R/cam/web:1; pod k-tat 192.168.50.1:5999/a:1; pod k-ten kho-khong-co.vi.du/web:1; pod k-sai 'web:1:2'; pod k-cam khong-co-san:1 'imagePullPolicy: Never'; pod k-treo $R/cham/web:1
pod c-1 $B 'command: [ sh, -c, "echo thieu bien DB_URL >&2; exit 1" ]'; pod c-0 $B 'command: [ sh, -c, "echo xong; exit 0" ]'; pod c-lenh $B 'command: [ khong-co-lenh ]'; pod c-shell $B 'command: [ sh, -c, "khong-co-lenh" ]'; pod c-quyen $B 'command: [ /etc/passwd ]'; pod c-term $B 'command: [ sh, -c, "sleep 3; kill -TERM $$" ]'; pod c-segv $B 'command: [ sh, -c, "sleep 1; kill -SEGV $$" ]'; pod c-oom $B 'command: [ sh, -c, "tail /dev/zero" ], resources: { limits: { memory: 32Mi } }'; pod c-song $B 'command: [ sh, -c, "sleep 999" ], livenessProbe: { exec: { command: [ "false" ] }, periodSeconds: 2, failureThreshold: 2 }'
pod c-cfg $B 'env: [ { name: A, valueFrom: { configMapKeyRef: { name: khong-co, key: a } } } ]'
sleep 45; p kubectl get pods
echo "== lý do chờ"; kubectl get pods -o json | python3 -c '
import json,sys
for p in json.load(sys.stdin)["items"]:
    for c in p["status"].get("containerStatuses",[]):
        s=c["state"]; l=c.get("lastState",{}).get("terminated",{}) ; k=list(s)[0] if s else "-"; v=s.get(k,{})
        print("%-9s %s %s | lần trước: %s %s sig=%s | %s"%(p["metadata"]["name"],k,v.get("reason",""),l.get("reason",""),l.get("exitCode",""),l.get("signal",""),(v.get("message") or l.get("message") or "")[:330]))'
echo "== sự kiện k-404"; kubectl get events --field-selector involvedObject.name=k-404 -o custom-columns=R:.reason,N:.count,M:.message --no-headers | cut -c1-300; echo "-- registry thấy"; grep -c . reg.log; grep khong reg.log | awk '{print $1,$2,$3,int($4-t0+.5); t0=$4}' | head -12
echo "== log"; p kubectl logs c-1; p kubectl logs c-1 --previous; p kubectl logs k-404; p kubectl logs c-lenh; kubectl get pod c-1 -o jsonpath='{.status.containerStatuses[0].lastState}{"\n"}'
echo "== secret kéo image sai chỗ"; kubectl create secret docker-registry kho --docker-server=sai.vi.du --docker-username=a --docker-password=b >/dev/null; kubectl create ns khac >/dev/null; sleep 1; cat <<Y | kubectl -n khac apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: x }, spec: { imagePullSecrets: [ { name: kho } ], containers: [ { name: c, image: "$R/mat/web:1" } ] } }
Y
sleep 8; kubectl -n khac get events -o custom-columns=R:.reason,M:.message --no-headers | cut -c1-260
