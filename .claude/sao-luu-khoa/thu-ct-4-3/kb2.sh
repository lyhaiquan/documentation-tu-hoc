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
ec put /thu/k ban-5
for i in 1 2 3; do echo "-- m$i"; etcdctl --endpoints=$(ep $i) get /thu/k --consistency=s; done
echo "== bau-lai"
for lan in 1 2 3 4 5; do
  L=$(lead); R=""; for i in 1 2 3; do [ $i != $L ] && R=$R,$(ep $i); done; R=${R#,}
  t0=$(date +%s%N); tat $L; n=0
  until etcdctl --endpoints=$R --command-timeout=300ms --dial-timeout=200ms put /thu/dem $lan >/dev/null 2>&1; do n=$((n+1)); [ $n -ge 40 ] && break; done
  [ $n -ge 40 ] && { echo "KHONG LEN"; grep -h -E "\"(warn|error|fatal|panic)\"" m*.log | tail -5 | cut -c1-400; for i in 1 2 3; do echo "m$i ${PID[$i]} $(kill -0 ${PID[$i]} && echo song)"; done; break; }
  t1=$(date +%s%N); M=$(lead); echo "lan $lan: giet leader m$L -> ghi lai duoc sau $(( (t1-t0)/1000000 )) ms, $n lan ghi hong, leader moi m$M"
  bat $L; sleep 3
done
echo "== log-bau"
M=$(lead); grep -h -E 'became leader|starting a new election|lost leader' m*.log | tail -3 | python3 -c 'import json,sys
for l in sys.stdin: d=json.loads(l); print(d["ts"][11:23], d["msg"])'
