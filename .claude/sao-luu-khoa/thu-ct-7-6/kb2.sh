. $(dirname $0)/lib6.sh
D=$(cd $(dirname $0); pwd)
for n in node-0 node-1; do nut $n 'sed -i "s/\"ipMasq\": true/\"ipMasq\": false/" /etc/cni/net.d/10-bridge.conf; grep -c "ipMasq.*false" /etc/cni/net.d/10-bridge.conf' >/dev/null; done
for a in web:10.32.0.51 kho:10.32.0.50 db:10.32.0.52 la:10.32.0.53; do I=${a#*:}; a=${a%:*}; cat <<Y; done | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: $a, labels: { app: $a } }
spec: { nodeName: node-$( [ $a = kho -o $a = la ] && echo 1 || echo 0 ), terminationGracePeriodSeconds: 1, dnsPolicy: None, dnsConfig: { nameservers: [ 10.32.0.10 ] }, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'mkdir /w; echo $a > /w/index.html; httpd -f -p 8080 -h /w' ] } ] }
---
apiVersion: v1
kind: Service
metadata: { name: $a }
spec: { clusterIP: $I, selector: { app: $a }, ports: [ { port: 80, targetPort: 8080 } ] }
---
Y
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Pod
metadata: { name: dns, labels: { app: dns } }
spec: { nodeName: node-1, terminationGracePeriodSeconds: 1, containers: [ { name: c, image: "busybox:1.37", command: [ sh, -c, 'echo "kho 10.32.0.50" > /c; exec dnsd -v -c /c -p 53' ] } ] }
---
apiVersion: v1
kind: Service
metadata: { name: kube-dns }
spec: { clusterIP: 10.32.0.10, selector: { app: dns }, ports: [ { protocol: UDP, port: 53 } ] }
Y
kubectl wait --for=condition=Ready pod --all --timeout=90s >/dev/null
cip(){ kubectl get svc $1 -o jsonpath='{.spec.clusterIP}'; }; declare -A C; for a in web kho db la; do C[$a]=$(cip $a); done
bang(){ printf "%-6s" "từ"; for b in web kho db la; do printf "%-6s" $b; done; echo; for a in web kho db la; do printf "%-6s" $a; r=$(kubectl exec $a -- sh -c "for i in ${C[web]} ${C[kho]} ${C[db]} ${C[la]}; do (wget -qO- -T 2 http://\$i/ >/dev/null 2>&1 && echo \$i mo || echo \$i chan) & done; wait"); for b in web kho db la; do if [ $a = $b ]; then printf "%-6s" "-"; else printf "%-6s" $(echo "$r" | awk -v i=${C[$b]} '$1==i{print $2}'); fi; done; echo; done; }
ap(){ for n in 0 1; do python3 $D/thuc-thi.py node-$n > l$n; gui node-$n l$n /tmp/l >/dev/null; nut node-$n 'nft -f /tmp/l'; done; }
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: chan-het }
spec: { podSelector: {}, policyTypes: [ Ingress ] }
Y
echo "== 3 thêm bộ thực thi: dịch ra nft trên từng node"; ap; bang; echo "từ chính node-1 vào kho:"; nut node-1 "curl -s -m 2 http://$(kubectl get pod kho -o jsonpath='{.status.podIP}'):8080/ || echo chan"
echo "== 4 mở từng đường"; cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: kho-nhan-web }
spec: { podSelector: { matchLabels: { app: kho } }, policyTypes: [ Ingress ], ingress: [ { from: [ { podSelector: { matchLabels: { app: web } } } ], ports: [ { port: 8080 } ] } ] }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: db-nhan-kho }
spec: { podSelector: { matchLabels: { app: db } }, policyTypes: [ Ingress ], ingress: [ { from: [ { podSelector: { matchLabels: { app: kho } } } ], ports: [ { port: 8080 } ] } ] }
Y
ap; bang; cat l1; nut node-1 'nft list table inet np | grep counter'
echo "== 5 ghi nhầm cổng của Service"; kubectl patch networkpolicy kho-nhan-web --type=json -p '[{"op":"replace","path":"/spec/ingress/0/ports/0/port","value":80}]' >/dev/null; ap; kubectl exec web -- wget -qO- -T 2 http://${C[kho]}/ 2>&1; kubectl patch networkpolicy kho-nhan-web --type=json -p '[{"op":"replace","path":"/spec/ingress/0/ports/0/port","value":8080}]' >/dev/null
echo "== 6 kết nối đang mở khi luật siết lại"; ap; kubectl exec web -- sh -c "(sleep 1; echo mot; sleep 14; echo hai; sleep 1) | nc ${C[kho]} 80 > /tmp/o 2>&1; echo thoat \$? > /tmp/t" & sleep 5; kubectl delete networkpolicy kho-nhan-web >/dev/null; ap; echo "kết nối mới:"; kubectl exec web -- wget -qO- -T 2 http://${C[kho]}/ 2>&1; nut node-1 'conntrack -L -p tcp 2>/dev/null | grep dport=8080 | grep ESTAB | head -3'; wait

echo "== 7 chặn chiều ra, quên DNS"; kubectl delete networkpolicy --all >/dev/null; ap; echo "-- chưa có luật"; kubectl exec web -- wget -qO- -T 3 http://kho/ 2>&1
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: web-ra-kho }
spec: { podSelector: { matchLabels: { app: web } }, policyTypes: [ Egress ], egress: [ { to: [ { podSelector: { matchLabels: { app: kho } } } ], ports: [ { port: 8080 } ] } ] }
Y
ap; echo "-- cho web ra kho, gọi bằng IP"; kubectl exec web -- wget -qO- -T 3 http://10.32.0.50/ 2>&1; echo "-- gọi bằng tên"; kubectl exec web -- wget -qO- -T 3 http://kho/ 2>&1; nut node-0 'nft list chain inet np egress | grep counter'
kubectl patch networkpolicy web-ra-kho --type=json -p '[{"op":"add","path":"/spec/egress/-","value":{"to":[{"podSelector":{"matchLabels":{"app":"dns"}}}],"ports":[{"protocol":"UDP","port":53}]}}]' >/dev/null; ap; echo "-- mở thêm DNS"; kubectl exec web -- wget -qO- -T 3 http://kho/ 2>&1
echo HET7
