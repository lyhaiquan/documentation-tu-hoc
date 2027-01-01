. $(dirname $0)/lib6.sh
A=$(tr '\0' '\n' < /proc/$(pgrep -x kube-apiserver)/cmdline | tail -n +2 | tr '\n' ' '); printf 'apiVersion: audit.k8s.io/v1\nkind: Policy\nomitStages: [ RequestReceived ]\nrules:\n- { level: None, verbs: [ get, list, watch ] }\n- { level: None, users: [ quan-tri ], resources: [ { group: "", resources: [ nodes/status, pods/status, events ] } ] }\n- { level: Metadata }\n' > au.yaml
pkill -x kube-apiserver; sleep 1.5; kube-apiserver $A --audit-policy-file=au.yaml --audit-log-path=au.log >> api.log 2>&1 & for i in $(seq 40); do kubectl get --raw /readyz >/dev/null 2>&1 && break; sleep .5; done; sleep 4
dep(){ cat <<Y | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1, namespace: $2 }
spec: { replicas: $3, strategy: { rollingUpdate: { maxUnavailable: 1, maxSurge: 1 } }, selector: { matchLabels: { app: $1 } }, template: { metadata: { labels: { app: $1 } }, spec: { $4 tolerations: [ { key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 15 }, { key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 15 } ], containers: [ { name: c, image: "$5" } ] } } }
Y
}
kubectl create ns gac >/dev/null; kubectl create ns shop >/dev/null; dep gac gac 1 'nodeName: node-3,' gac:1; dep web shop 6 '' web:1; dep tien shop 3 '' tien:1; sleep 6; p kubectl get pods -A -o wide | awk '{print $1,$2,$4,$8}' | column -t
G=$(kubectl -n gac get pod -o name); cat <<'Y' | kubectl apply -f - >/dev/null
{ apiVersion: admissionregistration.k8s.io/v1, kind: ValidatingWebhookConfiguration, metadata: { name: gac }, webhooks: [ { name: gac.vi.du, clientConfig: { url: "https://127.0.0.1:9443/x" }, rules: [ { apiGroups: [ "" ], apiVersions: [ v1 ], operations: [ CREATE ], resources: [ pods ] } ], failurePolicy: Ignore, timeoutSeconds: 1, sideEffects: None, admissionReviewVersions: [ v1 ] } ] }
Y
t0=$(date +%s); t(){ echo "t=$(( $(date +%s)-t0 ))s $*"; }; xem(){ kubectl -n shop get deploy --no-headers | awk '{printf "%s %s  ",$1,$2}'; echo "| node: $(kubectl get nodes --no-headers | awk '{printf "%s ",$2}')"; }
echo "== sự cố"; t "node-3 chết, webhook trên đó chết theo"; kubectl annotate node node-3 gia/tat=1 >/dev/null; kubectl patch validatingwebhookconfiguration gac --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Fail"}]' >/dev/null
sleep 4; t "deploy web:2 (bản hỏng, pod không sẵn sàng)"; kubectl -n shop patch deploy web -p '{"spec":{"template":{"metadata":{"annotations":{"gia/ready":"false"}},"spec":{"containers":[{"name":"c","image":"web:2"}]}}}}' >/dev/null
cu=; for i in $(seq 38); do n=$(xem); [ "$n" != "$cu" ] && t "$n"; cu=$n; sleep 2; done
echo "== nhìn"; p kubectl -n shop get pods -o wide | awk '{print $1,$2,$3,$4,$5,$7}' | column -t; kubectl -n shop get events --sort-by=.lastTimestamp -o custom-columns=R:.reason,N:.count,O:.involvedObject.name,M:.message --no-headers | grep -v "Scheduled\|SuccessfulCreate\|ScalingRep" | tail -5 | cut -c1-260
echo "== thử quay lui trước"; t; kubectl -n shop rollout undo deploy web; sleep 8; t "$(xem)"; echo "== mở webhook"; kubectl patch validatingwebhookconfiguration gac --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Ignore"}]' ; for i in $(seq 25); do n=$(xem); [ "$n" != "$cu" ] && t "$n"; cu=$n; case "$n" in *"tien 3/3  web 6/6"*) break;; esac; sleep 1; done
echo "== audit: các lệnh đổi trạng thái"; python3 - <<'P'
import json
t0=None
for l in open('au.log'):
    e=json.loads(l); r=e.get('objectRef',{}); u=e['user']['username']; 
    if r.get('resource') in ('events','leases','endpointslices','endpoints','tokenreviews','subjectaccessreviews','serviceaccounts','configmaps') or r.get('subresource') in('status','binding','token') or e['verb'] in('delete','deletecollection') and r.get('resource')=='pods' and u=='quan-tri': continue
    print(e['requestReceivedTimestamp'][11:19],e['verb'],r.get('resource'),(r.get('namespace','')+'/'+r.get('name','')),u.replace('system:serviceaccount:kube-system:',''),e.get('responseStatus',{}).get('code'))
P
