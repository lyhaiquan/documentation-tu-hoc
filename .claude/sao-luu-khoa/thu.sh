kubectl get no; kubectl create deployment web --image=nginx:1.29 --replicas=3; kubectl expose deploy web --port=80
kubectl rollout status deploy/web --timeout=20s; kubectl get po -o wide; kubectl get endpointslice
kubectl set image deploy/web nginx=nginx:1.30; kubectl rollout status deploy/web --timeout=30s; kubectl get rs
P=$(kubectl get po -o name | head -1); time kubectl delete $P; kubectl get po
kubectl create ns x; kubectl create quota q -n x --hard=pods=1; time kubectl delete ns x
kubectl auth can-i create po --as=an; ps -eo rss,comm --sort=-rss | head -7; cat kubelet-gia.log | tail -5
