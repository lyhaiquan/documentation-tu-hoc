. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); T=$(cut -d, -f1 tk.csv); A=https://127.0.0.1:6443
cat > db.yaml <<'Y'
apiVersion: shop.vn/v1
kind: Database
metadata: { name: don-hang }
spec: { phienBan: "17", banSao: 2 }
Y
echo "== 1 trước khi có CRD"; p kubectl apply -f db.yaml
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
p kubectl apply -f crd.yaml; kubectl wait --for=condition=Established crd/databases.shop.vn >/dev/null; p kubectl api-resources --api-group=shop.vn; kubectl get --raw /apis/shop.vn/v1 >/dev/null && echo "đường dẫn /apis/shop.vn/v1 có"
echo "== 2 schema"; kubectl create --dry-run=server -f - <<'Y' 2>&1
{ apiVersion: shop.vn/v1, kind: Database, metadata: { name: x }, spec: { phienBan: "9", banSao: 9 } }
Y
kubectl create --dry-run=server -f - <<'Y' 2>&1
{ apiVersion: shop.vn/v1, kind: Database, metadata: { name: x }, spec: { phienBan: "17", bansao: 3 } }
Y
kubectl apply -f db.yaml; kubectl get db don-hang -o jsonpath='{.spec}{"\n"}'; sleep 3; echo "-- chưa có operator"; p kubectl get db,sts,svc,cronjob
echo "== 3 có operator"; python3 $D/op.py $A $T > op.log 2>&1 & OP=$!; sleep 7; p kubectl get db,sts,svc,cronjob; kubectl get db don-hang -o jsonpath='gen={.metadata.generation} {.status}{"\n"}'
echo "-- xóa Service"; kubectl delete svc don-hang >/dev/null; a=$(date +%s%N); until kubectl get svc don-hang >/dev/null 2>&1; do sleep .1; done; echo "có lại sau $(giay $a) giây"
echo "-- tăng bản"; kubectl patch db don-hang --type=merge -p '{"spec":{"banSao":3}}'; kubectl get db don-hang -o jsonpath='gen={.metadata.generation} daXem={.status.daXem}{"\n"}'; sleep 5;  p kubectl get db; echo "-- giảm bản"; kubectl patch db don-hang --type=merge -p '{"spec":{"banSao":1}}' 2>&1
echo "== 4 status là cửa riêng"; kubectl patch db don-hang --type=merge -p '{"status":{"sanSang":99}}'; kubectl get db don-hang -o jsonpath='gen={.metadata.generation} sanSang={.status.sanSang}{"\n"}'
echo "== 5 xóa khi operator chết"; kill $OP; ls kho | wc -l; kubectl delete db don-hang --wait=false; sleep 4; kubectl get db don-hang -o jsonpath='{.metadata.deletionTimestamp} {.metadata.finalizers}{"\n"}'; kubectl get sts,svc --no-headers | grep don-hang; echo "-- bật lại operator"; python3 $D/op.py $A $T > op.log 2>&1 & OP=$!; a=$(date +%s%N); while kubectl get db don-hang >/dev/null 2>&1; do sleep .1; done; echo "mất sau $(giay $a) giây"; cat op.log; echo "kho còn $(ls kho | wc -l)"; sleep 5; kubectl get sts,svc,cronjob --no-headers 2>&1 | grep -c don-hang
echo "== 6 phiên bản"; python3 - <<'P'
import yaml; d=yaml.safe_load(open('crd.yaml')); import copy; v=copy.deepcopy(d['spec']['versions'][0]); v['name']='v2'; v['storage']=True; d['spec']['versions'][0]['storage']=False; del v['schema']['openAPIV3Schema']['properties']['spec']['properties']['banSao']; v['additionalPrinterColumns']=v['additionalPrinterColumns'][1:]
s=v['schema']['openAPIV3Schema']['properties']['spec']; s['properties']['soBan']={'type':'integer'}; del s['x-kubernetes-validations']; d['spec']['versions'].append(v); yaml.safe_dump(d,open('crd2.yaml','w'))
P
kill $OP; kubectl apply -f db.yaml >/dev/null; kubectl apply -f crd2.yaml; sleep 2; kubectl get databases.v1.shop.vn don-hang -o jsonpath='v1: {.spec}{"\n"}'; kubectl get databases.v2.shop.vn don-hang -o jsonpath='v2: {.spec}{"\n"}'; echo "-- ghi một nhãn qua v2"; kubectl patch databases.v2.shop.vn don-hang --type=merge -p '{"metadata":{"labels":{"a":"1"}}}'; kubectl get databases.v1.shop.vn don-hang -o jsonpath='v1: {.spec}{"\n"}'; kubectl get crd databases.shop.vn -o jsonpath='stored={.status.storedVersions}{"\n"}'
echo "== 7 xóa CRD"; kubectl patch db don-hang --type=merge -p '{"metadata":{"finalizers":null}}' >/dev/null; kubectl delete crd databases.shop.vn; kubectl get db 2>&1
