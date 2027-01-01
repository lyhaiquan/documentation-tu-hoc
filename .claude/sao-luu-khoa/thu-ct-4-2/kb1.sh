r(){ echo "\$ kubectl $*"; kubectl "$@"; echo "-> ma thoat $?"; }
T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443
# c <nhãn> <đối số curl...>  (không bao giờ in token)
c(){ curl -sk -o body.json -w 'HTTP %{http_code}\n' "$@"; python3 -c 'import json
d=json.load(open("body.json"))
if d.get("kind")=="Status": print({k:d[k] for k in ("status","reason","code","message") if k in d})
else: print(d.get("kind"), d["metadata"]["name"])'; }
AD=(-H "Authorization: Bearer $T")
JS=(-H "Content-Type: application/json")
kubectl create ns shop >/dev/null; kubectl create ns shop-chat >/dev/null; kubectl label ns shop-chat kiem=chat >/dev/null; sleep 2
cat > web.yaml <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 1
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
      - name: nginx
        image: nginx:1.29
Y
cat > vap.yaml <<'Y'
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: phai-co-limit
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
    - apiGroups: ["apps"]
      apiVersions: ["v1"]
      operations: ["CREATE", "UPDATE"]
      resources: ["deployments"]
  validations:
  - expression: "object.spec.template.spec.containers.all(c, has(c.resources) && has(c.resources.limits))"
    message: "moi container phai khai resources.limits"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: phai-co-limit
spec:
  policyName: phai-co-limit
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels: {kiem: chat}
Y
r apply -f vap.yaml
for i in $(seq 40); do kubectl create -n shop-chat -f web.yaml --dry-run=server >/dev/null 2>&1 || break; sleep .5; done; echo "VAP hieu luc sau khoang $i x 0.5s"
echo "== quan tri tao truoc trong shop"
r create -n shop -f web.yaml
echo "== 1 token sai"
r --token=token-cu-het-han create -n shop -f web.yaml
echo "== 2 khong co quyen"
r create -n shop -f web.yaml --as=lan
r auth can-i create deployments.apps -n shop --as=lan
echo "== 3 sai luat cua namespace"
r create -n shop-chat -f web.yaml
echo "== 4 da co"
r create -n shop -f web.yaml

echo "== status bang curl"
kubectl create -f web.yaml --dry-run=client -o json > web.json
U=$A/apis/apps/v1/namespaces
echo "-- 401"; c -H "Authorization: Bearer token-cu-het-han" "${JS[@]}" -d @web.json $U/shop/deployments
echo "-- khong gui token"; c "${JS[@]}" -d @web.json $U/shop/deployments
echo "-- 403 rbac"; c "${AD[@]}" -H "Impersonate-User: lan" "${JS[@]}" -d @web.json $U/shop/deployments
echo "-- 400 json hong"; c "${AD[@]}" "${JS[@]}" -d '{"apiVersion":"apps/v1","kind":"Deployment",' $U/shop/deployments
sed 's/"replicas": *1/"replicaz": 1/; s/"name": *"web"/"name": "web2"/' web.json > la.json; grep -c replicaz la.json
echo "-- truong la, strict"; c "${AD[@]}" "${JS[@]}" -d @la.json "$U/shop/deployments?fieldValidation=Strict&dryRun=All"
echo "-- truong la, mac dinh cua API"; curl -sk -D h.txt -o body.json -w 'HTTP %{http_code}\n' "${AD[@]}" "${JS[@]}" -d @la.json "$U/shop/deployments?dryRun=All"; grep -i '^warning' h.txt
sed 's/"replicas": *1/"replicas": -1/; s/"name": *"web"/"name": "web3"/' web.json > am.json
echo "-- 422 replicas am"; c "${AD[@]}" "${JS[@]}" -d @am.json $U/shop/deployments
echo "-- 422 vap"; c "${AD[@]}" "${JS[@]}" -d @web.json $U/shop-chat/deployments
echo "-- vua replicas am vua pham vap"; c "${AD[@]}" "${JS[@]}" -d @am.json $U/shop-chat/deployments
echo "-- vua khong quyen vua replicas am"; c "${AD[@]}" -H "Impersonate-User: lan" "${JS[@]}" -d @am.json $U/shop-chat/deployments
echo "-- 409 da co"; c "${AD[@]}" "${JS[@]}" -d @web.json $U/shop/deployments
sleep 3; kubectl get -n shop deploy web -o json > cu.json
kubectl annotate -n shop deploy web ghi-chu=ai-do-sua >/dev/null
python3 -c 'import json;d=json.load(open("cu.json"));d["spec"]["replicas"]=2;json.dump(d,open("cu.json","w"))'
echo "-- 409 ban cu"; c "${AD[@]}" "${JS[@]}" -X PUT -d @cu.json $U/shop/deployments/web
echo "-- 404 namespace khong co"; c "${AD[@]}" "${JS[@]}" -d @web.json $U/khong-co/deployments

echo "== pod toi gian: gui va doc lai"
cat > pod.yaml <<'Y'
apiVersion: v1
kind: Pod
metadata:
  name: thu
spec:
  containers:
  - name: app
    image: nginx:1.29
Y
kubectl create -n shop -f pod.yaml --dry-run=server -o yaml

echo "== limitrange dien truoc, vap xet sau"
sed 's/deployments"\]/pods"]/; s/phai-co-limit/pod-co-limit/; s/object.spec.template.spec.containers/object.spec.containers/; s/apiGroups: \["apps"\]/apiGroups: [""]/' vap.yaml > vap2.yaml
kubectl apply -f vap2.yaml
for i in $(seq 40); do kubectl create -n shop-chat -f pod.yaml --dry-run=server >/dev/null 2>&1 || break; sleep .5; done
r create -n shop-chat -f pod.yaml --dry-run=server
cat > lr.yaml <<'Y'
apiVersion: v1
kind: LimitRange
metadata: {name: mac-dinh}
spec:
  limits:
  - type: Container
    default: {cpu: 200m, memory: 256Mi}
Y
r apply -n shop-chat -f lr.yaml; sleep 2
r create -n shop-chat -f pod.yaml --dry-run=server

echo "== mutating admission policy"
cat > map.yaml <<'Y'
apiVersion: admissionregistration.k8s.io/v1
kind: MutatingAdmissionPolicy
metadata:
  name: gan-nhan-doi
spec:
  matchConstraints:
    resourceRules:
    - apiGroups: [""]
      apiVersions: ["v1"]
      operations: ["CREATE"]
      resources: ["configmaps"]
  failurePolicy: Fail
  reinvocationPolicy: Never
  mutations:
  - patchType: ApplyConfiguration
    applyConfiguration:
      expression: 'Object{metadata: Object.metadata{labels: {"doi": "shop"}}}'
---
apiVersion: admissionregistration.k8s.io/v1
kind: MutatingAdmissionPolicyBinding
metadata:
  name: gan-nhan-doi
spec:
  policyName: gan-nhan-doi
Y
r apply -f map.yaml
for i in $(seq 40); do kubectl create -n shop cm x --dry-run=server -o yaml 2>/dev/null | grep -q 'doi: shop' && break; sleep .5; done
r create -n shop cm cau-hinh --from-literal=a=1 --dry-run=server -o yaml

echo "== quota bi tinh roi moi 409"
kubectl create ns q >/dev/null; kubectl create quota -n q han-muc --hard=pods=5 >/dev/null; sleep 3
kubectl create -n q -f pod.yaml; sleep 2
r get quota -n q han-muc -o 'jsonpath={.status.used.pods}{"\n"}'
r create -n q -f pod.yaml
r get quota -n q han-muc -o 'jsonpath={.status.used.pods}{"\n"}'
for s in 5 15 45; do sleep $s; echo "sau them $s giay: used=$(kubectl get quota -n q han-muc -o 'jsonpath={.status.used.pods}')"; done
