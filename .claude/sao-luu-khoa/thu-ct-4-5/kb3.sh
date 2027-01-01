kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
MAY=$(hostname)
che(){ sed -E "s/$MAY/<máy>/g; s/_([0-9a-f]{8})-[0-9a-f-]{27}/_\1…/g"; }
tr '\0' '\n' </proc/$(pgrep -f 'kube-controller-manager --')/cmdline > kcm.args; mapfile -t ARG < kcm.args
declare -A PID
PID[A]=$(pgrep -f 'kube-controller-manager --'); cp kcm.log A.log
bat(){ "${ARG[@]}" --secure-port=$2 >>$1.log 2>&1 & PID[$1]=$!; }
giu(){ kubectl -n kube-system get lease kube-controller-manager -o jsonpath='{.spec.holderIdentity}'; }
xem(){ kubectl -n kube-system get lease kube-controller-manager -o jsonpath='holderIdentity={.spec.holderIdentity}{"\n"}leaseDurationSeconds={.spec.leaseDurationSeconds} leaseTransitions={.spec.leaseTransitions}{"\n"}renewTime={.spec.renewTime}{"\n"}' | che; }
gio(){ date +%s.%N; }
sau(){ python3 -c "print('%.1f' % ($(gio)-$1))"; }
# ai đang giữ: A hay B (so đầu chuỗi uuid)
declare -A MA
for i in $(seq 60); do [ -n "$(giu 2>/dev/null)" ] && break; sleep .5; done; MA[A]=$(giu)
bat B 10258; sleep 6
ten(){ h=$(giu); for k in A B; do [ "${MA[$k]}" = "$h" ] && { echo $k; return; }; done; echo "mới"; }
echo "== 1. hai bản cùng chạy"
echo '$ kubectl -n kube-system get lease kube-controller-manager -o yaml   # trích'
xem
echo "đang giữ: bản $(ten)"
kubectl create deployment web --image=nginx:1.29 --replicas=3 >/dev/null; kubectl rollout status deploy/web --timeout=60s >/dev/null
chuyen(){ # $1 bản đang giữ, $2 bản chờ, $3 tín hiệu
  cu=$(giu); t0=$(gio); kill -$3 ${PID[$1]}
  kubectl delete $(kubectl get pods -o name | head -1) --wait=false >/dev/null
  doi=; du=
  for i in $(seq 120); do
    h=$(giu); [ -z "$doi" ] && [ -n "$h" ] && [ "$h" != "$cu" ] && { doi=$(sau $t0); MA[$2]=$h; }
    n=$(kubectl get pods --no-headers 2>/dev/null | grep -v Terminating | grep -c .)
    [ -z "$du" ] && [ "$n" = 3 ] && du=$(sau $t0)
    [ -n "$doi" ] && [ -n "$du" ] && break; sleep .25
  done
  echo "bản $2 giữ Lease sau $doi giây; pod bị xóa được dựng bù sau $du giây"
}
echo "== 2. giết bản đang giữ bằng SIGKILL (như máy mất điện)"
echo '$ kill -9 <pid bản A>; kubectl delete pod …'
chuyen A B KILL; xem
echo "== 3. tắt tử tế bằng SIGTERM"
bat A 10257; sleep 8
echo '$ kill -TERM <pid bản B>; kubectl delete pod …'
chuyen B A TERM; xem
echo "== 4. bản đang giữ bị treo 25 giây rồi tỉnh"
: > B.log; bat B 10258; sleep 8
echo '$ kill -STOP <pid bản A>; sleep 25; kill -CONT <pid bản A>'
kill -STOP ${PID[A]}; sleep 25; MA[B]=$(giu); echo "đang giữ: bản $(ten)"
kill -CONT ${PID[A]}; t1=$(gio); for i in $(seq 80); do kill -0 ${PID[A]} 2>/dev/null || break; sleep .25; done; TH=$(sau $t1)
kill -0 ${PID[A]} 2>/dev/null && echo "bản A: còn chạy sau $TH giây" || echo "bản A: tự thoát sau khi tỉnh $TH giây"
grep -E 'lost|Failed to renew|renew deadline|failed to renew' A.log | tail -4 | cut -c1-200 | sed -E 's/^([IEFW])[0-9]{4} [0-9:.]+ +[0-9]+ /\1 /' | che
echo "đang giữ: bản $(ten)"
kubectl get pods --no-headers | wc -l
