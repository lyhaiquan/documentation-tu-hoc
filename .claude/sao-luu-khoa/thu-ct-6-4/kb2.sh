. $(dirname $0)/lib6.sh
eval "$(sed -n '/^pod()/,/^}/p;/^cg()/p' $(dirname $0)/kb3.sh)"
echo "== 6 giành CPU theo request"; B='for i in 1 2 3 4; do while :; do :; done & done; wait'
pod it 'requests: { cpu: 200m }' "$B" | kubectl apply -f - >/dev/null; pod nhieu 'requests: { cpu: 600m }' "$B" | kubectl apply -f - >/dev/null; pod khong '' "$B" | kubectl apply -f - >/dev/null
kubectl wait --for=condition=Ready pod/it pod/nhieu pod/khong --timeout=60s >/dev/null; for x in it nhieu khong; do echo "-- $x"; cg $(kubectl get pod $x -o jsonpath='{.metadata.uid}'); done
U="$(for x in it nhieu khong; do echo "$x=$(kubectl get pod $x -o jsonpath='{.metadata.uid}')"; done | tr '\n' ' ')"
nut node-0 "for v in 1 2; do for c in $U; do echo \$c | cut -d= -f1; d=\$(ls -d /sys/fs/cgroup/kubepods*/pod\${c#*=} /sys/fs/cgroup/kubepods*/*/pod\${c#*=} 2>/dev/null | head -1); grep usage_usec \$d/cpu.stat; done; [ \$v = 1 ] && sleep 20; done" | paste - - | tee u; awk '{if($1 in a)printf "%s: %.2f CPU\n",$1,($3-a[$1])/20e6; else a[$1]=$3}' u
kubectl delete pod it nhieu khong --now >/dev/null
echo "== 7 node cạn RAM"; n0 'grep -E "MemTotal|MemAvailable" /proc/meminfo; grep -iA6 eviction /var/lib/kubelet/kubelet-config.yaml'
pod dam 'requests: { cpu: 100m, memory: 64Mi }, limits: { cpu: 100m, memory: 64Mi }' 'sleep 9999' | kubectl apply -f - >/dev/null
VM=1 pod vuot 'requests: { memory: 100Mi }' 'i=0; while [ $i -lt 28 ]; do dd if=/dev/zero of=/v/$i bs=1M count=10 2>/dev/null; i=$((i+1)); sleep .2; done; sleep 9999' | kubectl apply -f - >/dev/null
VM=1 pod trong-muc 'requests: { memory: 300Mi }' 'i=0; while [ $i -lt 40 ]; do dd if=/dev/zero of=/v/$i bs=1M count=5 2>/dev/null; i=$((i+1)); sleep .2; done; sleep 9999' | kubectl apply -f - >/dev/null
VM=1 pod tha '' 'i=0; while [ $i -lt 100 ]; do dd if=/dev/zero of=/v/$i bs=1M count=3 2>/dev/null; i=$((i+1)); sleep .5; done; sleep 9999' | kubectl apply -f - >/dev/null
for i in $(seq 30); do s="$(kubectl get pods --no-headers | awk '{printf "%s=%s ",$1,$3}')$(kubectl get node node-0 -o jsonpath='MemoryPressure={.status.conditions[?(@.type=="MemoryPressure")].status}')"; [ "$s" != "$c" ] && { echo "t=${SECONDS}s $s còn: $(nut node-0 'grep MemAvailable /proc/meminfo' | awk '{print int($2/1024)"Mi"}')"; c=$s; }; sleep 4; done
p kubectl get pods; for x in tha vuot trong-muc dam; do echo "$x: $(kubectl get pod $x -o jsonpath='{.status.reason} | {.status.message}')"; done
p kubectl get node node-0 -o jsonpath='{.spec.taints}'; echo; n0 'grep -iE "eviction manager: (must|pods ranked|pod .* evicted|attempting)" /var/log/kubelet.log | cut -c1-300 | head -8'
