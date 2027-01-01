T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443; P=$A/api/v1/namespaces/shop/pods; X=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-4/xem.py
c(){ curl -sk -H "Authorization: Bearer $T" "$@"; }
kubectl create ns shop >/dev/null
kubectl -n shop create deployment web --image=nginx:1.29 --replicas=3 >/dev/null
kubectl -n shop rollout status deploy/web --timeout=60s >/dev/null; sleep 2
echo "== 1. bookmark: watch 75 giay, chi ghi configmap (khong dung pod)"
RV=$(c $P | python3 -c 'import json,sys;print(json.load(sys.stdin)["metadata"]["resourceVersion"])'); echo "list rv=$RV"
( t0=$(date +%s); c -N "$P?watch=1&resourceVersion=$RV&timeoutSeconds=75&allowWatchBookmarks=true" | while read -r l; do echo "giay $(( $(date +%s)-t0 )): ${l:0:200}"; done; echo "giay $(( $(date +%s)-t0 )): dong luong" ) > bm.txt &
B=$!
dem(){ c http://127.0.0.1:1/ >/dev/null 2>&1; curl -s http://127.0.0.1:2379/metrics | awk '/^etcd_debugging_mvcc_watcher_total /{print $2}'; }
reg(){ kubectl get --raw /metrics | grep -E "^apiserver_longrunning_requests\{.*resource=\"$1\".*verb=\"WATCH\"" | awk '{s+=$NF} END{print s+0}'; }
kubectl -n shop create configmap c1 >/dev/null
sleep 3
echo "== 2. 50 watch cung luc: etcd co them watcher khong"
echo "truoc:          etcd watcher=$(dem)  apiserver WATCH pods=$(reg pods) events=$(reg events)"
PIDS=(); for i in $(seq 50); do c -o /dev/null "$A/api/v1/pods?watch=1&timeoutSeconds=25" & PIDS+=($!); done; sleep 4
echo "50 watch pods:  etcd watcher=$(dem)  apiserver WATCH pods=$(reg pods)"
kill ${PIDS[@]} 2>/dev/null; wait ${PIDS[@]} 2>/dev/null; sleep 3
PIDS=(); for i in $(seq 50); do c -o /dev/null "$A/api/v1/events?watch=1&timeoutSeconds=25" & PIDS+=($!); done; sleep 4
echo "50 watch events: etcd watcher=$(dem)  apiserver WATCH events=$(reg events)"
kill ${PIDS[@]} 2>/dev/null; wait ${PIDS[@]} 2>/dev/null; sleep 3
echo "sau khi dong:   etcd watcher=$(dem)"
kubectl get --raw /metrics | grep -E '^apiserver_watch_cache_(capacity|events_dispatched_total|initializations_total)\{.*resource="pods"' | head
kubectl get --raw /metrics | grep -cE '^apiserver_watch_cache_initializations_total\{.*resource="events"'
echo "== 3. ghi xong doc ngay: 200 lan"
python3 - "$T" <<'PY'
import sys,json,ssl,urllib.request
T=sys.argv[1];C=ssl._create_unverified_context();U="https://127.0.0.1:6443/api/v1/namespaces/shop/configmaps"
def r(m,p="",b=None):
    q=urllib.request.Request(U+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/merge-patch+json'})
    return json.load(urllib.request.urlopen(q,context=C))
for ten,q in (("resourceVersion=0",'?resourceVersion=0'),("khong ghi resourceVersion",'')):
    cu=0
    for i in range(200):
        n=f"{ten[0]}{i}"
        r("PATCH","/c1",{"data":{"n":n}})
        l=r("GET",q)
        if [o for o in l["items"] if o["metadata"]["name"]=="c1"][0].get("data",{}).get("n")!=n: cu+=1
    print(f"list {ten}: {cu}/200 lan thay ban cu")
PY
echo "== 4. kubelet node-1 chi xin pod cua minh"
F='fieldSelector=spec.nodeName%3Dnode-1'
RV=$(c "$A/api/v1/pods?$F" | python3 -c 'import json,sys;l=json.load(sys.stdin);print(l["metadata"]["resourceVersion"])')
c "$A/api/v1/pods?watch=1&$F&resourceVersion=$RV&timeoutSeconds=6" > n1.json & W=$!
c "$A/api/v1/pods?watch=1&resourceVersion=$RV&timeoutSeconds=6" > nall.json & W2=$!
sleep 1; for n in 1 2 3; do kubectl -n shop run o-node-$n --image=busybox --overrides="{\"spec\":{\"nodeName\":\"node-$n\"}}" >/dev/null; done; wait $W $W2
echo "watch co fieldSelector: $(wc -l < n1.json) su kien, $(wc -c < n1.json) byte; khong co: $(wc -l < nall.json) su kien, $(wc -c < nall.json) byte"
python3 $X n1.json
wait $B; cat bm.txt
