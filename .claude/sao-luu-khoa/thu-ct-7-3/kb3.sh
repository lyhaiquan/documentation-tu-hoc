p(){ echo "\$ $*"; "$@" 2>&1; }
for i in 1 2 3; do kubectl label node node-$i topology.kubernetes.io/zone=vung-$( [ $i = 1 ] && echo a || echo b ) >/dev/null; done
cat <<'Y' | kubectl apply -f - >/dev/null
apiVersion: apps/v1
kind: Deployment
metadata: { name: kho }
spec: { replicas: 250, selector: { matchLabels: { app: kho } }, template: { metadata: { labels: { app: kho } }, spec: { containers: [ { name: c, image: x, resources: { requests: { cpu: 1m } } } ] } } }
---
apiVersion: v1
kind: Service
metadata: { name: kho }
spec: { selector: { app: kho }, ports: [ { port: 80, targetPort: 8080 } ] }
Y
dem(){ kubectl get endpointslice -l kubernetes.io/service-name=kho -o json | python3 -c 'import json,sys; d=json.load(sys.stdin)["items"]; print("  ".join("%s: %d địa chỉ, %d byte"%(i["metadata"]["name"],len(i["endpoints"] or []),len(json.dumps(i,separators=(",",":")))) for i in d))'; }
sang(){ for i in $(seq 100); do [ "$(kubectl get deploy kho -o jsonpath='{.status.readyReplicas}')" = $1 ] && break; sleep .5; done; sleep 3; }
sang 250; echo "== 1 250 pod"; dem
echo "== 2 một pod đổi thì lát nào đổi"; kubectl get endpointslice -l kubernetes.io/service-name=kho -o jsonpath='{range .items[*]}{.metadata.name}{" gen="}{.metadata.generation}{"\n"}{end}'; kubectl delete pod $(kubectl get pod -l app=kho -o jsonpath='{.items[0].metadata.name}') --wait=false >/dev/null; sleep 6; echo "--"; kubectl get endpointslice -l kubernetes.io/service-name=kho -o jsonpath='{range .items[*]}{.metadata.name}{" gen="}{.metadata.generation}{"\n"}{end}'
echo "== 3 thu về 120"; kubectl scale deploy/kho --replicas=120 >/dev/null; sang 120; sleep 4; dem
echo "== 4 cùng vùng"; kubectl scale deploy/kho --replicas=6 >/dev/null; sang 6; p kubectl patch svc kho -p '{"spec":{"trafficDistribution":"PreferSameZone"}}'; sleep 3
kubectl get endpointslice -l kubernetes.io/service-name=kho -o json | python3 -c 'import json,sys
for i in json.load(sys.stdin)["items"]:
  for e in i["endpoints"] or []: print(e["addresses"][0],e["nodeName"],"zone="+e.get("zone",""),"hints="+json.dumps(e.get("hints",{})))'
