cd /tmp/k8s
echo "== 3. lam lai tren may that"
kubectl create namespace thu-4-4
kubectl -n thu-4-4 create deployment web --image=nginx:1.29 --replicas=3
kubectl -n thu-4-4 rollout status deployment/web --timeout=90s
kubectl -n thu-4-4 get pods -w --output-watch-events -v=6 2>v.log >w.log & W=$!
sleep 2; kubectl -n thu-4-4 delete pod $(kubectl -n thu-4-4 get pod -o name | head -1 | cut -d/ -f2); sleep 3; kill $W
grep -o 'url="[^"]*"\|GET https://[^ ]*' v.log | grep pods
cat w.log
RV=$(kubectl get --raw /api/v1/namespaces/thu-4-4/pods | grep -o '"resourceVersion":"[0-9]*"' | head -1 | grep -o '[0-9]*')
kubectl -n thu-4-4 scale deployment web --replicas=4
echo "RV=$RV"
kubectl get --raw "/api/v1/namespaces/thu-4-4/pods?watch=1&resourceVersion=$RV&timeoutSeconds=5&allowWatchBookmarks=true" | cut -c1-100
kubectl get --raw "/api/v1/namespaces/thu-4-4/pods?watch=1&sendInitialEvents=true&resourceVersionMatch=NotOlderThan&allowWatchBookmarks=true&timeoutSeconds=3" | tail -1
kubectl get --raw /metrics | grep '^apiserver_watch_cache_events_dispatched_total{.*resource="pods"'
kubectl delete namespace thu-4-4 --timeout=60s
