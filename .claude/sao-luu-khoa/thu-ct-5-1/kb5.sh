nut node-0 'iptables -I INPUT -p tcp --dport 10250 -j DROP'
echo "\$ kubectl get --raw /api/v1/nodes/node-0/proxy/healthz"
s=$(date +%s); timeout 150 kubectl get --raw /api/v1/nodes/node-0/proxy/healthz 2>&1; echo "mã thoát $?, mất $(( $(date +%s)-s )) s"
