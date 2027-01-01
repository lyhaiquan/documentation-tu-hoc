. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd)
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -subj /CN=ca-thu -days 30 2>/dev/null
kycert(){ openssl req -newkey rsa:2048 -nodes -keyout $1.key -out $1.csr -subj /CN=gac 2>/dev/null; openssl x509 -req -in $1.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days $3 -out $1.crt -extfile <(echo "subjectAltName=$2") 2>/dev/null; }
kycert tot IP:127.0.0.1 30; kycert sai DNS:khac.vn 30
bat(){ kill $HK 2>/dev/null; wait $HK 2>/dev/null; python3 $D/hook.py 8443 $1.crt $1.key >> hook.log 2>&1 & HK=$!; sleep .7; }
bat tot; kubectl create ns shop >/dev/null; kubectl create ns gac >/dev/null; kubectl label ns gac luat=mien >/dev/null; CA=$(base64 -w0 ca.crt)
cau(){ cat <<Y | kubectl apply -f - 2>&1
apiVersion: admissionregistration.k8s.io/v1
kind: $1
metadata: { name: cong-ty }
webhooks:
- name: $2.cty.vn
  clientConfig: { url: "https://127.0.0.1:8443/$2", caBundle: $CA }
  rules: [ { apiGroups: [ "" ], apiVersions: [ v1 ], operations: [ CREATE ], resources: [ pods ] } ]
  namespaceSelector: { matchExpressions: [ { key: luat, operator: NotIn, values: [ mien ] }, { key: kubernetes.io/metadata.name, operator: NotIn, values: [ kube-system ] } ] }
  failurePolicy: ${3:-Fail}
  timeoutSeconds: 3
  sideEffects: None
  admissionReviewVersions: [ v1 ]
Y
}
cau MutatingWebhookConfiguration sua; cau ValidatingWebhookConfiguration chan; sleep 1
echo "== 1 sửa rồi chặn"; p kubectl -n shop run web --image=kho.cty/web:1; kubectl -n shop get pod web -o jsonpath='{.metadata.labels} {.spec.containers[*].name}{"\n"}'; p kubectl -n shop run la --image=nginx; cat hook.log; python3 -c "
import json;d=json.load(open('yc.json'));r=d['request'];print(d['kind'],sorted(r));print(r['userInfo']['username'],r['kind'],r['operation'],r['oldObject'])"
echo "-- Deployment image lạ"; kubectl -n shop create deployment x --image=nginx 2>&1; sleep 2; kubectl -n shop get deploy x --no-headers; kubectl -n shop get events --field-selector reason=FailedCreate -o custom-columns=M:.message --no-headers | head -1; kubectl -n shop delete deploy x >/dev/null
echo "== 2 miễn trừ"; kubectl -n gac run la --image=nginx 2>&1; echo "-- ephemeral container"; kubectl -n shop debug web --image=busybox --attach=false 2>&1 | tail -1; kubectl -n shop get pod web -o jsonpath='{.spec.ephemeralContainers[*].image}{"\n"}'
echo "-- sửa image sau khi tạo"; kubectl -n shop set image pod/web web=nginx 2>&1; kubectl -n shop get pod web -o jsonpath='{.spec.containers[0].image}{"\n"}'
echo "== 3 thời gian"; do_(){ python3 - "$1" <<'P'
import subprocess,sys,time,json,ssl,urllib.request
T=open('tk.csv').read().split(',')[0]; C=ssl._create_unverified_context(); t=[]
import http.client; h=http.client.HTTPSConnection('127.0.0.1',6443,context=C)
for i in range(200):
    a=time.time(); h.request('POST','/api/v1/namespaces/shop/pods?dryRun=All',json.dumps({'metadata':{'name':f't{i}'},'spec':{'containers':[{'name':'c','image':'kho.cty/a:1'}]}}),{'Authorization':'Bearer '+T,'Content-Type':'application/json'}); r=h.getresponse(); r.read(); t.append((time.time()-a)*1000)
t.sort(); print(sys.argv[1],r.status,'p50 %.1f ms  p99 %.1f ms'%(t[100],t[197]))
P
}
do_ "hai webhook"; kubectl delete mutatingwebhookconfiguration,validatingwebhookconfiguration cong-ty >/dev/null; sleep 1.5; do_ "không webhook"
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: kho }
spec:
  matchConstraints: { resourceRules: [ { apiGroups: [ "" ], apiVersions: [ v1 ], operations: [ CREATE ], resources: [ pods ] } ] }
  validations: [ { expression: "object.spec.containers.all(c, c.image.startsWith('kho.cty/'))", message: "image la" } ]
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: kho }
spec: { policyName: kho, validationActions: [ Deny ] }
Y
sleep 2; do_ "một policy CEL"; kubectl -n shop run la --image=nginx 2>&1; kubectl delete validatingadmissionpolicy,validatingadmissionpolicybinding kho >/dev/null
echo "== 4 các kiểu hỏng"; cau ValidatingWebhookConfiguration chan >/dev/null; sleep 1; th(){ a=$(date +%s%N); kubectl -n shop run "$1" --image=${2:-kho.cty/a:1} --dry-run=server 2>&1; echo "   ($(giay $a) giây)"; }
echo "-- chậm 5 giây"; echo 5 > cham; th c1; rm cham; echo "-- cert sai tên"; bat sai; th c2; echo "-- tắt hẳn"; kill $HK; sleep .5; th c3; echo "-- Ignore, tắt hẳn"; cau ValidatingWebhookConfiguration chan Ignore >/dev/null; sleep 1; th c4 nginx; echo 5 > cham; bat tot; echo "-- Ignore, chậm"; th c5 nginx; rm cham
echo "== 5 cứu"; cau ValidatingWebhookConfiguration chan >/dev/null; kill $HK; sleep 1; th c6; kubectl delete validatingwebhookconfiguration cong-ty; sleep 1; th c6
kubectl get --raw /metrics | grep -E '^apiserver_admission_webhook_(rejection_count|fail_open_count)' | cut -c1-230 | head
