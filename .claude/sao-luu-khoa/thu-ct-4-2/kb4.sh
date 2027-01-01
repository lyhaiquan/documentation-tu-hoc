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
metadata: {name: phai-co-limit}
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
metadata: {name: phai-co-limit}
spec:
  policyName: phai-co-limit
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels: {kiem: chat}     # chỉ namespace có nhãn này
Y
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
echo "## kubectl create namespace thu-4-2"; kubectl create namespace thu-4-2; echo "-> $?"
echo "## kubectl create namespace thu-4-2-chat"; kubectl create namespace thu-4-2-chat; echo "-> $?"
echo "## kubectl label namespace thu-4-2-chat kiem=chat"; kubectl label namespace thu-4-2-chat kiem=chat; echo "-> $?"
echo "## kubectl apply -f vap.yaml"; kubectl apply -f vap.yaml; echo "-> $?"
echo "## sleep 5"; sleep 5; echo "-> $?"
echo "## kubectl create -n thu-4-2 -f web.yaml"; kubectl create -n thu-4-2 -f web.yaml; echo "-> $?"
echo "## kubectl create -n thu-4-2 -f web.yaml"; kubectl create -n thu-4-2 -f web.yaml                     # 409; echo "-> $?"
echo "## kubectl create -n thu-4-2 -f web.yaml --as=lan"; kubectl create -n thu-4-2 -f web.yaml --as=lan            # 403; echo "-> $?"
echo "## kubectl create -n thu-4-2-chat -f web.yaml"; kubectl create -n thu-4-2-chat -f web.yaml                # 422; echo "-> $?"
echo "## kubectl --token=token-sai create -n thu-4-2 -f web.yaml --validate=false"; kubectl --token=token-sai create -n thu-4-2 -f web.yaml --validate=false; echo "-> $?"
echo "## kubectl run thu -n thu-4-2 --image=nginx:1.29 --dry-run=server -o yaml"; kubectl run thu -n thu-4-2 --image=nginx:1.29 --dry-run=server -o yaml; echo "-> $?"

echo "## kubectl apply -f apf.yaml"; kubectl apply -f apf.yaml; echo "-> $?"
echo "## kubectl get flowschemas script-on-ao"; kubectl get flowschemas script-on-ao; echo "-> $?"
echo "## kubectl get --raw /debug/api_priority_and_fairness/dump_priority_levels"; kubectl get --raw /debug/api_priority_and_fairness/dump_priority_levels; echo "-> $?"


echo "== goi-api"
API=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
TOKEN=$(kubectl create token default -n thu-4-2)      # ServiceAccount chưa có quyền gì
curl -sk -H "Authorization: Bearer $TOKEN" $API/api/v1/namespaces/thu-4-2/pods      # 403
curl -sk -H "Authorization: Bearer sai" $API/api/v1/namespaces/thu-4-2/pods         # 401
