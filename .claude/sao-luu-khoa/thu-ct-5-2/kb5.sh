# thử file api.ext ở mục 6 và các lệnh sổ tay không cần cụm
D=$(dirname "$(readlink -f "$0")"); mkdir -p ~/ct-5-2 && cd ~/ct-5-2 || exit 1
K=~/k8s-lab/bin/kubectl
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -keyout ca.key -out ca.crt -subj /CN=CA 2>/dev/null
openssl req -newkey rsa:2048 -nodes -keyout ten-to.key -out a.csr -subj /CN=kubernetes 2>/dev/null
openssl x509 -req -in a.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 7 -extfile "$D/api.ext" -out ten-to.crt 2>/dev/null
openssl x509 -in ten-to.crt -noout -subject -ext subjectAltName,extendedKeyUsage
export KUBECONFIG=$PWD/kc
$K config set-cluster c --server=https://127.0.0.1:1 >/dev/null; $K config set-credentials u --client-certificate=ten-to.crt --client-key=ten-to.key --embed-certs=true >/dev/null
$K config set-context x --cluster=c --user=u >/dev/null; $K config use-context x >/dev/null
$K config view --raw --minify -o jsonpath='{.users[0].user.client-certificate-data}' | base64 -d | openssl x509 -noout -subject -enddate
openssl verify -CAfile ca.crt ten-to.crt
cd ~ && rm -rf ~/ct-5-2
