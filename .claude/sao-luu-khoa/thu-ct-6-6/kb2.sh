cho(){ for z in $(seq 60); do eval "$1" >/dev/null 2>&1 && return; sleep .5; done; echo "KHÔNG THẤY: $1"; }
p(){ echo "\$ $*"; "$@" 2>&1; }
ev(){ kubectl get events --field-selector involvedObject.name=$1 --sort-by=.metadata.creationTimestamp -o custom-columns=REASON:.reason,FROM:.source.component,MESSAGE:.message --no-headers 2>&1 | cut -c1-330; }
kubectl annotate node --all volumes.kubernetes.io/controller-managed-attach-detach=true >/dev/null   # kubelet thật tự đặt dòng này
for i in 1 2 3; do kubectl label node node-$i topology.kubernetes.io/zone=vung-$([ $i = 3 ] && echo b || echo a) >/dev/null; done
sc(){ cat <<Y
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata: { name: $1 }
provisioner: csi.vidu.dev
volumeBindingMode: $2
allowVolumeExpansion: ${3:-false}
Y
}
pvc(){ cat <<Y
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: $1 }
spec: { storageClassName: "$2", accessModes: [ ReadWriteOnce ], resources: { requests: { storage: $3 } } }
Y
}
pod(){ cat <<Y
apiVersion: v1
kind: Pod
metadata: { name: $1, annotations: { gia/bo-qua: "1" } }
spec:
  ${3:-terminationGracePeriodSeconds: 0}
  containers: [ { name: c, image: x, volumeMounts: [ { name: d, mountPath: /data } ] } ]
  volumes: [ { name: d, persistentVolumeClaim: { claimName: $2 } } ]
Y
}
pv(){ cat <<Y
apiVersion: v1
kind: PersistentVolume
metadata: { name: $1 }
spec:
  capacity: { storage: $2 }
  accessModes: [ ReadWriteOnce ]
  storageClassName: "$3"
  persistentVolumeReclaimPolicy: ${4:-Retain}
  csi: { driver: csi.vidu.dev, volumeHandle: $1 }
  ${5:-}
Y
}
echo "== 1 đơn nộp, chưa ai dùng"; sc cho WaitForFirstConsumer true | kubectl apply -f -; sc ngay Immediate | kubectl apply -f -
printf 'apiVersion: storage.k8s.io/v1\nkind: CSIDriver\nmetadata: { name: csi.vidu.dev }\nspec: { attachRequired: true }\n' | kubectl apply -f -
pvc don-1 cho 8Gi | kubectl apply -f -; pvc don-2 ngay 8Gi | kubectl apply -f -; sleep 3; p kubectl get pvc; echo "-- don-1"; ev don-1; echo "-- don-2"; ev don-2
echo "== 2 có pod dùng"; pod app don-1 'nodeSelector: { topology.kubernetes.io/zone: vung-b }' | kubectl apply -f -; sleep 4; p kubectl get pod app; p kubectl get pvc don-1 -o jsonpath='{.metadata.annotations.volume\.kubernetes\.io/selected-node} {.metadata.annotations.volume\.kubernetes\.io/storage-provisioner}'; echo; ev don-1
echo "== 3 tôi đóng vai provisioner: tạo PV"; pv pvc-tay-1 8Gi cho Delete "claimRef: { namespace: default, name: don-1 }
  nodeAffinity: { required: { nodeSelectorTerms: [ { matchExpressions: [ { key: topology.kubernetes.io/zone, operator: In, values: [ vung-b ] } ] } ] } }" | kubectl apply -f -; cho "kubectl get pvc don-1 | grep Bound"; cho "kubectl get volumeattachment | grep csi-"; p kubectl get pvc don-1; p kubectl get pv; p kubectl get pod app -o wide
echo "== 4 gắn vào node"; p kubectl get volumeattachment; V=$(kubectl get volumeattachment -o jsonpath='{.items[0].metadata.name}'); p kubectl get volumeattachment $V -o jsonpath='{.spec} attached={.status.attached}'; echo
kubectl patch volumeattachment $V --subresource=status --type=merge -p '{"status":{"attached":true}}'; sleep 4; p kubectl get volumeattachment; ev app; p kubectl get node node-3 -o jsonpath='{.status.volumesAttached}'; echo
echo "== 5 node khác cũng đòi"; pod app2 don-1 'nodeName: node-1' | kubectl apply -f -; cho "kubectl get events --field-selector involvedObject.name=app2 | grep Attach";  ev app2; p kubectl get volumeattachment
echo "== 6 ghép tay theo kích thước"; for x in 5 10 20; do pv dia-$x ${x}Gi tay | kubectl apply -f - ; done; pvc don-8 tay 8Gi | kubectl apply -f -; cho 'kubectl get pvc don-8 | grep Bound'; pvc don-8b tay 8Gi | kubectl apply -f -; cho 'kubectl get pvc don-8b | grep Bound'; pvc don-8c tay 8Gi | kubectl apply -f -; sleep 3; p kubectl get pvc don-8 don-8b don-8c; p kubectl get pv
echo "== 7 Retain"; p kubectl delete pvc don-8; sleep 3; p kubectl get pv dia-10; sleep 12; p kubectl get pvc don-8c; p kubectl patch pv dia-10 --type=json -p '[{"op":"remove","path":"/spec/claimRef"}]'; cho 'kubectl get pvc don-8c | grep Bound'; p kubectl get pvc don-8c; p kubectl get pv dia-10
echo "== 8 xóa PVC đang dùng"; p kubectl delete pvc don-1 --wait=false; sleep 2; p kubectl get pvc don-1; p kubectl get pvc don-1 -o jsonpath='{.metadata.finalizers}'; echo
echo "== 9 mở rộng"; p kubectl patch pvc don-8b -p '{"spec":{"resources":{"requests":{"storage":"30Gi"}}}}'; pvc don-3 cho 8Gi | kubectl apply -f - >/dev/null; pv pvc-tay-3 8Gi cho Delete "claimRef: { namespace: default, name: don-3 }" | kubectl apply -f - >/dev/null; cho 'kubectl get pvc don-3 | grep Bound'; p kubectl patch pvc don-3 -p '{"spec":{"resources":{"requests":{"storage":"12Gi"}}}}'; sleep 4; p kubectl get pvc don-3; ev don-3; p kubectl patch pvc don-3 -p '{"spec":{"resources":{"requests":{"storage":"4Gi"}}}}'
