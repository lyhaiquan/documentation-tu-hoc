source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
san(){ openssl x509 -in kube-api-server.crt -noout -ext subjectAltName | grep -o 'IP Address:[0-9.]*' | tr '\n' ' '; echo; }
echo "== 1. API server KHÔNG khai --service-cluster-ip-range (đúng như unit file của Hard Way)"
sed -i '/service-cluster-ip-range/d' co/api
nen
chay "grep -i 'No CIDR' log/api.log | cut -c1-330"
chay "kubectl get svc kubernetes"
chay "kubectl get servicecidr"
echo "SAN trong chứng chỉ API server: $(san)"
grep service-cluster co/kcm
kubectl create deployment web --image=nginx:1.29-alpine >/dev/null
chay "kubectl expose deployment web --port=80"
chay "kubectl get svc"
chay "curl -s -m 8 --cacert ca.crt --resolve kubernetes:6443:127.0.0.1 https://kubernetes:6443/version | head -3"
for ip in 10.0.0.1 10.32.0.1; do echo "-- tờ của API server có khớp IP $ip không:"; openssl x509 -in kube-api-server.crt -noout -checkip $ip; done
echo "-- log KCM nhắc tới dải:"; grep -iE '^[EW].*(cidr|service)' log/kcm.log | head -n 4 | cut -c1-260

echo "== 2. đổi dải trên cụm đang chạy: 10.0.0.0/24 -> 10.96.0.0/24"
lai; echo "--service-cluster-ip-range=10.96.0.0/24" >> co/api; : >log/api.log; bat api; bat kcm; sleep 15
chay "kubectl get svc"
chay "kubectl get servicecidr"
chay "kubectl get events -A --field-selector involvedObject.kind=Service -o custom-columns=OBJ:.involvedObject.name,REASON:.reason,MSG:.message"
chay "kubectl create service clusterip moi --tcp=80"
chay "kubectl get svc moi"
echo "-- log API:"; grep -E '^[EW].*(ClusterIP|cluster ip|CIDR|cidr|Service)' log/api.log | head -n 5 | cut -c1-300
