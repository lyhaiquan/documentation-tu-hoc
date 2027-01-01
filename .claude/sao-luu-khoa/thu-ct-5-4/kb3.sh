source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
nen
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca2.key -out ca2.crt -days 30 -subj "/CN=ca-khac" 2>/dev/null
openssl genrsa -out sa2.key 2048 2>/dev/null
echo "== 0. cụm lành"; hoi
tru(){ lai; cp $B/* co/; }
sau(){ do_api 100 && { bat kcm; bat sched; sleep 3; hoi; }; }

echo "== A. --etcd-servers sai cổng"; tru; doi api --etcd-servers http://127.0.0.1:2378; do_api; loi api '^E.*command failed'
echo "== B. --client-ca-file trỏ file không có"; tru; doi api --client-ca-file $HOME/khong-co.crt; do_api 100; tail -n 1 log/api.log | cut -c1-300
echo "== C. --tls-private-key-file không cặp với tờ"; tru; doi api --tls-private-key-file $HOME/sa2.key; do_api 100; tail -n 1 log/api.log | cut -c1-300
echo "== D. --client-ca-file là CA khác"; tru; doi api --client-ca-file $HOME/ca2.crt
: >log/api.log; mapfile -t c < co/api; setsid kube-apiserver "${c[@]}" >>log/api.log 2>&1 </dev/null & echo $! >log/api.pid; sleep 12
echo "API $(song api); livez không chứng chỉ: $(anon /livez), readyz: $(anon /readyz)"
chay "kubectl get ns --request-timeout=8s 2>&1 | tail -n 2"
bat kcm; bat sched; sleep 8
for x in api kcm sched; do echo "-- $x $(song $x):"; grep -E 'Unable to authenticate|Unauthorized|x509' log/$x.log | head -n 2 | cut -c1-260; done
echo "== E. --authorization-mode thiếu Node"; tru; doi api --authorization-mode RBAC; sau
echo "-- dòng lỗi trong log API:"; grep -E '^E' log/api.log | grep -ciE 'node|forbidden'
echo "== F. khóa ký token không cặp với khóa kiểm"; tru; doi api --service-account-signing-key-file $HOME/sa2.key; sau
echo "-- log API:"; grep -E 'Unable to authenticate' log/api.log | head -n 2 | cut -c1-260
echo "-- log KCM:"; loi kcm '^E.*(Unauthorized|unauthorized)' 3
chay "kubectl create deployment web --image=nginx:1.29-alpine --replicas=2"
sleep 8; chay "kubectl get deploy,rs,pod"
chay "kubectl delete deployment web --wait=false"
