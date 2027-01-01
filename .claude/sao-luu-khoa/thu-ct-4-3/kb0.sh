export PATH=$HOME/k8s-lab/bin:$PATH
echo "== etcd"; etcd --help 2>&1 | grep -A1 -E -- '--(heartbeat-interval|election-timeout|quota-backend-bytes|max-request-bytes|snapshot-count) ' 
echo "== apiserver"; kube-apiserver --help 2>&1 | grep -E -- '--(etcd-compaction-interval|event-ttl) '
echo "== etcdctl snapshot"; etcdctl snapshot --help 2>&1 | sed -n 1,20p
echo "== etcdctl version"; etcdctl version
which etcdutl || echo "không có etcdutl"
