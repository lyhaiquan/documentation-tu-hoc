source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
K=$HOME/encryption-config.yaml; cp $K khoa-goc.yaml
sed -i '/leader-elect/d' co/kcm co/sched; cp co/kcm co/sched $B/
nen; sleep 20
echo "== 1. API server bật lành có dòng manifest không"; grep 'manifest file is empty' log/api.log | head -n 1
echo "== 2. khóa ký lệch, controller-manager bầu leader (mặc định)"
openssl genrsa -out sa2.key 2048 2>/dev/null
lai; doi api --service-account-signing-key-file $HOME/sa2.key; bat api
rn(){ kubectl -n kube-system get lease kube-controller-manager -o jsonpath='{.spec.renewTime}' 2>/dev/null; }
echo "renewTime trước khi bật KCM: $(rn)"
mapfile -t c < co/kcm; t=$(ms); setsid kube-controller-manager "${c[@]}" >log/kcm.log 2>&1 </dev/null & P=$!; echo $P >log/kcm.pid; bat sched
kubectl create deployment web --image=nginx:1.29-alpine --replicas=2
lan="$(rn)"; for i in $(seq 360); do kill -0 $P 2>/dev/null || { wait $P; ma=$?; echo "controller-manager thoát sau $(giay $t) s, mã $ma"; break; }; r="$(rn)"; [ "$r" != "$lan" ] && { echo "t=$(giay $t)s renewTime đổi: $r"; lan="$r"; }; sleep .25; done
echo "KCM: $(song kcm)"; grep -E 'Successfully acquired lease|"command failed"' log/kcm.log | cut -c1-230
chay "kubectl get deploy,rs,pod"
chay "kubectl get events -A"
echo "== 3. khóa mã hóa sai: theo dõi 150 giây"
lai; cp $B/api $B/kcm $B/sched co/
printf 'kind: EncryptionConfiguration\napiVersion: apiserver.config.k8s.io/v1\nresources:\n  - resources: [secrets]\n    providers:\n      - aescbc: { keys: [{ name: key2, secret: %s }] }\n      - identity: {}\n' $(head -c 32 /dev/urandom | base64) > $K
: >log/api.log; mapfile -t c < co/api; t=$(ms); setsid kube-apiserver "${c[@]}" >>log/api.log 2>&1 </dev/null & P=$!; echo $P >log/api.pid
for s in $(seq 1 15); do sleep 10; kill -0 $P 2>/dev/null || { echo "t=$(giay $t)s API đã thoát"; break; }; echo "t=$(giay $t)s pid sống, livez=$(anon /livez) readyz=$(anon /readyz)"; done
cp khoa-goc.yaml $K
