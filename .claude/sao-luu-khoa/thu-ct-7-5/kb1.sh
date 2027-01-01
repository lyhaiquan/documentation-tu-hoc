. $(dirname $0)/lib6.sh
D=$(cd $(dirname $0); pwd)
for a in web:2 gio:1 anh:1; do n=${a%:*}; cat <<Y; done | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: Deployment
metadata: { name: $n }
spec: { replicas: ${a#*:}, selector: { matchLabels: { app: $n } }, template: { metadata: { labels: { app: $n } }, spec: { terminationGracePeriodSeconds: 1, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'mkdir -p /w/cgi-bin; printf "#!/bin/sh\necho; echo $n \$(hostname) khach=\$HTTP_X_FORWARDED_FOR" > /w/cgi-bin/x; chmod +x /w/cgi-bin/x; for f in / /gio /gio/7 /anh/a.png /gioithieu; do mkdir -p /w\${f%/*}; done; printf "H:/w\n" > /c; echo $n > /w/index.html; exec httpd -f -p 8080 -h /w' ] } ] } } }
---
apiVersion: v1
kind: Service
metadata: { name: $n }
spec: { selector: { app: $n }, ports: [ { port: 80, targetPort: 8080 } ] }
---
Y
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -keyout k -out c -subj /CN=shop.vn -addext subjectAltName=DNS:shop.vn 2>/dev/null; kubectl create secret tls shop-tls --key k --cert c >/dev/null
echo "== 1 Ingress khi chưa có controller"; cat <<'Y' | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: { name: shop }
spec:
  ingressClassName: tu-viet
  tls: [ { hosts: [ shop.vn ], secretName: shop-tls } ]
  rules:
  - host: shop.vn
    http:
      paths:
      - { path: /, pathType: Prefix, backend: { service: { name: web, port: { number: 80 } } } }
      - { path: /gio, pathType: Prefix, backend: { service: { name: gio, port: { number: 80 } } } }
  - host: anh.shop.vn
    http: { paths: [ { path: /, pathType: Prefix, backend: { service: { name: anh, port: { number: 80 } } } } ] }
Y
sleep 3; p kubectl get ingress shop; p kubectl get events --field-selector involvedObject.kind=Ingress
echo "== 2 dựng cửa: nginx + controller tự viết"; cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: cua, labels: { app: cua } }
spec:
  terminationGracePeriodSeconds: 1
  volumes: [ { name: t, secret: { secretName: shop-tls } } ]
  containers: [ { name: nginx, image: "nginx:1.29-alpine", imagePullPolicy: IfNotPresent, volumeMounts: [ { name: t, mountPath: /tls/shop-tls } ] } ]
---
apiVersion: v1
kind: Service
metadata: { name: cua }
spec: { type: NodePort, selector: { app: cua }, ports: [ { name: h, port: 80, nodePort: 30080 }, { name: s, port: 443, nodePort: 30443 } ] }
Y
for d in web gio anh; do kubectl rollout status deploy/$d --timeout=90s >/dev/null; done; kubectl wait --for=condition=Ready pod/cua --timeout=90s >/dev/null || { kubectl describe pod cua | tail -5; nut node-0 'ctr -n k8s.io images ls -q | head'; }
nap(){ python3 $D/dieu-khien.py > nginx.conf; kubectl exec -i cua -- sh -c 'cat > /etc/nginx/nginx.conf; nginx -t 2>&1 | tail -1; nginx -s reload 2>/dev/null' < nginx.conf; sleep 2; }
nap; cat nginx.conf; g(){ echo "-- $1"; curl -s -m 5 -w ' %{http_code}\n' --resolve shop.vn:30080:192.168.50.20 --resolve anh.shop.vn:30080:192.168.50.20 --resolve la.vn:30080:192.168.50.20 --resolve shop.vn:30443:192.168.50.20 --cacert c $2 $1 2>&1 | tr -d '\n'; echo; }
for u in http://shop.vn:30080/cgi-bin/x http://anh.shop.vn:30080/cgi-bin/x http://la.vn:30080/ http://shop.vn:30080/gio http://shop.vn:30080/gioithieu https://shop.vn:30443/cgi-bin/x; do g $u; done
echo "log 404 của từng app cho biết ai nhận /gio và /gioithieu"
echo "== 3 TLS"; curl -sv --cacert c --resolve shop.vn:30443:192.168.50.20 https://shop.vn:30443/ 2>&1 | grep -E "SSL connection|subject:|issuer:|SSL cert" ; curl -sS -m 5 --cacert c --resolve khac.vn:30443:192.168.50.20 https://khac.vn:30443/ 2>&1 | head -1
echo "== 4 thêm pod: controller nạp lại"; kubectl scale deploy/gio --replicas=3 >/dev/null; kubectl rollout status deploy/gio --timeout=60s >/dev/null; sleep 1; grep "upstream gio" nginx.conf; nap; grep "upstream gio" nginx.conf
echo "== 5 chia 10%"; python3 - <<'P'
s=open('nginx.conf').read(); s=s.replace('  access_log off;','  access_log off;\n  split_clients "$request_id" $dich { 10% gio; * web; }'); s=s.replace('proxy_pass http://web;','proxy_pass http://$dich;'); open('n2','w').write(s)
P
kubectl exec -i cua -- sh -c 'cat > /etc/nginx/nginx.conf; nginx -t 2>&1 | tail -1; nginx -s reload 2>/dev/null' < n2; sleep 2; curl -s --resolve shop.vn:30080:192.168.50.20 "http://shop.vn:30080/cgi-bin/x?[1-300]" | awk '{print $1}' | sort | uniq -c
echo "== 6 HTTPRoute khi chưa cài CRD"; printf 'apiVersion: gateway.networking.k8s.io/v1\nkind: HTTPRoute\nmetadata: { name: shop }\n' | kubectl apply -f - 2>&1
