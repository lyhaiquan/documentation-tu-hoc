source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
K=$HOME/encryption-config.yaml; cp $K khoa-goc.yaml
nen
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca2.key -out ca2.crt -days 30 -subj "/CN=ca-khac" 2>/dev/null
echo "== 1. CA khác: đuôi của dòng log"
lai; doi api --client-ca-file $HOME/ca2.crt; : >log/api.log; mapfile -t c < co/api; setsid kube-apiserver "${c[@]}" >>log/api.log 2>&1 </dev/null & echo $! >log/api.pid; sleep 10
kubectl get ns --request-timeout=8s >/dev/null 2>&1
grep 'Unable to authenticate' log/api.log | head -n 1 | grep -oE '"Unable to authenticate the request"|x509: .*' | cut -c1-200
echo "== 2. khóa mã hóa sai: livez, readyz sau 30 giây"
lai; cp $B/api co/
printf 'kind: EncryptionConfiguration\napiVersion: apiserver.config.k8s.io/v1\nresources:\n  - resources: [secrets]\n    providers:\n      - aescbc: { keys: [{ name: key2, secret: %s }] }\n      - identity: {}\n' $(head -c 32 /dev/urandom | base64) > $K
do_api 100
echo "API $(song api); livez=$(anon /livez) readyz=$(anon /readyz)"
chay "curl -s -m 8 --cacert ca.crt --cert admin.crt --key admin.key '$API/readyz?verbose' | grep -v '^\[+\]'"
chay "curl -s -m 8 --cacert ca.crt --cert admin.crt --key admin.key '$API/livez?verbose' | grep -v '^\[+\]' | tail -n 3"
cp khoa-goc.yaml $K
echo "== 3. đổi dải Service trên cụm đang chạy: controller nói gì"
lai; cp $B/kcm co/; bat api; bat kcm
chay "kubectl get svc kubernetes"
lai; doi api --service-cluster-ip-range 10.96.0.0/24; : >log/api.log; bat api; sleep 20
chay "kubectl get servicecidr"
chay "kubectl get events -A --field-selector involvedObject.kind=ServiceCIDR -o custom-columns=REASON:.reason,MSG:.message"
grep -E 'Inconsistent ServiceCIDR' log/api.log | head -n 1 | cut -c1-260
kubectl create service clusterip moi --tcp=80; chay "kubectl get svc moi"
