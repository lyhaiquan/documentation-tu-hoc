T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443; P=$A/api/v1/namespaces/shop/pods; X=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-4/xem.py
c(){ curl -sk -H "Authorization: Bearer $T" "$@"; }
rvl(){ c $P | python3 -c 'import json,sys;print(json.load(sys.stdin)["metadata"]["resourceVersion"])'; }
kubectl create ns shop >/dev/null
kubectl -n shop create deployment web --image=nginx:1.29 --replicas=2 >/dev/null
kubectl -n shop rollout status deploy/web --timeout=60s >/dev/null; sleep 2
echo "== 1. list roi watch"
RV=$(rvl); echo "list: 2 pod, resourceVersion=$RV"
c "$P?watch=1&resourceVersion=$RV&timeoutSeconds=6" > e1.json &
sleep .5; kubectl -n shop run tam --image=busybox >/dev/null; sleep 1.5; kubectl -n shop label pod tam doi=1 >/dev/null; sleep .5; kubectl -n shop delete pod tam >/dev/null; wait $!
python3 $X e1.json
echo "== 2. dut roi noi lai tu RV cuoi"
LAST=$(python3 -c 'import json;print([json.loads(x) for x in open("e1.json")][-1]["object"]["metadata"]["resourceVersion"])'); echo "RV cuoi da thay: $LAST"
kubectl -n shop run mu-1 --image=busybox >/dev/null; sleep 1.5; kubectl -n shop delete pod mu-1 >/dev/null; sleep 3
echo "(trong luc khong ai watch: tao mu-1 roi xoa mu-1)"
c "$P?watch=1&resourceVersion=$LAST&timeoutSeconds=2" > e2.json; python3 $X e2.json
echo "== 3. bookmark, watch 6 giay, khong co gi doi"
RV=$(rvl); kubectl create ns khac >/dev/null; kubectl -n khac create configmap x >/dev/null; echo "list rv=$RV, roi tao mot configmap o ns khac"
c "$P?watch=1&resourceVersion=$RV&timeoutSeconds=6&allowWatchBookmarks=true" > e3.json; python3 $X e3.json
echo "(khong xin bookmark:)"; c "$P?watch=1&resourceVersion=$RV&timeoutSeconds=4" > e3b.json; echo "$(wc -c < e3b.json) byte"
echo "== 4. streaming list: sendInitialEvents"
c "$P?watch=1&sendInitialEvents=true&resourceVersionMatch=NotOlderThan&allowWatchBookmarks=true&timeoutSeconds=3" > e4.json; python3 $X e4.json
echo "== 5. RV=1 khi etcd chua compact"
c -w 'HTTP %{http_code}\n' "$P?watch=1&resourceVersion=1&timeoutSeconds=2" > e5.json; python3 $X e5.json
echo "== 6. etcdctl compact roi watch tu RV cu"
OLD=$(rvl); for i in $(seq 20); do kubectl -n shop annotate pod -l app=web n=$i --overwrite >/dev/null; done; NOW=$(rvl)
etcdctl --endpoints=127.0.0.1:2379 compact $NOW; echo "RV cu=$OLD"
sleep 1; c -w 'HTTP %{http_code}\n' "$P?watch=1&resourceVersion=$OLD&timeoutSeconds=2" > e6.json; python3 $X e6.json | head -4; echo "so dong: $(wc -l < e6.json)"
echo "-- list Exact o RV da compact"
c -w '\nHTTP %{http_code}\n' "$P?resourceVersion=$OLD&resourceVersionMatch=Exact" | python3 -c 'import sys;d=sys.stdin.read();print(d[:600])'
echo "== 7. API server khoi dong lai roi watch tu RV cu"
OLD=$(rvl); kubectl -n shop annotate pod -l app=web n=x --overwrite >/dev/null; kubectl create ns y >/dev/null
mapfile -d '' CMD < /proc/$(pgrep -f 'kube-apiserver --')/cmdline
pkill -f 'kube-apiserver --'; while pgrep -f 'kube-apiserver --' >/dev/null; do sleep .2; done
"${CMD[@]}" >>api.log 2>&1 &
for i in $(seq 100); do kubectl get --raw /readyz >/dev/null 2>&1 && break; sleep .3; done
echo "RV cu=$OLD, API server da san sang"
c -w 'HTTP %{http_code}\n' "$P?watch=1&resourceVersion=$OLD&timeoutSeconds=2" > e7.json; python3 $X e7.json
echo "-- kubectl voi RV do"
timeout 10 kubectl get --raw "/api/v1/namespaces/shop/pods?watch=1&resourceVersion=$OLD&timeoutSeconds=2" | cut -c1-300
