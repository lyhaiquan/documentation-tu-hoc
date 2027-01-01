E="etcdctl --endpoints=127.0.0.1:2379"
kubectl create ns shop >/dev/null
kubectl -n shop create configmap cau-hinh --from-literal=mau=xanh >/dev/null
RV=$(kubectl -n shop get cm cau-hinh -o jsonpath='{.metadata.resourceVersion}')
kubectl -n shop patch cm cau-hinh -p '{"data":{"mau":"do-tuoi"}}' >/dev/null
for r in $RV 0; do echo "-- get --rev=$r"; $E get /registry/configmaps/shop/cau-hinh --rev=$r --print-value-only | strings -n 3 | grep -A1 -x mau; done
cat > crd.yaml <<'Y'
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata: {name: kienhangs.thu.local}
spec:
  group: thu.local
  scope: Namespaced
  names: {plural: kienhangs, singular: kienhang, kind: KienHang}
  versions:
  - {name: v1, served: true, storage: true, schema: {openAPIV3Schema: {type: object, x-kubernetes-preserve-unknown-fields: true}}}
Y
kubectl apply -f crd.yaml >/dev/null; sleep 2
echo "-- khoa crd"; $E get /registry/apiextensions.k8s.io --prefix --keys-only | grep .
