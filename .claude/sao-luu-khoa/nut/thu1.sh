kubectl get no -o wide | sed 's/  */ /g'; kubectl run web --image=nginx:1.29-alpine --port=80; kubectl run bb --image=busybox:1.37 --command -- sleep 3600
kubectl wait --for=condition=Ready pod --all --timeout=70s; kubectl get po -o wide
kubectl logs web | tail -2; kubectl exec bb -- ip -4 addr show eth0; IP=$(kubectl get po web -o jsonpath={.status.podIP}); kubectl exec bb -- wget -qO- $IP | head -4
kubectl expose pod web --type=NodePort --port=80; sleep 4; P=$(kubectl get svc web -o jsonpath={.spec.ports[0].nodePort}); curl -sI --max-time 5 http://node-0:$P | head -2; curl -sI --max-time 5 http://node-1:$P | head -1
kubectl exec bb -- wget -qO- -T5 $(kubectl get svc web -o jsonpath={.spec.clusterIP}) | head -2
kubectl create secret generic mat --from-literal=a=b; etcdctl get /registry/secrets/default/mat --print-value-only | head -c 40 | od -c | head -3
nut node-0 'free -m | head -2; crictl ps; nft list ruleset | wc -l; tail -3 /var/log/kubelet.log | cut -c1-200'
kubectl get events | tail -5; free -m | head -2
