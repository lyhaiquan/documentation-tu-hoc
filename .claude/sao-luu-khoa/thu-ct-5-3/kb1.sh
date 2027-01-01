# kb1: Node authorizer và NodeRestriction đo trên control plane thật (NUT=0)
chay(){ echo "\$ $*"; eval "$*" 2>&1; }
k0(){ kubectl --kubeconfig=node-0.kubeconfig "$@"; }
S="--cacert ca.crt --cert node-0.crt --key node-0.key"; API=https://127.0.0.1:6443
ms(){ date +%s%3N; }

echo "== chuẩn bị"
kubectl create ns shop
for n in node-0 node-1; do printf 'apiVersion: v1\nkind: Node\nmetadata: {name: %s, labels: {kubernetes.io/hostname: %s}}\n' $n $n | kubectl apply -f -; done
for i in $(seq 40); do kubectl -n shop get sa default >/dev/null 2>&1 && break; sleep .5; done
kubectl -n shop create sa web-sa; kubectl -n shop create sa api-sa
kubectl -n shop create secret generic web-tls --from-literal=khoa=gia-tri-thu-web
kubectl -n shop create secret generic db-pass --from-literal=khoa=gia-tri-thu-db
kubectl -n shop create secret generic chung --from-literal=khoa=gia-tri-thu-chung
kubectl -n shop create cm web-cfg --from-literal=mau=xanh; kubectl -n shop create cm api-cfg --from-literal=mau=do
pod(){ # tên node sa secret... configmap
cat <<Y
apiVersion: v1
kind: Pod
metadata: {name: $1, namespace: shop}
spec:
  nodeName: $2
  serviceAccountName: $3
  containers:
  - name: c
    image: nginx:1.29-alpine
    envFrom: [{configMapRef: {name: $5}}]
  volumes:
  - name: a
    secret: {secretName: $4}
  - name: b
    secret: {secretName: chung}
Y
}
pod web node-0 web-sa web-tls web-cfg | kubectl apply -f -
pod api node-1 api-sa db-pass api-cfg | kubectl apply -f -
pod web-2 node-1 web-sa web-tls web-cfg | sed 's/secretName: web-tls/secretName: db-pass/' | kubectl apply -f -
sleep 2
chay "kubectl -n shop get pods -o wide"

echo "== danh tính"
chay "openssl x509 -in node-0.crt -noout -subject"
chay "kubectl --kubeconfig=node-0.kubeconfig auth whoami"

echo "== secret"
N="kubectl --kubeconfig=node-0.kubeconfig -n shop"
chay "$N get secret web-tls -o jsonpath='{.data.khoa}' | base64 -d; echo"
chay "$N get secret chung -o jsonpath='{.data.khoa}' | base64 -d; echo"
chay "$N get secret db-pass"
chay "$N get secret khong-co-that"
chay "$N get secrets"
chay "kubectl --kubeconfig=node-0.kubeconfig get secrets -A"
chay "$N get secrets --field-selector=metadata.name=web-tls"
chay "$N delete secret web-tls"
chay "$N get configmap web-cfg"
chay "$N get configmap api-cfg"

echo "== pod và node"
chay "kubectl --kubeconfig=node-0.kubeconfig get pods -A"
chay "kubectl --kubeconfig=node-0.kubeconfig get pods -A --field-selector spec.nodeName=node-0"
chay "kubectl --kubeconfig=node-0.kubeconfig get pods -A --field-selector spec.nodeName=node-1"
chay "$N get pod api"
chay "kubectl --kubeconfig=node-0.kubeconfig get node node-1"
chay "kubectl --kubeconfig=node-0.kubeconfig get nodes"

echo "== NodeRestriction: nhãn, taint, node khác"
K="kubectl --kubeconfig=node-0.kubeconfig"
chay "$K label node node-0 node-restriction.kubernetes.io/pci=true"
chay "$K label node node-0 node-role.kubernetes.io/control-plane="
chay "$K label node node-0 pool=thanh-toan"
chay "$K taint node node-0 thu=a:NoSchedule"
chay "$K label node node-1 pool=thanh-toan"
chay "curl -s $S -X PATCH -H 'Content-Type: application/merge-patch+json' -d '{\"metadata\":{\"labels\":{\"pool\":\"thanh-toan\"}}}' $API/api/v1/nodes/node-1 | grep message"
chay "$K -n shop delete pod api"

