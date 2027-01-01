kubectl create deploy web --image=nginx:1.29-alpine --replicas=2; kubectl expose deploy web --type=NodePort --port=80; kubectl rollout status deploy/web --timeout=50s
nut node-0 'pgrep -a kube-proxy | cut -c1-80; grep -vE "^\s*$" /var/log/kube-proxy.log | tail -25 | cut -c1-260; nft list tables; lsmod | grep -E "nft|nf_" | cut -c1-30 | tr "\n" ";"'
P=$(kubectl get svc web -o jsonpath={.spec.ports[0].nodePort}); curl -sI --max-time 5 http://node-0:$P | head -2; nut node-0 'tail -3 /var/log/kube-proxy.log | cut -c1-300'
