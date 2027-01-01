r(){ echo "$ kubectl $*"; kubectl "$@"; }
T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443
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
U=$A/api/v1/namespaces/on/configmaps
m(){ date +%s%3N; }
g(){ curl -sk -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $T" -H "Impersonate-User: $1" $U; }
t0=$(m)
( for i in $(seq 1000); do s=$(( $(m)-t0 )); c=$(g binh); echo "binh gui_luc=${s}ms xong_luc=$(( $(m)-t0 ))ms $c"; [ -f dung ] && break; sleep .05; done > binh.txt ) &
sleep 1
s=$(( $(m)-t0 ))
seq 200 | xargs -P 50 -I{} curl -sk -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $T" -H "Impersonate-User: on-ao" $U > ma.txt
e=$(( $(m)-t0 ))
kubectl get --raw /metrics | grep -E '^apiserver_flowcontrol_rejected_requests_total' > metric.txt
sleep 1; touch dung; wait
echo "on-ao: 200 request, 50 luong, tu ${s}ms den ${e}ms"; sort ma.txt | uniq -c
python3 - $s $e <<'P'
import sys,re
s,e=int(sys.argv[1]),int(sys.argv[2])
R=[(int(a),int(b),c) for a,b,c in re.findall(r'gui_luc=(\d+)ms xong_luc=(\d+)ms (\d+)',open('binh.txt').read())]
for ten,L in (('truoc',[r for r in R if r[1]<s]),('trong luc',[r for r in R if r[0]>=s and r[1]<=e]),('sau',[r for r in R if r[0]>e])):
    print('binh %s: %d request, ma %s'%(ten,len(L),sorted({r[2] for r in L})), end='')
    print(', vi du gui %dms xong %dms'%(L[0][0],L[0][1]) if L else '')
P
cat metric.txt
