chay() { echo "\$ $*"; eval "$@" 2>&1; }
serial() { echo | openssl s_client -connect 127.0.0.1:6443 2>/dev/null | openssl x509 -noout -serial; }
kc admin admin https://127.0.0.1:6443
echo "== ghi de chi khoa (cap lech nhau)"
ky moi2 "/CN=kubernetes" "IP:127.0.0.1,DNS:server.kubernetes.local"
cu=$(serial); n=$(wc -l < log/api.log); cp kube-api-server.key kube-api-server.key.cu
cp moi2.key kube-api-server.key; sleep 3
echo "truoc $cu"; echo "sau   $(serial)"
tail -n +$((n+1)) log/api.log | grep -m1 'private key' | cut -c1-300
cp kube-api-server.key.cu kube-api-server.key; sleep 2
echo "== bo kiem tra chung chi"
chay "kubectl get ns default --server=https://server:6443 --insecure-skip-tls-verify"
echo "== loi bat tay nam o dau phia server"
cat > db.conf <<'C'
[ca]
default_ca = d
[d]
database = idx.txt
new_certs_dir = .
serial = serial.txt
default_md = sha256
policy = p
[p]
commonName = supplied
C
: > idx.txt; echo 1000 > serial.txt
openssl req -newkey rsa:2048 -nodes -keyout h.key -out h.csr -subj /CN=kubernetes 2>/dev/null
printf 'extendedKeyUsage=serverAuth\nsubjectAltName=IP:127.0.0.1\n' > h.ext
openssl ca -batch -notext -config db.conf -cert ca.crt -keyfile ca.key -startdate $(date -u -d '-40 days' +%Y%m%d%H%M%SZ) -enddate $(date -u -d '-1 day' +%Y%m%d%H%M%SZ) -extfile h.ext -in h.csr -out h.crt >/dev/null 2>&1
mapfile -t c < co/api
dem() { kubectl --server=https://127.0.0.1:7443 --insecure-skip-tls-verify get --raw /metrics | grep '^apiserver_tls_handshake_errors_total '; }
for v in 2 5; do
  kube-apiserver "${c[@]}" --secure-port=7443 --tls-cert-file=$HOME/h.crt --tls-private-key-file=$HOME/h.key --v=$v >log/api2-$v.log 2>&1 & P=$!
  for i in $(seq 80); do curl -sk -o /dev/null https://127.0.0.1:7443/version && break; sleep .5; done; sleep 4
  echo "-- v=$v"; chay dem
  chay "kubectl get ns --server=https://127.0.0.1:7443 2>&1 | tail -n 1"
  sleep 1; chay dem
  echo "so dong TLS handshake error trong log: $(grep -c 'TLS handshake error' log/api2-$v.log)"
  grep 'TLS handshake error' log/api2-$v.log | grep -m1 'bad certificate' | cut -c1-200
  kill $P; wait $P 2>/dev/null
done
echo "== khoi lenh Lam lai (phan kubectl)"
mkdir thu && cd thu
export KUBECONFIG=$HOME/admin.kubeconfig
chay "kubectl auth whoami" | grep -v Extra
API=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}' | sed 's|https://||')
chay "echo | openssl s_client -connect $API 2>/dev/null | openssl x509 -noout -subject -enddate -ext subjectAltName"
openssl genrsa -out lan.key 2048 2>/dev/null
openssl req -new -key lan.key -subj "/CN=lan/O=thu-5-2" -out lan.csr
cat <<Y | kubectl apply -f - 2>&1
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata: { name: lan-thu-5-2 }
spec:
  request: $(base64 -w0 lan.csr)
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 3600
  usages: ["client auth"]
Y
chay "kubectl certificate approve lan-thu-5-2"
sleep 3
kubectl get csr lan-thu-5-2 -o jsonpath='{.status.certificate}' | base64 -d > lan.crt
chay "kubectl --client-certificate=lan.crt --client-key=lan.key auth whoami" | grep -v Extra
chay "kubectl delete csr lan-thu-5-2"
cd .. && rm -rf thu
