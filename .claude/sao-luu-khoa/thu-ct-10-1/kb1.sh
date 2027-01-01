. $(dirname $0)/lib6.sh
pod(){ cat <<Y | kubectl apply -f - 2>&1
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { $2 containers: [ { name: c, image: x, $3 } ] } }
Y
}
ly(){ kubectl get pod $1 -o jsonpath='{range .status.conditions[?(@.type=="PodScheduled")]}PodScheduled={.status} {.reason}: {.message}{"\n"}{end}' 2>&1; }
p kubectl get nodes; kubectl get node node-1 -o jsonpath='capacity={.status.capacity.cpu} allocatable={.status.allocatable.cpu}{"\n"}'
kubectl create ns kin >/dev/null
echo "== 1 thiếu CPU"; for i in 1 2 3; do pod day$i "nodeName: node-$i," "resources: { requests: { cpu: 3500m } }" >/dev/null; done; sleep 2; pod cpu "" "resources: { requests: { cpu: '1' } }"; sleep 2; ly cpu; kubectl describe node node-1 | sed -n '/Allocated resources/,/memory/p'
echo "== 2 taint"; for i in 1 2 3; do kubectl taint node node-$i gpu=co:NoSchedule >/dev/null; done; pod taint "" ""; sleep 2; ly taint; for i in 1 2 3; do kubectl taint node node-$i gpu- >/dev/null; done; sleep 2; p kubectl get pod taint
echo "== 3 PVC"; cat <<'Y' | kubectl apply -f -
{ apiVersion: v1, kind: PersistentVolumeClaim, metadata: { name: dia }, spec: { accessModes: [ ReadWriteOnce ], storageClassName: nhanh, resources: { requests: { storage: 1Gi } } } }
Y
pod pvc "volumes: [ { name: d, persistentVolumeClaim: { claimName: dia } } ]," ""; sleep 3; ly pvc; p kubectl get pvc; kubectl get events --field-selector involvedObject.kind=PersistentVolumeClaim -o custom-columns=R:.reason,M:.message --no-headers; pod pvc2 "volumes: [ { name: d, persistentVolumeClaim: { claimName: khong-co } } ]," ""; sleep 2; ly pvc2
echo "-- có StorageClass chờ người dùng"; cat <<'Y' | kubectl apply -f - >/dev/null
{ apiVersion: storage.k8s.io/v1, kind: StorageClass, metadata: { name: nhanh }, provisioner: vi.du/khong-ai, volumeBindingMode: WaitForFirstConsumer }
Y
sleep 6; ly pvc; kubectl get events --field-selector involvedObject.kind=PersistentVolumeClaim -o custom-columns=R:.reason,M:.message --no-headers | tail -1; kubectl get pod pvc -o wide --no-headers
echo "== 4 quota: không có pod nào"; kubectl -n kin create quota q --hard=requests.cpu=1 >/dev/null; sleep 1; kubectl -n kin create deployment web --image=x --replicas=2; sleep 3; p kubectl -n kin get deploy,pods; kubectl -n kin get events --field-selector reason=FailedCreate -o custom-columns=M:.message --no-headers | head -1; kubectl -n kin get deploy web -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.reason}{"\n"}{end}'
echo "== 5 không ai nhận việc"; pod sai "schedulerName: khong-co," ""; pod cong "schedulingGates: [ { name: vi.du/cho-duyet } ]," ""; sleep 2; echo "sai: [$(ly sai)]"; echo "cong: [$(ly cong)]"; p kubectl get pod sai cong; kubectl describe pod sai | tail -3; pkill kube-scheduler; sleep 1; pod mo "" ""; sleep 4; echo "scheduler tắt: [$(ly mo)]"; p kubectl get pod mo; kubectl get events --field-selector involvedObject.name=mo
