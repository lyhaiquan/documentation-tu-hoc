# hostPort qua portmap: thử lại cho chắc
nut node-0 'cat > /etc/cni/net.d/05-chuoi.conflist <<J
{ "cniVersion": "1.1.0", "name": "bridge",
  "plugins": [
    { "type": "bridge", "bridge": "cni0", "isGateway": true, "ipMasq": true,
      "ipam": { "type": "host-local", "subnet": "10.200.0.0/24", "routes": [ { "dst": "0.0.0.0/0" } ] } },
    { "type": "portmap", "capabilities": { "portMappings": true } }
  ] }
J
'
sleep 8
kubectl apply -f - >/dev/null <<Y
apiVersion: v1
kind: Pod
metadata: { name: cong }
spec:
  nodeName: node-0
  containers: [ { name: c, image: "nginx:1.29-alpine", ports: [ { containerPort: 80, hostPort: 8080 } ] } ]
Y
kubectl wait --for=condition=Ready pod/cong --timeout=100s
kubectl get pod cong -o wide
echo '$ curl http://192.168.50.20:8080/   (từ server)'
for i in $(seq 8); do c=$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 http://192.168.50.20:8080/); echo "lần $i: $c"; [ $c = 200 ] && break; sleep 3; done
nut node-0 'echo "$ iptables-save -t nat | grep 8080"; iptables-save -t nat | grep -E "DNAT .*to-destination|dports 8080" | grep -v KUBE'
