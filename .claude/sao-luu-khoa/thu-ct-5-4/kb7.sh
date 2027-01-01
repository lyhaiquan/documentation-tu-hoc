# NUT=1, CP=1: cờ --kubelet-* của API server, đo với kubelet thật
B=$HOME/goc-co; mkdir -p $B; cp $HOME/co/* $B/
chay(){ echo "\$ $*"; eval "$*" 2>&1; }
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca2.key -out ca2.crt -days 30 -subj "/CN=ca-khac" 2>/dev/null
openssl req -x509 -newkey rsa:2048 -nodes -keyout la.key -out la.crt -days 30 -subj "/CN=kubernetes" 2>/dev/null
for i in $(seq 60); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
kubectl run p --image=nginx:1.29-alpine >/dev/null; kubectl wait --for=condition=Ready pod/p --timeout=90s
thu(){ chay "kubectl get pod p --no-headers"; chay "kubectl logs p --tail=1 --request-timeout=20s 2>&1 | cut -c1-330"; chay "timeout 40 kubectl exec p -- echo exec-duoc 2>&1 | cut -c1-330"; }
doi(){ tat api; cp $B/api co/api; [ -n "$1" ] && sed -i "$1" co/api; : >log/api.log; bat api || echo "API không lên"; sleep 5; }
echo "== 0. cờ đúng"; thu
echo "== 1. --kubelet-certificate-authority là CA khác"; doi "s#^--kubelet-certificate-authority=.*#--kubelet-certificate-authority=$HOME/ca2.crt#"; thu
echo "== 2. --kubelet-client-certificate là tờ CA khác ký"; doi "s#^--kubelet-client-certificate=.*#--kubelet-client-certificate=$HOME/la.crt#; s#^--kubelet-client-key=.*#--kubelet-client-key=$HOME/la.key#"; thu
echo "== 3. bỏ cả hai cờ kubelet-client-*"; doi "/^--kubelet-client-/d"; thu
echo "== 4. trả lại"; doi ""; thu
