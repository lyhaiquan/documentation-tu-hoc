. $(dirname $0)/lib6.sh
eval "$(sed -n '/^app()/,/^}/p' $(dirname $0)/kb1.sh)"
app 1 | kubectl apply -f - >/dev/null; kubectl expose deploy web --type=NodePort --port=80 >/dev/null; kubectl rollout status deploy/web --timeout=90s | tail -1
Q=$(kubectl get svc web -o jsonpath='{.spec.ports[0].nodePort}'); sleep 6
echo "== 4 không readiness"; goi g4 $Q; KHONG=1 app 4 | kubectl apply -f -; theo 40 web; thoi; tong g4
echo "== 5 Recreate"; goi g5 $Q; CL='{ type: Recreate }' app 5 | kubectl apply -f - ; theo 40 web; thoi; tong g5; awk '$NF!="200"{if(!a)a=$1;b=$1}END{print "lỗi từ",a,"tới",b,"ms, dài",(b-a)/1000,"s"}' g5
echo "== 6 scale không sinh revision"; p kubectl scale deploy web --replicas=2; sleep 1; p kubectl rollout history deploy/web; p kubectl rollout restart deploy web; sleep 1; p kubectl get deploy web -o jsonpath='{.spec.template.metadata.annotations}'; echo; p kubectl rollout history deploy/web
echo "== 7 minReadySeconds"; kubectl rollout status deploy/web --timeout=60s | tail -1; kubectl patch deploy web -p '{"spec":{"minReadySeconds":10,"strategy":{"type":"RollingUpdate","rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'; kubectl set env deploy/web BAN=7 ; theo 45 web; p kubectl get deploy web
echo "== 8 cả hai bằng 0"; p kubectl patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":0,"maxUnavailable":0}}}}'
