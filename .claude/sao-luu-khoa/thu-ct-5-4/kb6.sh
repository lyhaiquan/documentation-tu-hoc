source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
nen
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca2.key -out ca2.crt -days 30 -subj "/CN=ca-khac" 2>/dev/null
van(){ openssl x509 -noout -subject -fingerprint -sha256 | sed 's/\(Fingerprint=.\{17\}\).*/\1…/'; }
echo "== 1. KCM --root-ca-file trỏ CA khác"
tat kcm; doi kcm --root-ca-file $HOME/ca2.crt; : >log/kcm.log; bat kcm; kubectl create ns moi >/dev/null; sleep 12
echo "-- KCM $(song kcm)"; echo "CA thật của cụm:"; van < ca.crt
echo "trong ConfigMap kube-root-ca.crt của namespace mới:"; kubectl -n moi get cm kube-root-ca.crt -o jsonpath='{.data.ca\.crt}' | van
kubectl -n moi get cm kube-root-ca.crt -o jsonpath='{.data.ca\.crt}' > trong-pod.crt
chay "curl -sS -m 8 --cacert trong-pod.crt https://127.0.0.1:6443/version"
echo "-- dòng lỗi trong log KCM: $(grep -cE '^E' log/kcm.log)"
echo "== 2. bỏ hẳn --root-ca-file"
tat kcm; cp $B/kcm co/; sed -i '/root-ca-file/d' co/kcm; : >log/kcm.log; bat kcm; sleep 12
echo "-- KCM $(song kcm)"; kubectl -n moi get cm kube-root-ca.crt -o jsonpath='{.data.ca\.crt}' | van
echo "== 3. bỏ --service-account-private-key-file"
tat kcm; cp $B/kcm co/; sed -i '/service-account-private-key-file/d' co/kcm; : >log/kcm.log; bat kcm; sleep 12
echo "-- KCM $(song kcm)"; grep -iE 'private key|serviceaccount-token' log/kcm.log | head -n 3 | cut -c1-240
printf 'apiVersion: v1\nkind: Secret\nmetadata: {name: tk, annotations: {kubernetes.io/service-account.name: default}}\ntype: kubernetes.io/service-account-token\n' | kubectl apply -f - ; kubectl create deployment web --image=nginx:1.29-alpine >/dev/null; sleep 8
chay "kubectl get secret tk"
chay "kubectl get rs"
echo "== 4. hai scheduler cùng --leader-elect=false"
tat kcm; printf 'apiVersion: v1\nkind: Node\nmetadata: {name: node-1}\n' | kubectl apply -f - >/dev/null
for n in node-0 node-1; do kubectl patch node $n --subresource=status --type=merge -p '{"status":{"allocatable":{"cpu":"64","memory":"64Gi","pods":"500"},"capacity":{"cpu":"64","memory":"64Gi","pods":"500"}}}' >/dev/null; done
: >log/sched.log; setsid kube-scheduler --kubeconfig=$HOME/kube-scheduler.kubeconfig --leader-elect=false --secure-port=10260 --v=2 >log/sched2.log 2>&1 </dev/null & P2=$!; sleep 6
python3 - > pods.yaml <<'P'
for i in range(200):
    print(f"---\napiVersion: v1\nkind: Pod\nmetadata: {{name: p{i}}}\nspec:\n  tolerations: [{{operator: Exists}}]\n  containers: [{{name: c, image: nginx:1.29-alpine}}]")
P
kubectl apply -f pods.yaml >/dev/null; sleep 8
echo "hai scheduler: $(song sched), $(kill -0 $P2 2>/dev/null && echo sống || echo thoát)"
echo "pod có nodeName: $(kubectl get pod --no-headers -o custom-columns=N:.spec.nodeName | grep -c node-) / $(kubectl get pod --no-headers | wc -l)"
for f in sched sched2; do echo "-- log $f: $(grep -c 'already assigned to node' log/$f.log) lần bind bị từ chối"; done
grep -h 'already assigned to node' log/sched.log log/sched2.log | head -n 1 | cut -c1-420
kill $P2 2>/dev/null
