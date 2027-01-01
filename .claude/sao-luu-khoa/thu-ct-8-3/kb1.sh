. $(dirname $0)/lib6.sh
giai(){ python3 -c 'import sys,base64,json; t=sys.stdin.read().strip().split("."); f=lambda x: json.loads(base64.urlsafe_b64decode(x+"="*(-len(x)%4))); print(json.dumps(f(t[0]))); print(json.dumps(f(t[1]),indent=1))'; }
API=https://127.0.0.1:6443; goi(){ curl -sk -o $3 -w '%{http_code}\n' -H "Authorization: Bearer $1" $API$2; }
pod(){ cat <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec: { terminationGracePeriodSeconds: 0, restartPolicy: Never, $2 containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, '$3' ] $4 } ] }
Y
}
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null; kubectl create secret generic db --from-literal=mk=mat-khau-that >/dev/null; sleep 1
pod web "" "sleep 9999" | kubectl apply -f - >/dev/null; pod kin "automountServiceAccountToken: false," "sleep 9999" | kubectl apply -f - >/dev/null; kubectl wait --for=condition=Ready pod --all --timeout=60s >/dev/null
echo "== 1 trong pod"; p kubectl exec web -- ls /var/run/secrets/kubernetes.io/serviceaccount; p kubectl exec kin -- ls /var/run/secrets/kubernetes.io/serviceaccount; T=$(kubectl exec web -- cat /var/run/secrets/kubernetes.io/serviceaccount/token); echo "$T" | giai
echo "== 2 token mặc định làm được gì"; goi "$T" /version o; goi "$T" /api/v1/namespaces/shop/secrets o; cat o; echo; p kubectl auth can-i --list --as=system:serviceaccount:shop:default
echo "== 3 quyền tạo pod"; kubectl create sa ci >/dev/null; kubectl create role ci --verb=create,get,delete --resource=pods,pods/log >/dev/null; kubectl create rolebinding ci --role=ci --serviceaccount=shop:ci >/dev/null; C="kubectl --as=system:serviceaccount:shop:ci"
kubectl create sa van-hanh >/dev/null; kubectl create clusterrolebinding vh --clusterrole=cluster-admin --serviceaccount=shop:van-hanh >/dev/null
echo "$ kubectl auth can-i get secrets --as=…:ci"; $C auth can-i get secrets; pod doc-trom "" "cat /s/mk; echo" ', volumeMounts: [ { name: s, mountPath: /s } ]' | sed 's/restartPolicy: Never,/restartPolicy: Never, volumes: [ { name: s, secret: { secretName: db } } ],/' | $C apply -f - 2>&1
pod muon-danh "serviceAccountName: van-hanh," "cat /var/run/secrets/kubernetes.io/serviceaccount/token" | $C create -f - 2>&1; sleep 8; echo "-- log của doc-trom"; $C logs doc-trom; V=$($C logs muon-danh); echo "-- token của van-hanh"; goi "$V" /api/v1/secrets o; python3 -c 'import json; print(len(json.load(open("o"))["items"]),"Secret của cả cụm")'
echo "== 4 cấp quyền cho chính mình"; kubectl create sa phan-quyen >/dev/null; kubectl create role pq --verb=create,update --resource=roles,rolebindings >/dev/null; kubectl create rolebinding pq --role=pq --serviceaccount=shop:phan-quyen >/dev/null; Q="kubectl --as=system:serviceaccount:shop:phan-quyen"
$Q create role tham --verb=get --resource=secrets 2>&1; $Q create rolebinding tham --clusterrole=admin --serviceaccount=shop:phan-quyen 2>&1
echo "-- thêm động từ bind"; kubectl create role pq2 --verb=bind --resource=clusterroles >/dev/null 2>&1; cat <<'Y' | kubectl apply -f - 2>&1 | head -3
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: bind-admin }
rules: [ { apiGroups: [ rbac.authorization.k8s.io ], resources: [ clusterroles ], verbs: [ bind ], resourceNames: [ admin ] } ]
Y
kubectl create rolebinding ba --clusterrole=bind-admin --serviceaccount=shop:phan-quyen >/dev/null; $Q create rolebinding tham --clusterrole=admin --serviceaccount=shop:phan-quyen 2>&1; $Q get secret db -o jsonpath='{.data.mk}' | base64 -d; echo
echo "== 5 impersonate"; kubectl create sa ho-tro >/dev/null; kubectl create clusterrole gia-danh --verb=impersonate --resource=users,groups >/dev/null; kubectl create clusterrolebinding gd --clusterrole=gia-danh --serviceaccount=shop:ho-tro >/dev/null; H=$(kubectl create token ho-tro); cat > kc2 <<Y
apiVersion: v1
kind: Config
clusters: [ { name: c, cluster: { server: $API, insecure-skip-tls-verify: true } } ]
users: [ { name: u, user: { token: "$H" } } ]
contexts: [ { name: x, context: { cluster: c, user: u, namespace: shop } } ]
current-context: x
Y
KUBECONFIG=kc2 kubectl auth can-i '*' '*' 2>&1; KUBECONFIG=kc2 kubectl auth can-i '*' '*' --as=ai-do --as-group=system:masters 2>&1
echo "== 6 đời của token"; echo "đang chạy: $(goi "$T" /version o) $(goi "$T" /api/v1/namespaces/shop/pods o)"; kubectl delete pod web >/dev/null; sleep 11; echo "pod đã xóa: $(goi "$T" /api/v1/namespaces/shop/pods o)"; cat o; echo; A=$(kubectl create token ci --audience=vault --duration=10m); echo "$A" | giai | grep -A3 '"aud"\|"exp"\|"iat"'; echo "token cho vault gọi API server: $(goi "$A" /version o)"; cat o; echo; sed 's/\./ /g' <<<"$T" | awk '{print length($1),length($2),length($3)}'
kubectl create token ci --duration=9m 2>&1 | head -2
