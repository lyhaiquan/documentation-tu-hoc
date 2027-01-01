r(){ echo "\$ kubectl $*"; kubectl "$@"; echo "-> ma thoat $?"; }
T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443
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
kubectl apply -f vap.yaml >/dev/null
for i in $(seq 40); do kubectl create -n shop-chat -f web.yaml --dry-run=server >/dev/null 2>&1 || break; sleep .5; done
kubectl create -n shop -f web.yaml >/dev/null
echo "== token sai voi kubectl"
r --token=token-cu-het-han create -n shop -f web.yaml --validate=false
echo "== status bang curl"
kubectl create -f web.yaml --dry-run=client -o json | python3 -c 'import json,sys; d=json.load(sys.stdin); d["metadata"].pop("namespace",None); print(json.dumps(d))' > web.json
U=$A/apis/apps/v1/namespaces
echo "-- 401"; c -H "Authorization: Bearer token-cu-het-han" "${JS[@]}" -d @web.json $U/shop/deployments
sed 's/"replicas": *1/"replicaz": 1/; s/"name": *"web"/"name": "web2"/' web.json > la.json
echo "-- truong la, strict"; c "${AD[@]}" "${JS[@]}" -d @la.json "$U/shop/deployments?fieldValidation=Strict&dryRun=All"
echo "-- truong la, khong ghi fieldValidation"; curl -sk -D h.txt -o body.json -w 'HTTP %{http_code}\n' "${AD[@]}" "${JS[@]}" -d @la.json "$U/shop/deployments?dryRun=All"; grep -i '^warning' h.txt
sed 's/"replicas": *1/"replicas": -1/; s/"name": *"web"/"name": "web3"/' web.json > am.json
echo "-- replicas am"; c "${AD[@]}" "${JS[@]}" -d @am.json $U/shop/deployments
echo "-- vap"; c "${AD[@]}" "${JS[@]}" -d @web.json $U/shop-chat/deployments
echo "-- vua replicas am vua pham vap"; c "${AD[@]}" "${JS[@]}" -d @am.json $U/shop-chat/deployments
echo "-- 409 da co"; c "${AD[@]}" "${JS[@]}" -d @web.json $U/shop/deployments
echo "-- namespace khong co"; c "${AD[@]}" "${JS[@]}" -d @web.json $U/khong-co/deployments
echo "-- token sai va json hong"; c -H "Authorization: Bearer token-cu-het-han" "${JS[@]}" -d '{"apiVersion":' $U/shop/deployments
echo "-- khong quyen va json hong"; c "${AD[@]}" -H "Impersonate-User: lan" "${JS[@]}" -d '{"apiVersion":' $U/shop/deployments
echo "== quota tinh nham, cho controller dem lai"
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
kubectl create ns q >/dev/null; kubectl create quota -n q han-muc --hard=pods=5 >/dev/null; sleep 3
u(){ kubectl get quota -n q han-muc -o 'jsonpath={.status.used.pods}'; }
kubectl create -n q -f pod.yaml >/dev/null; sleep 2; echo "used=$(u)"
kubectl create -n q -f pod.yaml; echo "used=$(u)"
t0=$SECONDS; for i in $(seq 70); do [ "$(u)" = 1 ] && break; sleep 1; done; echo "used=$(u) sau $((SECONDS-t0)) giay"
