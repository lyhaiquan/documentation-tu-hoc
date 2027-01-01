. $(dirname $0)/lib6.sh
D=$(cd $(dirname $0); pwd); export PYTHONIOENCODING=utf8
for n in node-0 node-1; do nut $n 'cat >> /var/lib/kubelet/kubelet-config.yaml <<Y
clusterDNS: ["10.32.0.10"]
clusterDomain: "cluster.local"
Y
/lab/bat.sh tat kubelet; /lab/bat.sh kubelet' >/dev/null 2>&1; done
kubectl create ns shop >/dev/null
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: v1
kind: Service
metadata: { name: kube-dns, namespace: kube-system }
spec: { clusterIP: 10.32.0.10, ports: [ { name: dns, protocol: UDP, port: 53 } ] }
---
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata: { name: kube-dns-1, namespace: kube-system, labels: { kubernetes.io/service-name: kube-dns } }
addressType: IPv4
ports: [ { name: dns, protocol: UDP, port: 53 } ]
endpoints: [ { addresses: [ 192.168.50.1 ], conditions: { ready: true } } ]
---
apiVersion: v1
kind: Pod
metadata: { name: hoi, namespace: shop }
spec: { terminationGracePeriodSeconds: 1, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ] } ] }
---
apiVersion: v1
kind: Pod
metadata: { name: hoi2, namespace: shop }
spec: { terminationGracePeriodSeconds: 1, dnsConfig: { options: [ { name: ndots, value: "2" } ] }, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ] } ] }
---
apiVersion: v1
kind: Pod
metadata: { name: hoi3, namespace: shop }
spec: { terminationGracePeriodSeconds: 1, dnsPolicy: Default, containers: [ { name: c, image: "busybox:1.37", command: [ sleep, "9999" ] } ] }
Y
python3 $D/dns.py 192.168.50.1 > log 2>&1 &
kubectl -n shop wait --for=condition=Ready pod --all --timeout=90s >/dev/null
for x in hoi hoi2 hoi3; do echo "== $x"; p kubectl -n shop exec $x -- cat /etc/resolv.conf; done
echo "== busybox hỏi api.example.com"; : > log; p kubectl -n shop exec hoi -- ping -c1 -W1 api.example.com | head -2; sleep .5; cat log
echo "== conntrack"; for n in node-0 node-1; do nut $n 'conntrack -L -p udp 2>/dev/null | grep dport=53 | head -2'; done
echo "== headless"; kubectl -n shop get pod hoi -o wide | cut -c1-90
