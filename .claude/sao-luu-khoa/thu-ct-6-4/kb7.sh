. $(dirname $0)/lib6.sh
eval "$(sed -n '/^pod()/,/^}/p;/^cg()/p' $(dirname $0)/kb3.sh)"
echo "== 7 node cạn RAM"; n0 'grep -E "MemTotal|MemAvailable" /proc/meminfo; grep -iA6 eviction /var/lib/kubelet/kubelet-config.yaml'
pod dam 'requests: { cpu: 100m, memory: 64Mi }, limits: { cpu: 100m, memory: 64Mi }' 'sleep 9999' | kubectl apply -f - >/dev/null
nap(){ echo "i=0; while [ \$i -lt $1 ]; do dd if=/dev/zero of=/v/\$i bs=1M count=2 2>/dev/null; i=\$((i+1)); sleep $2; done; sleep 9999"; }
VM=1 pod trong-muc 'requests: { memory: 300Mi }' "$(nap 100 .1)" | kubectl apply -f - >/dev/null
VM=1 pod vuot 'requests: { memory: 50Mi }' "$(nap 75 .1)" | kubectl apply -f - >/dev/null
kubectl wait --for=condition=Ready pod/dam pod/trong-muc pod/vuot --timeout=90s >/dev/null; sleep 35
VM=1 pod tha '' "$(nap 94 .2)" | kubectl apply -f - >/dev/null
T=$SECONDS; for i in $(seq 40); do m=$(CHO=8 nut node-0 'awk "/MemAvailable/{print int(\$2/1024)}" /proc/meminfo' 2>/dev/null | tr -dc 0-9); echo "t=$((SECONDS-T))s còn ${m:-?}Mi $(kubectl get pods --no-headers | awk '{printf "%s=%s ",$1,$3}')$(kubectl get node node-0 -o jsonpath='MemoryPressure={.status.conditions[?(@.type=="MemoryPressure")].status}')"; [ "$(kubectl get node node-0 -o jsonpath='{.status.conditions[?(@.type=="MemoryPressure")].status}')" = True ] && d=$((d+1)); [ "${d:-0}" -ge 5 ] && break; sleep 2; done
p kubectl get pods; for x in tha vuot trong-muc dam; do echo "$x: $(kubectl get pod $x -o jsonpath='{.status.reason} | {.status.message}')"; done
p kubectl get node node-0 -o jsonpath='{.spec.taints}'; echo; n0 'grep -iE "eviction manager: (must|pods ranked|pod .* evicted|attempting)" /var/log/kubelet.log | cut -c1-300 | head -8'
