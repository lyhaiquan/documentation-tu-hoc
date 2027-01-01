chay() { echo "\$ $*"; eval "$@" 2>&1; }
echo "== to do nghe"
for f in admin node-0 node-1 kube-proxy kube-controller-manager kube-scheduler kube-api-server service-accounts; do
  echo "-- $f.crt"; openssl x509 -in $f.crt -noout -subject -ext extendedKeyUsage,subjectAltName
done
echo "== to api server day du"
chay "openssl x509 -in kube-api-server.crt -noout -subject -issuer -dates -ext subjectAltName,extendedKeyUsage"
echo "== can bang tai"
ip addr add 192.168.50.10/24 dev br0; echo "192.168.50.10 api.shop.internal" >> /etc/hosts
cat > lb.py <<'P'
import socket,threading
def noi(a,b):
    try:
        while (d:=a.recv(65536)): b.sendall(d)
    except OSError: pass
    for s in (a,b):
        try: s.shutdown(socket.SHUT_RDWR)
        except OSError: pass
s=socket.socket(); s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); s.bind(("192.168.50.10",8443)); s.listen(64)
while True:
    c,_=s.accept(); u=socket.create_connection(("127.0.0.1",6443))
    threading.Thread(target=noi,args=(c,u),daemon=True).start(); threading.Thread(target=noi,args=(u,c),daemon=True).start()
P
python3 lb.py & LB=$!; sleep 1
kc admin admin https://127.0.0.1:6443
chay "kubectl get ns default"
chay "kubectl get ns default --server=https://api.shop.internal:8443"
chay "kubectl get ns default --server=https://192.168.50.10:8443"
chay "curl -sS --cacert ca.crt https://api.shop.internal:8443/version"
chay "curl -sSk https://api.shop.internal:8443/api/v1/namespaces"
echo "== 10.32.0.1 (gan tam vao lo)"
ip addr add 10.32.0.1/32 dev lo; echo "10.32.0.1 kubernetes.default.svc" >> /etc/hosts
chay "kubectl get svc kubernetes"
chay "kubectl get ns default --server=https://10.32.0.1:6443"
chay "kubectl get ns default --server=https://kubernetes.default.svc:6443"
ip addr del 10.32.0.1/32 dev lo
echo "== ky lai, nap nong"
serial() { echo | openssl s_client -connect 127.0.0.1:6443 2>/dev/null | openssl x509 -noout -serial; }
P0=$(cat log/api.pid); echo "truoc: $(serial)"
SAN=$(openssl x509 -in kube-api-server.crt -noout -ext subjectAltName | tail -n 1 | sed 's/ //g; s/IPAddress:/IP:/g')
echo "SAN cu: $SAN"
ky api-moi "/CN=kubernetes" "$SAN,DNS:api.shop.internal,IP:192.168.50.10"
moi=$(openssl x509 -in api-moi.crt -noout -serial)
T0=$(date +%s%3N)
cp api-moi.key kube-api-server.key; cp api-moi.crt kube-api-server.crt
for i in $(seq 100); do [ "$(serial)" = "$moi" ] && break; sleep .2; done
T1=$(date +%s%3N)
echo "sau:   $(serial)"
echo "api server trinh to moi sau $((T1-T0)) ms; pid truoc: $P0, pid sau: $(pgrep -f 'kube-apiserver --')"
chay "kubectl get ns default --server=https://api.shop.internal:8443"
chay "kubectl get ns default --server=https://192.168.50.10:8443"
grep -i 'dynamic_serving\|cert' log/api.log | grep -i 'load\|updat' | tail -n 6 | cut -c1-260
echo "== danh tinh"
ky an "/CN=an/O=doi-api/O=doi-web" ""; kc an an
for u in admin node-0 kube-scheduler an; do chay "kubectl auth whoami --kubeconfig=$u.kubeconfig"; done
chay "kubectl --kubeconfig=an.kubeconfig get pods"
chay "kubectl create rolebinding xem --clusterrole=view --group=doi-api"
chay "kubectl --kubeconfig=an.kubeconfig get pods"
chay "curl -sS --cacert ca.crt https://127.0.0.1:6443/api/v1/namespaces/default/pods"
kill $LB
