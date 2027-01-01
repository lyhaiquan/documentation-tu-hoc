D=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-1
gui node-0 $D/soat-duong.sh /root/soat-duong.sh >/dev/null
chay(){
  echo "\$ bash soat-duong.sh server    # trên server"; bash $D/soat-duong.sh server 2>&1
  echo "\$ bash soat-duong.sh node      # trên node-0"; nut node-0 'bash soat-duong.sh node'
  for n in node-0 node-1; do echo "\$ kubectl get --raw /api/v1/nodes/$n/proxy/healthz"; timeout 50 kubectl get --raw /api/v1/nodes/$n/proxy/healthz 2>&1; echo; done
}
echo "== bình thường"; chay
echo "== chặn 10250 trên node-0"; nut node-0 'iptables -I INPUT -p tcp --dport 10250 -j DROP'; chay
