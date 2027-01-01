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
echo "== 1 chưa có luật"; bang
echo "== 2 có luật chặn hết, CNI bridge không thực thi"; cat <<'Y' | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: chan-het }
spec: { podSelector: {}, policyTypes: [ Ingress ] }
Y
p kubectl get networkpolicy; sleep 2; bang
ap(){ for n in 0 1; do python3 $D/thuc-thi.py node-$n > l$n; gui node-$n l$n /tmp/l >/dev/null; nut node-$n 'nft -f /tmp/l'; done; }

echo "== 6 kết nối đang mở khi luật siết lại"
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: mo-9000 }
spec: { podSelector: { matchLabels: { app: kho } }, policyTypes: [ Ingress ], ingress: [ { from: [ { podSelector: { matchLabels: { app: web } } } ], ports: [ { port: 9000 } ] } ] }
Y
ap; K=$(kubectl get pod kho -o jsonpath='{.status.podIP}'); kubectl exec kho -- sh -c 'nc -lk -p 9000 -e cat >/dev/null 2>&1 &'; sleep 1
kubectl exec web -- sh -c "(echo truoc khi siet; sleep 20; echo sau khi siet; sleep 2) | nc $K 9000" > cu.txt 2>&1 & c=$!
sleep 6; kubectl delete networkpolicy mo-9000 >/dev/null; ap; echo "-- kết nối mới, sau khi siết"; kubectl exec web -- sh -c "echo thu | nc -w 3 $K 9000" 2>&1; wait $c; echo "-- kết nối đã mở từ trước nhận lại"; cat cu.txt; echo HET
