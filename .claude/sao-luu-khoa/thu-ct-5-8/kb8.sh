. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base; sleep 15
thu1(){ for j in 1 2 3; do curl -s -m 8 -o /dev/null -w "%{http_code}" $IP1:$NP; echo " (curl mã $?)"; done; }
ban(){ n1 "nft list map ip kube-proxy service-nodeports; nft list map ip kube-proxy service-ips | grep -v '^$'"; }
echo "== lành"; thu1; ban
n1 /lab/bat.sh tat kube-proxy
kubectl rollout restart deploy/web >/dev/null; kubectl rollout status deploy/web --timeout=80s >/dev/null; sleep 8
echo "== đã đổi pod, kube-proxy còn tắt"; thu1; ban
n1 /lab/bat.sh kube-proxy; sleep 20
echo "== bật lại"; thu1; ban
kubectl get endpointslices -l kubernetes.io/service-name=web
n1 "(timeout 14 tcpdump -l -n -i any 'tcp port $NP or (tcp port 80 and host 192.168.50.1)' 2>/dev/null > /tmp/td &) ; sleep 2"
curl -s -m 6 -o /dev/null $IP1:$NP; echo "curl mã $?"; sleep 12
n1 "head -n 12 /tmp/td | cut -c1-200"
n1 "conntrack -L -p tcp --dport $NP 2>/dev/null | head -n 4 | cut -c1-220"
n1 "nft list ruleset | grep -c table; nft list tables"
echo "== sau 60 s"; sleep 45; thu1; ban
