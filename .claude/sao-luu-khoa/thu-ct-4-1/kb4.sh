M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-1
cp $M/web.yaml $M/in-audit.py .
kubectl version 2>/dev/null | grep -i server
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
kubectl create service clusterip web --tcp=80:80 >/dev/null; sleep 4
echo "== apply"
t0=$(date +%s.%N)
kubectl apply -f web.yaml; echo "exit=$?"
python3 -c "print('apply mất %.2f s' % ($(date +%s.%N)-$t0))"
echo "== ngay sau apply"
kubectl get deploy web
echo "== rollout"
kubectl rollout status deployment/web --timeout=60s; echo "exit=$?"
python3 -c "print('xong sau %.2f s' % ($(date +%s.%N)-$t0))"
sleep 5
echo "== kết quả"
kubectl get deploy,rs,pods -o wide
echo "== events"
kubectl get events --sort-by=.metadata.creationTimestamp
echo "== audit"
python3 in-audit.py /tmp/k8s/audit.log $t0
echo "== kubelet ghi gì"
grep '"userAgent":"kubelet-gia"' /tmp/k8s/audit.log | grep '"namespace":"shop"' | head -1 | python3 -c 'import json,sys;e=json.loads(sys.stdin.read());print(e["user"]["username"],e["userAgent"],e["verb"],e["requestURI"].split("?")[0])'
echo "== binding lần hai"
P=$(kubectl get pods -o name | head -1 | cut -d/ -f2)
kubectl get pod $P -o jsonpath='nodeName={.spec.nodeName}{"\n"}'
echo "{\"apiVersion\":\"v1\",\"kind\":\"Binding\",\"metadata\":{\"name\":\"$P\"},\"target\":{\"apiVersion\":\"v1\",\"kind\":\"Node\",\"name\":\"node-3\"}}" > b.json
kubectl create --raw /api/v1/namespaces/shop/pods/$P/binding -f b.json; echo "exit=$?"
echo "== sửa nodeName bằng patch"
kubectl patch pod $P -p '{"spec":{"nodeName":"node-2"}}' 2>&1 | head -5
kubectl apply -f web.yaml; kubectl rollout status deployment/web --timeout=60s; sleep 3
cp $M/in-audit-bai.py .; python3 in-audit-bai.py /tmp/k8s/audit.log
