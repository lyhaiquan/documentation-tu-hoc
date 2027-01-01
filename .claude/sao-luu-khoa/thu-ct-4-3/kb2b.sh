# etcd riêng, không cần cụm
if [ -z "$TRONG" ]; then
  exec 9>/tmp/k8s-lab-0.lock; flock -w 900 9 || exit 9
  TRONG=1 exec unshare -Urnmpf --mount-proc --kill-child bash "$0"
fi
ip link set lo up; mount -t tmpfs t /tmp; cd /tmp
export PATH=$HOME/k8s-lab/bin:$PATH COLUMNS=200
export ETCDCTL_ENDPOINTS=127.0.0.1:2379
unset ETCDCTL_ENDPOINTS
C=m1=http://127.0.0.1:2280,m2=http://127.0.0.1:2380,m3=http://127.0.0.1:2480
declare -A PID
bat(){ i=$1; c=$((2279+(i-1)*100)); p=$((c+1)); etcd --name m$i --data-dir /tmp/m$i --listen-client-urls http://127.0.0.1:$c --advertise-client-urls http://127.0.0.1:$c --listen-peer-urls http://127.0.0.1:$p --initial-advertise-peer-urls http://127.0.0.1:$p --initial-cluster $C --initial-cluster-state new >>m$i.log 2>&1 & PID[$i]=$!; }
tat(){ kill -9 ${PID[$1]}; wait ${PID[$1]} 2>/dev/null; }
E1=127.0.0.1:2279; E2=127.0.0.1:2379; E3=127.0.0.1:2479; ALL=$E1,$E2,$E3
ec(){ etcdctl --endpoints=$ALL "$@" 2>&1 | grep -v '"level"'; }
ep(){ eval echo \$E$1; }
lead(){ for i in 1 2 3; do s=$(etcdctl --endpoints=$(ep $i) --command-timeout=1s --dial-timeout=1s endpoint status -w json 2>/dev/null) || continue; echo "$s" | python3 -c 'import json,sys;s=json.load(sys.stdin)[0]["Status"];sys.exit(0 if s["leader"]==s["header"]["member_id"] else 1)' && { echo $i; return; }; done; }
for i in 1 2 3; do bat $i; done; sleep 2
echo "== ba-song"
etcdctl --endpoints=$E1 endpoint status --cluster -w table
ec put /thu/k ban-1
L=$(lead); echo leader=m$L
echo "== tat-1"
F=$(( L % 3 + 1 )); G=$(( F % 3 + 1 )); echo "tat m$F (follower)"; tat $F
ec put /thu/k ban-2
etcdctl --endpoints=$(ep $L) endpoint status --cluster -w table 2>&1 | grep -v '"level"'
echo "== tat-2"
echo "tat them m$G (follower), con lai m$L"; tat $G
X=$(ep $L)
for t in 1 2; do
echo "-- put (timeout mac dinh)"; SECONDS=0; etcdctl --endpoints=$X put /thu/k ban-3 2>&1 | grep -v '"level"'; echo "sau ${SECONDS}s"
echo "-- get linearizable"; etcdctl --endpoints=$X get /thu/k 2>&1 | grep -v '"level"'
echo "-- get serializable"; etcdctl --endpoints=$X get /thu/k --consistency=s
sleep 3
done
echo "-- put timeout 12s"; SECONDS=0; etcdctl --endpoints=$X --command-timeout=12s put /thu/k ban-4 2>&1 | grep -v '"level"'; echo "sau ${SECONDS}s"
echo "-- health"; etcdctl --endpoints=$X endpoint health 2>&1 | grep -v '"level"'
echo "== bat-lai"
bat $F; bat $G; sleep 3
echo "== lich-su /thu/k sau khi bat lai (chua ghi gi them)"
timeout 3 etcdctl --endpoints=$ALL watch /thu/k --rev=2 2>&1 | grep -v '"level"' | paste - - - 
ec get /thu/k
