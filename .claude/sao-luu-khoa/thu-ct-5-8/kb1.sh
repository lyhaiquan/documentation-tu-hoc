. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base
thu "cụm lành"
p kubectl get nodes
p kubectl get pods -o wide
p kubectl get svc web
p sh -c "etcdctl get /registry/secrets/default --prefix --keys-only | head -n 3"
kubectl create secret generic mau --from-literal=mykey=mydata >/dev/null
echo '$ etcdctl get /registry/secrets/default/mau | hexdump -C | head -n 5'
etcdctl get /registry/secrets/default/mau | od -A x -t x1z -v | head -n 5
echo "== phá: tắt scheduler"
tat sched
GIU=1 thu "tắt scheduler"
p kubectl get pods -l app=d$R -o wide
p sh -c "kubectl get events --field-selector involvedObject.kind=Pod 2>&1 | grep d$R- | head -n 4; echo \"(số Event nhắc tới d$R: \$(kubectl get events 2>/dev/null | grep -c d$R-))\""
bat sched; sleep 8
p kubectl get pods -l app=d$R -o wide
kubectl delete deploy/d$R svc/m$R >/dev/null 2>&1
thu "bật lại scheduler"
echo "== phá: tắt controller-manager"
tat kcm
GIU=1 thu "tắt controller-manager"
p kubectl get deploy d$R
p kubectl get rs -l app=d$R
p kubectl get endpointslices
bat kcm; sleep 12
p kubectl get deploy d$R
p kubectl get rs -l app=d$R
kubectl delete deploy/d$R svc/m$R >/dev/null 2>&1
thu "bật lại controller-manager"
