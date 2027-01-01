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
do_(){ python3 - "$1" <<'P'
import subprocess,sys,time,json,ssl,urllib.request
T=open('tk.csv').read().split(',')[0]; C=ssl._create_unverified_context(); t=[]
import http.client; h=http.client.HTTPSConnection('127.0.0.1',6443,context=C)
for i in range(200):
    a=time.time(); h.request('POST','/api/v1/namespaces/shop/pods?dryRun=All',json.dumps({'metadata':{'name':f't{i}'},'spec':{'containers':[{'name':'c','image':'kho.cty/a:1'}]}}),{'Authorization':'Bearer '+T,'Content-Type':'application/json'}); r=h.getresponse(); r.read(); t.append((time.time()-a)*1000)
t.sort(); print(sys.argv[1],r.status,'p50 %.1f ms  p99 %.1f ms'%(t[100],t[197]))
P
}
cau MutatingWebhookConfiguration sua >/dev/null; cau ValidatingWebhookConfiguration chan >/dev/null; sleep 1.5
echo "== 1 thời gian"; do_ "hai webhook"; kubectl delete mutatingwebhookconfiguration cong-ty >/dev/null; sleep 1.5; do_ "một webhook"; kubectl delete validatingwebhookconfiguration cong-ty >/dev/null; sleep 1.5; do_ "không webhook"
echo "== 2 policy phủ đủ ba loại container và cả lúc sửa"
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: kho }
spec:
  matchConstraints: { resourceRules: [ { apiGroups: [ "" ], apiVersions: [ v1 ], operations: [ CREATE, UPDATE ], resources: [ pods, pods/ephemeralcontainers ] } ] }
  matchConditions: [ { name: bo-qua-he-thong, expression: "!(request.userInfo.username.startsWith('system:node:'))" } ]
  variables:
  - name: tat
    expression: "object.spec.containers + object.spec.?initContainers.orValue([]) + object.spec.?ephemeralContainers.orValue([])"
  validations:
  - expression: "variables.tat.all(c, c.image.startsWith('kho.cty/'))"
    messageExpression: "'image la: ' + variables.tat.filter(c, !c.image.startsWith('kho.cty/')).map(c, c.image).join(', ')"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: kho }
spec: { policyName: kho, validationActions: [ Deny ], matchResources: { namespaceSelector: { matchExpressions: [ { key: kubernetes.io/metadata.name, operator: NotIn, values: [ kube-system ] } ] } } }
Y
sleep 2; do_ "một policy CEL"; kubectl -n shop run web --image=kho.cty/web:1; kubectl -n shop run la --image=nginx 2>&1; kubectl -n shop debug web --image=busybox --attach=false 2>&1 | tail -1; kubectl -n shop set image pod/web web=nginx 2>&1
kubectl -n shop create -f - <<'Y' 2>&1
{ apiVersion: v1, kind: Pod, metadata: { name: i }, spec: { initContainers: [ { name: a, image: alpine } ], containers: [ { name: b, image: kho.cty/a:1 } ] } }
Y
echo "-- chỉ cảnh báo"; kubectl patch validatingadmissionpolicybinding kho --type=merge -p '{"spec":{"validationActions":["Warn"]}}' >/dev/null; sleep 1.5; kubectl -n shop run la2 --image=nginx 2>&1; kubectl delete validatingadmissionpolicy,validatingadmissionpolicybinding kho >/dev/null
echo "== 3 webhook bắt mọi thứ, rồi chết"; kill $HK; kubectl get nodes --no-headers | awk '{print $1,$2}'; kubectl get lease -n kube-system
cat <<Y | kubectl apply -f - 
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata: { name: tham }
webhooks:
- { name: tham.cty.vn, clientConfig: { url: "https://127.0.0.1:8443/chan", caBundle: $CA }, rules: [ { apiGroups: [ "*" ], apiVersions: [ "*" ], operations: [ "*" ], resources: [ "*/*" ] } ], failurePolicy: Fail, timeoutSeconds: 3, sideEffects: None, admissionReviewVersions: [ v1 ] }
Y
a=$(date +%s%N); for i in $(seq 26); do sleep 2; n=$(kubectl get nodes --no-headers | awk '{print $2}' | sort | uniq -c | tr '\n' ' '); k=$(pgrep -fc 'kube-controller-manager|kcm ' ); [ "$n$k" != "$cu" ] && echo "$(giay $a) giây: node $n, tiến trình controller-manager $k"; cu="$n$k"; done
kubectl -n shop get pods --no-headers | head -3; kubectl -n shop scale deploy x 2>&1 | head -1; kubectl -n shop create cm a 2>&1 | cut -c1-200; ls *.log; grep -h "webhook\|lost\|renew" kcm*.log 2>/dev/null | tail -4 | cut -c1-330
echo "-- gỡ"; kubectl delete validatingwebhookconfiguration tham; sleep 6; kubectl get nodes --no-headers | awk '{print $1,$2}'