echo "== NodeRestriction: tạo pod"
U=$(kubectl get node node-0 -o jsonpath='{.metadata.uid}')
mp(){ # tên, có ownerReference?, phần spec thêm
  echo "apiVersion: v1
kind: Pod
metadata:
  name: $1
  namespace: shop
  annotations: {kubernetes.io/config.mirror: x}"
  [ $2 = 1 ] && echo "  ownerReferences: [{apiVersion: v1, kind: Node, name: node-0, uid: $U, controller: true}]"
  echo "spec:
  nodeName: node-0
  containers: [{name: c, image: 'nginx:1.29-alpine'}]"
  [ -n "$3" ] && echo "  $3"; }
pod lach node-0 default db-pass web-cfg > lach.yaml
mp guong-1 0 "" > guong-khong-chu.yaml
mp guong-2 1 "volumes: [{name: a, secret: {secretName: db-pass}}]" > guong-secret.yaml
mp guong-3 1 "volumes: [{name: a, configMap: {name: api-cfg}}]" > guong-cm.yaml
mp guong-4 1 "" > guong-sach.yaml
for f in lach guong-khong-chu guong-secret guong-cm guong-sach; do chay "$K create -f $f.yaml"; done
chay "$K -n shop get secret db-pass"
kubectl -n shop delete pod guong-4 --force --grace-period=0 >/dev/null 2>&1

echo "== token"
W=$(kubectl -n shop get pod web -o jsonpath='{.metadata.uid}'); W2=$(kubectl -n shop get pod web-2 -o jsonpath='{.metadata.uid}')
tk(){ echo "\$ $K -n shop create token $*"; if r=$($K -n shop create token "$@" 2>&1); then echo "(nhận được token, ${#r} ký tự, không in)"; else echo "$r"; fi; }
tk web-sa
tk web-sa --bound-object-kind Pod --bound-object-name web --bound-object-uid $W
tk web-sa --bound-object-kind Pod --bound-object-name web-2 --bound-object-uid $W2
tk web-sa --bound-object-kind Pod --bound-object-name web --bound-object-uid $W --audience vault
tk api-sa

echo "== danh tính thiếu một nửa"
ky thieu-o "/CN=system:node:node-0" ""; kc thieu-o system:node:node-0 $API
ky sai-cn "/CN=node-0/O=system:nodes" ""; kc sai-cn node-0 $API
for f in thieu-o sai-cn; do chay "openssl x509 -in $f.crt -noout -subject"; chay "kubectl --kubeconfig=$f.kubeconfig -n shop get secret web-tls"; done

echo "== RBAC đứng sau Node"
chay "kubectl get clusterrolebinding system:node -o yaml | grep -v 'uid\|resourceVersion\|creationTimestamp'"
chay "kubectl -n shop create role doc-db --verb=get --resource=secrets --resource-name=db-pass"
chay "kubectl -n shop create rolebinding doc-db --role=doc-db --user=system:node:node-0"
sleep 1
chay "$N get secret db-pass"
kubectl -n shop delete rolebinding doc-db >/dev/null; kubectl -n shop delete role doc-db >/dev/null
chay "kubectl -n shop auth can-i get secret/web-tls --as=system:node:node-0 --as-group=system:nodes --as-group=system:authenticated"
chay "kubectl -n shop auth can-i get secret/db-pass --as=system:node:node-0 --as-group=system:nodes --as-group=system:authenticated"
chay "kubectl -n shop get secret db-pass --as=system:node:node-0 --as-group=system:nodes"

