kubectl create ns thu-etcd
kubectl -n thu-etcd create configmap a --from-literal=x=1
kubectl -n thu-etcd get configmap a -o jsonpath='{.metadata.resourceVersion}{"\n"}'
kubectl -n thu-etcd patch configmap a -p '{"data":{"x":"2"}}'
kubectl -n thu-etcd get configmap a -o jsonpath='{.metadata.resourceVersion}{"\n"}'
kubectl get --raw /metrics | grep '^apiserver_storage_size_bytes'
kubectl delete ns thu-etcd
