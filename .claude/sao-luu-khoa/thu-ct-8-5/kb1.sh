. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); R=192.168.50.1:5000
python3 $D/kho.py 5000 > kho.log 2>&1 & sleep 1
n0 "mkdir -p '/etc/containerd/certs.d/$R'; printf 'server = \"http://$R\"\n[host.\"http://$R\"]\n capabilities = [\"pull\",\"resolve\"]\n' > '/etc/containerd/certs.d/$R/hosts.toml'; printf \"[plugins.'io.containerd.cri.v1.images'.registry]\n  config_path = '/etc/containerd/certs.d'\n\" >> /etc/containerd/config.toml; /lab/bat.sh tat containerd; /lab/bat.sh containerd"
d(){ python3 -c "import json;print(json.load(open('digest.json'))['$1'])"; }; echo "bản thật  $(d that)"; echo "bản giả   $(d gia)"
pod(){ cat <<Y | kubectl apply -f - 2>&1
apiVersion: v1
kind: Pod
metadata: { name: $1 }
spec: { terminationGracePeriodSeconds: 0, containers: [ { name: c, image: "$2", imagePullPolicy: Always } ] }
Y
}
cho(){ kubectl wait --for=condition=Ready pod/$1 --timeout=40s >/dev/null 2>&1; }
echo "== 1 thẻ bị dời"; pod the-1 $R/kho:1.0; cho the-1; kubectl logs the-1; d gia > the; pod the-2 $R/kho:1.0; cho the-2; kubectl logs the-2; p kubectl get pods the-1 the-2 -o custom-columns=NAME:.metadata.name,IMAGE:.spec.containers[0].image,ID:.status.containerStatuses[0].imageID
echo "== 2 ghim digest"; pod ghim $R/kho@$(d that); cho ghim; kubectl logs ghim
echo "== 3 sửa một byte"; pod hong $R/kho@$(d hong); sleep 9; kubectl get pod hong --no-headers; kubectl get events --field-selector involvedObject.name=hong -o custom-columns=M:.message --no-headers | grep -i "fail\|digest" | head -2
echo "== 4 chữ ký"; openssl ecparam -genkey -name prime256v1 -noout -out k.pem 2>/dev/null; openssl ec -in k.pem -pubout -out k.pub 2>/dev/null
ky(){ printf '{"image":"%s/kho","digest":"%s"}' $R $1; }; ky $(d that) > a.json; openssl dgst -sha256 -sign k.pem -out a.sig a.json; cat a.json; echo; for x in that gia; do ky $(d $x) > b.json; echo "$x: $(openssl dgst -sha256 -verify k.pub -signature a.sig b.json 2>&1 | head -1)"; done
echo "== 5 chặn ở cửa"; cat <<Y | kubectl apply -f - >/dev/null
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: image-ro-rang }
spec:
  matchConstraints: { resourceRules: [ { apiGroups: [ "" ], apiVersions: [ v1 ], operations: [ CREATE, UPDATE ], resources: [ pods ] } ] }
  validations:
  - { expression: "object.spec.containers.all(c, c.image.startsWith('$R/'))", message: "image phải lấy từ kho của công ty" }
  - { expression: "object.spec.containers.all(c, c.image.matches('@sha256:[0-9a-f]{64}\$'))", message: "image phải ghim bằng digest" }
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: image-ro-rang }
spec: { policyName: image-ro-rang, validationActions: [ Deny ] }
Y
for i in $(seq 30); do kubectl run thu --image=nginx --dry-run=server >/dev/null 2>&1 || break; sleep .5; done; kubectl run la --image=nginx 2>&1; kubectl run the --image=$R/kho:1.0 2>&1; kubectl run dung --image=$R/kho@$(d that) 2>&1
echo "== 6 registry thấy gì"; sort kho.log | uniq -c | sort -rn | head -6