echo "== độ trễ của đồ thị"
kubectl -n shop create secret generic moi-s --from-literal=khoa=x >/dev/null
ma(){ curl -s -o /dev/null -w '%{http_code}' $S $API/api/v1/namespaces/shop/secrets/$1; }
for lan in 1 2 3; do
  kubectl -n shop delete pod moi --force --grace-period=0 >/dev/null 2>&1; sleep 1
  pod moi node-0 default moi-s web-cfg | kubectl apply -f - >/dev/null; t=$(ms); s=""
  for i in $(seq 100); do c=$(ma moi-s); s="$s $c"; [ $c = 200 ] && break; done; echo "lần $lan sau tạo: $(echo $s | cut -c1-60) | $i lượt, $(($(ms)-t)) ms"
  kubectl -n shop delete pod moi --force --grace-period=0 >/dev/null 2>&1; t=$(ms); s=""
  for i in $(seq 100); do c=$(ma moi-s); s="$s $c"; [ $c = 403 ] && break; done; echo "lần $lan sau xóa: $(echo $s | cut -c1-60) | $i lượt, $(($(ms)-t)) ms"
done

echo "== xóa pod web"
chay "kubectl -n shop delete pod web --wait=false"
sleep 1
chay "kubectl -n shop get pod web"
chay "$N get secret web-tls"
chay "kubectl -n shop delete pod web --force --grace-period=0"
sleep 1
chay "$N get secret web-tls"
chay "$N get secret chung"
chay "kubectl --kubeconfig=node-1.kubeconfig -n shop get secret chung"

echo "== admin"
chay "kubectl auth whoami"
ky an "/CN=an/O=doi-api" ""; kc an an $API
kubectl create clusterrolebinding doi-api --clusterrole=cluster-admin --group=doi-api
sleep 1
chay "kubectl --kubeconfig=an.kubeconfig -n shop get secret db-pass"
kubectl get clusterrolebinding cluster-admin -o yaml > crb.yaml
chay "kubectl delete clusterrolebinding cluster-admin doi-api"
sleep 1
chay "kubectl --kubeconfig=an.kubeconfig -n shop get secret db-pass"
chay "kubectl -n shop get secret db-pass"
chay "kubectl auth can-i '*' '*' -A"
kubectl create -f <(grep -v 'uid\|resourceVersion\|creationTimestamp' crb.yaml)

echo "== kubeconfig"
chay "kubectl config view --kubeconfig=node-0.kubeconfig"
chay "KUBECONFIG=node-0.kubeconfig:admin.kubeconfig kubectl auth whoami"
chay "KUBECONFIG=admin.kubeconfig:node-0.kubeconfig kubectl auth whoami"
chay "KUBECONFIG=node-0.kubeconfig:admin.kubeconfig kubectl config get-contexts"
cat > la.kubeconfig <<Y
apiVersion: v1
kind: Config
current-context: default
clusters: [{name: c, cluster: {server: $API, insecure-skip-tls-verify: true}}]
contexts: [{name: default, context: {cluster: c, user: u}}]
users:
- name: u
  user:
    exec:
      apiVersion: client.authentication.k8s.io/v1
      interactiveMode: Never
      command: sh
      args: ["-c", "echo \"lenh nay vua chay tren may ban, uid \$(id -u)\" > dau-vet.txt"]
Y
chay "cat dau-vet.txt"
chay "kubectl --kubeconfig=la.kubeconfig get pods 2>&1 | tail -n 3"
chay "cat dau-vet.txt"

echo "== bỏ NodeRestriction"
tat api; sed -i 's/^--enable-admission-plugins=NodeRestriction/--enable-admission-plugins=/' co/api; bat api; echo "api lên lại: $?"
chay "grep admission co/api"
chay "$K label node node-1 pool=thanh-toan"
chay "$N get secret db-pass-khac"
kubectl -n shop create secret generic rieng --from-literal=khoa=gia-tri-thu-rieng >/dev/null
chay "$N get secret rieng"
pod lach2 node-0 default rieng web-cfg > lach2.yaml
chay "$K create -f lach2.yaml"
chay "$N get secret rieng -o jsonpath='{.data.khoa}' | base64 -d; echo"
