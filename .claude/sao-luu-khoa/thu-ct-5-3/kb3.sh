# kb3: NodeRestriction tắt thì PATCH node khác; khối "làm lại trên máy thật" (NUT=0)
chay(){ echo "\$ $*"; eval "$*" 2>&1; }
S="--cacert ca.crt --cert node-0.crt --key node-0.key"; API=https://127.0.0.1:6443
for n in node-0 node-1; do printf 'apiVersion: v1\nkind: Node\nmetadata: {name: %s}\n' $n | kubectl apply -f - >/dev/null; done
echo "== làm lại"
chay "kubectl create ns thu-node"
for i in $(seq 40); do kubectl -n thu-node get sa default >/dev/null 2>&1 && break; sleep .5; done
chay "kubectl -n thu-node create secret generic cua-toi --from-literal=k=1"
chay "kubectl -n thu-node create secret generic cua-nguoi --from-literal=k=2"
chay "kubectl -n thu-node run web --image=nginx:1.29-alpine --overrides='{\"spec\":{\"nodeName\":\"node-0\",\"volumes\":[{\"name\":\"a\",\"secret\":{\"secretName\":\"cua-toi\"}}]}}'"
chay "A='--as=system:node:node-0 --as-group=system:nodes --as-group=system:authenticated'"
chay "kubectl -n thu-node auth can-i get secret/cua-toi \$A"
chay "kubectl -n thu-node auth can-i get secret/cua-nguoi \$A"
chay "kubectl -n thu-node auth can-i list secrets \$A"
chay "kubectl -n thu-node get secret cua-nguoi \$A"
chay "kubectl label node node-0 node-restriction.kubernetes.io/thu=1 \$A"
chay "kubectl delete ns thu-node --wait=false"

echo "== có NodeRestriction"
P="curl -s $S -X PATCH -H 'Content-Type: application/merge-patch+json' -d '{\"metadata\":{\"labels\":{\"pool\":\"thanh-toan\"}}}' $API/api/v1/nodes/node-1"
chay "$P | grep message"
tat api; sed -i 's/^--enable-admission-plugins=NodeRestriction/--enable-admission-plugins=/' co/api; bat api; echo "api lên lại: $?"
echo "== không có NodeRestriction"
chay "$P -o /dev/null -w '%{http_code}\\n'"
chay "kubectl get node node-1 -o jsonpath='{.metadata.labels}'; echo"
