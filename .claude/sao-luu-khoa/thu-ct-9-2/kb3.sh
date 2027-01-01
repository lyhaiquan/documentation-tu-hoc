. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); T=$(cut -d, -f1 tk.csv); A=https://127.0.0.1:6443
cat > db.yaml <<'Y'
apiVersion: shop.vn/v1
kind: Database
metadata: { name: don-hang }
spec: { phienBan: "17", banSao: 2 }
Y
cat > crd.yaml <<'Y'
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata: { name: databases.shop.vn }
spec:
  group: shop.vn
  scope: Namespaced
  names: { plural: databases, singular: database, kind: Database, shortNames: [ db ] }
  versions:
  - name: v1
    served: true
    storage: true
    subresources: { status: {} }
    additionalPrinterColumns:
    - { name: Bản, type: integer, jsonPath: .spec.banSao }
    - { name: Sẵn, type: integer, jsonPath: .status.sanSang }
    schema:
      openAPIV3Schema:
        type: object
        required: [ spec ]
        properties:
          spec:
            type: object
            required: [ phienBan ]
            x-kubernetes-validations:
            - { rule: "self.banSao >= oldSelf.banSao", message: "khong duoc giam ban sao" }
            properties:
              phienBan: { type: string, enum: [ "16", "17" ] }
              banSao: { type: integer, minimum: 1, maximum: 5, default: 1 }
              saoLuu: { type: string, default: "0 2 * * *" }
          status:
            type: object
            properties:
              sanSang: { type: integer }
              daXem: { type: integer }
              conditions: { type: array, items: { type: object, x-kubernetes-preserve-unknown-fields: true } }
Y
kubectl apply -f crd.yaml >/dev/null; kubectl wait --for=condition=Established crd/databases.shop.vn >/dev/null; python3 $D/op.py $A $T > op.log 2>&1 & OP=$!; kubectl apply -f db.yaml 2>/dev/null || { sleep 2; kubectl apply -f db.yaml; }; sleep 35
dem(){ kubectl get sts,svc,cronjob --no-headers 2>/dev/null | grep -c don-hang; }
echo "== operator sống, xóa CRD"; dem; a=$(date +%s%N); kubectl delete crd databases.shop.vn; echo "CRD mất sau $(giay $a) giây"; for i in $(seq 100); do [ $(dem) = 0 ] && break; sleep .5; done; echo "con còn $(dem) sau $(giay $a) giây"
echo "== operator chết, xóa CRD"; kubectl apply -f crd.yaml >/dev/null; sleep 2; kubectl apply -f db.yaml; sleep 4; kubectl get db don-hang -o jsonpath='{.metadata.finalizers}{"\n"}'; kill $OP; timeout 6 kubectl delete crd databases.shop.vn; echo "mã $?"; kubectl get crd databases.shop.vn -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.message}{"\n"}{end}'; kubectl create -f - <<'Y' 2>&1
{ apiVersion: shop.vn/v1, kind: Database, metadata: { name: moi }, spec: { phienBan: "17" } }
Y
cat op.log
