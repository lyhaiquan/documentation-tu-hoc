r(){ echo "\$ kubectl $*"; kubectl "$@"; echo "-> ma thoat $?"; }
T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443
echo "== audit"
kubectl create ns so-sach >/dev/null; sleep 2
kubectl create -n so-sach cm cau-hinh --from-literal=a=1 >/dev/null
kubectl create -n so-sach secret generic mat --from-literal=k=GIA-TRI-GIA >/dev/null
kubectl create -n so-sach cm x --from-literal=a=1 --as=lan 2>&1 | tail -1
kubectl --token=token-cu-het-han create -n so-sach cm y --from-literal=a=1 --validate=false 2>&1 | tail -1
kubectl run thu -n so-sach --image=nginx:1.29 >/dev/null
sleep 2
cat > doc.py <<'P'
import json
for l in open('/tmp/k8s/audit.log'):
    e=json.loads(l); o=e.get('objectRef',{})
    if o.get('namespace')!='so-sach': continue
    a=e.get('annotations',{})
    print(e['level'], e['stage'], e.get('user',{}).get('username') or '-', e['verb'], o.get('resource'), e.get('responseStatus',{}).get('code'), a.get('authorization.k8s.io/decision','-'), '+requestObject' if 'requestObject' in e else '', '+responseObject' if 'responseObject' in e else '')
for l in open('/tmp/k8s/audit.log'):
    e=json.loads(l)
    if e['verb']=='create' and e.get('responseStatus',{}).get('code')==403:
        e.pop('auditID',None); e.get('user',{}).pop('uid',None); e.pop('sourceIPs',None); print(json.dumps(e)); break
P
python3 doc.py
echo "== flowschemas"
r get flowschemas
r get prioritylevelconfigurations
echo "== quan tri roi vao lan nao"
curl -sk -D h.txt -o /dev/null -H "Authorization: Bearer $T" $A/api/v1/namespaces/default/pods; grep -iE '^(HTTP|x-kubernetes-pf)' h.txt
echo "exempt uid: $(kubectl get flowschema exempt -o jsonpath={.metadata.uid})"
kubectl create ns on >/dev/null
python3 -c 'import json
items=[{"apiVersion":"v1","kind":"ConfigMap","metadata":{"name":"to-%d"%i,"namespace":"on"},"data":{"d":"x"*20000}} for i in range(150)]
json.dump({"apiVersion":"v1","kind":"List","items":items},open("to.json","w"))'
kubectl create -f to.json >/dev/null
kubectl create clusterrolebinding xem-cm --clusterrole=view --user=on-ao >/dev/null
kubectl create clusterrolebinding xem-cm2 --clusterrole=view --user=binh >/dev/null
cat > apf.yaml <<'Y'
apiVersion: flowcontrol.apiserver.k8s.io/v1
kind: PriorityLevelConfiguration
metadata: {name: lan-hep}
spec:
  type: Limited
  limited:
    nominalConcurrencyShares: 1
    lendablePercent: 0
    borrowingLimitPercent: 0
    limitResponse: {type: Reject}
---
apiVersion: flowcontrol.apiserver.k8s.io/v1
kind: FlowSchema
metadata: {name: script-on-ao}
spec:
  matchingPrecedence: 500
  priorityLevelConfiguration: {name: lan-hep}
  distinguisherMethod: {type: ByUser}
  rules:
  - subjects:
    - kind: User
      user: {name: on-ao}
    resourceRules:
    - apiGroups: ["*"]
      resources: ["*"]
      verbs: ["*"]
      namespaces: ["*"]
Y
r apply -f apf.yaml
sleep 5
kubectl get --raw /debug/api_priority_and_fairness/dump_priority_levels | grep -E '^(PriorityLevelName|lan-hep|global-default|workload-low|exempt)'
kubectl get --raw /metrics | grep -E 'apiserver_flowcontrol_nominal_limit_seats\{priority_level="(lan-hep|global-default|workload-low)"'
U=$A/api/v1/namespaces/on/configmaps
mkdir dau
seq 200 | xargs -P 50 -I{} curl -sk -o /dev/null -D dau/{} -w '%{http_code}\n' -H "Authorization: Bearer $T" -H "Impersonate-User: on-ao" $U > ma.txt &
sleep 1
for i in 1 2 3 4 5; do curl -sk -o /dev/null -w 'binh: %{http_code}\n' -H "Authorization: Bearer $T" -H "Impersonate-User: binh" $U; done
wait
echo "200 request cua on-ao, 50 luong:"; sort ma.txt | uniq -c
f=$(grep -l ' 429' dau/* | head -1); grep -iE '^(HTTP|x-kubernetes-pf|retry-after|content-type)' $f
echo "flowschema uid: $(kubectl get flowschema script-on-ao -o jsonpath={.metadata.uid})"
echo "level uid: $(kubectl get prioritylevelconfiguration lan-hep -o jsonpath={.metadata.uid})"
curl -sk -H "Authorization: Bearer $T" -H "Impersonate-User: on-ao" $U -o /dev/null -w 'mot request don le: %{http_code}\n'
mkdir than
seq 60 | xargs -P 30 -I{} curl -sk -o than/{} -H "Authorization: Bearer $T" -H "Impersonate-User: on-ao" $U
f=$(grep -L ConfigMapList than/* | head -1); echo "than cua mot 429: $(head -c 200 $f)"
kubectl get --raw /metrics | grep -E '^apiserver_flowcontrol_rejected_requests_total'
echo "== webhook chet"
kubectl create ns hook >/dev/null; kubectl create ns shop >/dev/null; sleep 2
kubectl create deploy gac -n hook --image=gac:1 --replicas=0 >/dev/null; kubectl expose deploy gac -n hook --port=443 >/dev/null
cat > wh.yaml <<'Y'
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata: {name: gac-cong}
webhooks:
- name: gac.example.com
  clientConfig:
    service: {name: gac, namespace: hook, path: /kiem}
  rules:
  - apiGroups: [""]
    apiVersions: ["v1"]
    operations: ["CREATE"]
    resources: ["pods"]
  failurePolicy: Fail
  timeoutSeconds: 5
  sideEffects: None
  admissionReviewVersions: ["v1"]
Y
r apply -f wh.yaml; sleep 3
kubectl scale deploy gac -n hook --replicas=1 >/dev/null
kubectl create deploy web -n shop --image=nginx:1.29 >/dev/null
sleep 8
r run thu -n shop --image=nginx:1.29
r get deploy -A
r get pods -n hook
r get pods -n shop
kubectl get events -n hook --field-selector reason=FailedCreate -o 'jsonpath={.items[-1:].message}{"\n"}'
echo "-- thoat: doi failurePolicy thanh Ignore"
t0=$SECONDS; r patch validatingwebhookconfiguration gac-cong --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Ignore"}]'
kubectl rollout status deploy/gac -n hook --timeout=40s; kubectl rollout status deploy/web -n shop --timeout=40s; echo "hai deployment du pod sau $((SECONDS-t0)) giay"
