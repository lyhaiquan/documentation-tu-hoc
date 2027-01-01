kubectl create ns thu-etcd
kubectl -n thu-etcd create configmap a --from-literal=x=1
kubectl -n thu-etcd get configmap a -o jsonpath='{.metadata.resourceVersion}{"\n"}'
kubectl -n thu-etcd patch configmap a -p '{"data":{"x":"2"}}'
kubectl -n thu-etcd get configmap a -o jsonpath='{.metadata.resourceVersion}{"\n"}'
kubectl get --raw /metrics | grep -E '^apiserver_storage_size_bytes|^apiserver_storage_objects\{resource="(events|configmaps)"'
kubectl delete ns thu-etcd --wait=false
echo "== etcd metrics"; curl -s 127.0.0.1:2379/metrics | grep -E '^(etcd_server_has_leader|etcd_server_quota_backend_bytes|etcd_mvcc_db_total_size_in_bytes|etcd_mvcc_db_total_size_in_use_in_bytes|etcd_server_leader_changes_seen_total|etcd_disk_wal_fsync_duration_seconds_count) '
