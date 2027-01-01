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
python3 - <<'P'
import yaml; d=yaml.safe_load(open('crd.yaml')); import copy; v=copy.deepcopy(d['spec']['versions'][0]); v['name']='v2'; v['storage']=True; d['spec']['versions'][0]['storage']=False; del v['schema']['openAPIV3Schema']['properties']['spec']['properties']['banSao']; v['additionalPrinterColumns']=v['additionalPrinterColumns'][1:]
s=v['schema']['openAPIV3Schema']['properties']['spec']; s['properties']['soBan']={'type':'integer'}; del s['x-kubernetes-validations']; d['spec']['versions'].append(v); yaml.safe_dump(d,open('crd2.yaml','w'))
P
kubectl apply -f crd.yaml >/dev/null; kubectl wait --for=condition=Established crd/databases.shop.vn >/dev/null; kubectl apply -f db.yaml; kubectl get --raw /apis/shop.vn/v1/namespaces/default/databases/don-hang >/dev/null
echo "== trong etcd"; ls; kubectl apply -f crd2.yaml >/dev/null; sleep 2; echo "== bỏ v1 khi còn bản ghi v1"; python3 -c "
import yaml;d=yaml.safe_load(open('crd2.yaml'));d['spec']['versions']=d['spec']['versions'][1:];yaml.safe_dump(d,open('crd3.yaml','w'))"; kubectl apply -f crd3.yaml 2>&1
echo "== xóa CRD thì object và con đi theo"; kubectl delete crd databases.shop.vn >/dev/null; kubectl apply -f crd.yaml >/dev/null; sleep 2; python3 $D/op.py $A $T > op.log 2>&1 & OP=$!; sleep 1.5; kubectl apply -f db.yaml; sleep 6; kubectl get db,sts --no-headers; kubectl delete crd databases.shop.vn; sleep 5; kubectl get sts,svc,cronjob --no-headers | grep don-hang; echo "con còn lại: $(kubectl get sts,svc,cronjob --no-headers 2>/dev/null | grep -c don-hang)"
echo "== operator tắt rồi xóa CRD"; kubectl apply -f crd.yaml >/dev/null; sleep 2; kubectl apply -f db.yaml; sleep 4; kill $OP; timeout 8 kubectl delete crd databases.shop.vn; echo "mã $?"; kubectl get crd databases.shop.vn -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.message}{"\n"}{end}'; kubectl create -f - <<'Y' 2>&1
{ apiVersion: shop.vn/v1, kind: Database, metadata: { name: moi }, spec: { phienBan: "17" } }
Y
