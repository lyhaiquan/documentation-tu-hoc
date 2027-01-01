S=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-4; cp $S/informer.py $S/doc_cu.py /tmp/k8s/
kubectl create ns shop >/dev/null
kubectl -n shop create deployment web --image=nginx:1.29 --replicas=3 >/dev/null
kubectl -n shop rollout status deploy/web --timeout=60s >/dev/null; sleep 2
kubectl proxy --port=8001 >proxy.log 2>&1 & sleep 1
python3 /tmp/k8s/informer.py > inf.log 2>&1 & INF=$!
sleep 2
kubectl -n shop run tam --image=busybox >/dev/null; sleep 2; kubectl -n shop delete pod tam >/dev/null; sleep 2
echo "== 1. doc kho ngay sau khi ghi"
python3 /tmp/k8s/doc_cu.py
echo "== 2. dut ket noi, xoa mot pod, API server khoi dong lai"
pkill -f 'kubectl proxy'; sleep .5
NAN=$(kubectl -n shop get pod -o name | head -1); echo "xoa $NAN trong luc informer mat ket noi"; kubectl -n shop delete $NAN >/dev/null; sleep 3
mapfile -d '' CMD < /proc/$(pgrep -f 'kube-apiserver --')/cmdline
pkill -9 -f 'kube-apiserver --'; while pgrep -f 'kube-apiserver --' >/dev/null; do sleep .2; done
"${CMD[@]}" >>api.log 2>&1 &
for i in $(seq 100); do kubectl get --raw /readyz >/dev/null 2>&1 && break; sleep .3; done
kubectl create ns y >/dev/null
kubectl proxy --port=8001 >>proxy.log 2>&1 &
sleep 22
cat inf.log
kill $INF
