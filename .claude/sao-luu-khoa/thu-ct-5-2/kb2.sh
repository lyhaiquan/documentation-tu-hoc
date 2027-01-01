chay() { echo "\$ $*"; eval "$@" 2>&1; }
ngay() { date -u -d "$1" +%Y%m%d%H%M%SZ; }
cat > db.conf <<'C'
[ca]
default_ca = d
[d]
database = idx.txt
new_certs_dir = .
serial = serial.txt
default_md = sha256
policy = p
unique_subject = no
preserve = yes
[p]
commonName = supplied
organizationName = optional
C
: > idx.txt; echo 1000 > serial.txt
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca2.key -out ca2.crt -days 30 -subj "/CN=CA-la" 2>/dev/null
# to <ten> <subject> <SAN|-> <EKU> <tu> <den> [ca]
to() { openssl genrsa -out $1.key 2048 2>/dev/null; openssl req -new -key $1.key -subj "$2" -out $1.csr
  { echo "basicConstraints=CA:FALSE"; echo "keyUsage=critical,digitalSignature,keyEncipherment"; echo "extendedKeyUsage=$4"; [ "$3" != - ] && echo "subjectAltName=$3"; } > $1.ext
  openssl ca -batch -notext -config db.conf -cert ${7:-ca}.crt -keyfile ${7:-ca}.key -startdate $(ngay "$5") -enddate $(ngay "$6") -extfile $1.ext -in $1.csr -out $1.crt >/dev/null 2>&1; }
S=/CN=thu/O=system:masters; C=clientAuth
to tot      $S - $C '-1 day'   '+30 days'
to hethan   $S - $C '-40 days' '-1 day'
to chuatoi  $S - $C '+1 day'   '+30 days'
to calaky   $S - $C '-1 day'   '+30 days' ca2
to saieku   $S - serverAuth '-1 day' '+30 days'
to hethan_la $S - $C '-40 days' '-1 day' ca2
echo "== to client"
for t in tot hethan chuatoi calaky saieku hethan_la; do
  kc $t thu https://127.0.0.1:6443; n=$(wc -l < log/api.log)
  echo "-- $t"; chay "kubectl --kubeconfig=$t.kubeconfig auth whoami" | grep -v Extra
  echo "curl: $(curl -s -o /dev/null -w '%{http_code}' --cacert ca.crt --cert $t.crt --key $t.key https://127.0.0.1:6443/api)"
  tail -n +$((n+1)) log/api.log | grep -m1 'Unable to authenticate' | cut -c1-330
done
echo "== khong to nao"
echo "curl: $(curl -s -o /dev/null -w '%{http_code}' --cacert ca.crt https://127.0.0.1:6443/api/v1/pods)"
echo "== to server, thu bang openssl s_server"
T='DNS:may.thu,IP:127.0.0.1'
to s_hethan  /CN=kubernetes $T serverAuth '-40 days' '-1 day'
to s_chuatoi /CN=kubernetes $T serverAuth '+1 day' '+30 days'
to s_saiten  /CN=kubernetes DNS:khac.thu serverAuth '-1 day' '+30 days'
to s_saieku  /CN=kubernetes $T clientAuth '-1 day' '+30 days'
to s_calaky  /CN=kubernetes $T serverAuth '-1 day' '+30 days' ca2
to s_het_ten /CN=kubernetes DNS:khac.thu serverAuth '-40 days' '-1 day'
to s_ten_ca  /CN=kubernetes DNS:khac.thu serverAuth '-1 day' '+30 days' ca2
to s_ten_eku /CN=kubernetes DNS:khac.thu clientAuth '-1 day' '+30 days'
to s_ca_eku  /CN=kubernetes $T clientAuth '-1 day' '+30 days' ca2
for t in s_hethan s_chuatoi s_saiten s_saieku s_calaky s_het_ten s_ten_ca s_ten_eku s_ca_eku; do
  openssl s_server -accept 9443 -cert $t.crt -key $t.key -www -quiet >/dev/null 2>&1 & P=$!; sleep .7
  echo "-- $t"; kubectl get ns --server=https://127.0.0.1:9443 2>&1 | tail -n 1
  kill $P; wait $P 2>/dev/null
done
echo "== api server that voi to het han (cong 7443)"
mapfile -t c < co/api
kube-apiserver "${c[@]}" --secure-port=7443 --tls-cert-file=$HOME/s_hethan.crt --tls-private-key-file=$HOME/s_hethan.key >log/api2.log 2>&1 & P=$!
for i in $(seq 80); do curl -sk -o /dev/null https://127.0.0.1:7443/version && break; sleep .5; done; sleep 3
kill -0 $P && echo "tien trinh van chay"
chay "kubectl get ns --server=https://127.0.0.1:7443 2>&1 | tail -n 1"
grep 'TLS handshake error' log/api2.log | grep -m2 'bad certificate' | cut -c1-200
kill $P; wait $P 2>/dev/null
echo "== CSR API"
openssl genrsa -out lan.key 2048 2>/dev/null; openssl req -new -key lan.key -subj "/CN=lan/O=doi-web" -out lan.csr
csr() { cat <<Y
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata: { name: $1 }
spec:
  request: $(base64 -w0 $1.csr)
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 3600
  usages: ["client auth"]
Y
}
csr lan > lan.yaml
chay "kubectl apply -f lan.yaml"
chay "kubectl get csr"
chay "kubectl certificate approve lan"
for i in $(seq 40); do c=$(kubectl get csr lan -o jsonpath='{.status.certificate}'); [ -n "$c" ] && break; sleep .5; done
echo "$c" | base64 -d > lan.crt
chay "kubectl get csr"
chay "openssl x509 -in lan.crt -noout -subject -issuer -dates -ext extendedKeyUsage"
kc lan lan https://127.0.0.1:6443
chay "kubectl --kubeconfig=lan.kubeconfig auth whoami" | grep -v Extra
chay "kubectl delete csr lan"
chay "kubectl --kubeconfig=lan.kubeconfig auth whoami" | grep -v Extra
openssl genrsa -out boss.key 2048 2>/dev/null; openssl req -new -key boss.key -subj "/CN=boss/O=system:masters" -out boss.csr
csr boss > boss.yaml
chay "kubectl apply -f boss.yaml"
echo "== metric han to client"
chay "kubectl get --raw /metrics | grep '^apiserver_client_certificate_expiration_seconds' | head -n 20"
