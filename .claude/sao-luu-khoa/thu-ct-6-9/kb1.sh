p(){ echo "\$ $*"; "$@" 2>&1; }
dep(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: $2
  selector: { matchLabels: { app: $1 } }
  template:
    metadata: { labels: { app: $1 }, annotations: { gia/ready: "${4:-true}" } }
    spec:
      topologySpreadConstraints: [ { maxSkew: 1, topologyKey: kubernetes.io/hostname, whenUnsatisfiable: $3, labelSelector: { matchLabels: { app: $1 } } } ]
      containers: [ { name: c, image: x } ]
Y
}
pdb(){ printf 'apiVersion: policy/v1\nkind: PodDisruptionBudget\nmetadata: { name: %s }\nspec: { %s, selector: { matchLabels: { app: %s } } }\n' "$1" "$2" "$1"; }
cho(){ p kubectl get pods -l app=$1 -o custom-columns=POD:.metadata.name,NODE:.spec.nodeName,PHASE:.status.phase; }
echo "== 1 nền"; dep web 3 DoNotSchedule | kubectl apply -f -; pdb web 'minAvailable: 2' | kubectl apply -f -; kubectl rollout status deploy/web --timeout=30s | tail -1; sleep 1; cho web; p kubectl get pdb
echo "== 2 drain node-1"; p kubectl drain node-1 --timeout=15s; sleep 2; cho web; p kubectl get pdb web; kubectl get events --field-selector reason=FailedScheduling -o custom-columns=M:.message --no-headers | tail -1
echo "== 3 drain node-2: chưa có pod thay"; p kubectl drain node-2 --timeout=12s; echo "mã $?"
P=$(kubectl get pods -l app=web --field-selector spec.nodeName=node-2 -o jsonpath='{.items[0].metadata.name}')
echo "== 4 gọi thẳng Eviction API"; echo "{\"apiVersion\":\"policy/v1\",\"kind\":\"Eviction\",\"metadata\":{\"name\":\"$P\",\"namespace\":\"default\"}}" > ev.json; p kubectl create --raw /api/v1/namespaces/default/pods/$P/eviction -f ev.json -v=6 2>&1 | grep -vE "Config loaded|cert_rot|envvar|warning" | cut -c1-300
T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}'); curl -sk -X POST -H "Authorization: Bearer $T" -H 'Content-Type: application/json' -w '\nHTTP %{http_code}\n' https://127.0.0.1:6443/api/v1/namespaces/default/pods/$P/eviction -d @ev.json
echo "== 5 mở lại node-1, có pod thay thì đi tiếp"; p kubectl uncordon node-1; sleep 4; p kubectl get pdb web; p kubectl drain node-2 --timeout=15s; p kubectl uncordon node-2; sleep 4; cho web; p kubectl drain node-3 --timeout=15s; p kubectl uncordon node-3; sleep 4; cho web
echo "== 6 PDB kẹt mãi"; dep don 1 ScheduleAnyway | kubectl apply -f -; pdb don 'minAvailable: 1' | kubectl apply -f -; kubectl rollout status deploy/don --timeout=20s | tail -1; sleep 1; p kubectl get pdb; N=$(kubectl get pod -l app=don -o jsonpath='{.items[0].spec.nodeName}'); p kubectl drain $N --pod-selector=app=don --timeout=8s; echo "mã $?"; kubectl uncordon $N
echo "== 7 rollout và delete không hỏi PDB"; p kubectl delete pod -l app=don; p kubectl rollout restart deploy/don
echo "== 8 pod hỏng sẵn"; dep benh 2 ScheduleAnyway false | kubectl apply -f -; pdb benh 'minAvailable: 1' | kubectl apply -f -; sleep 4; p kubectl get pdb benh; p kubectl get pods -l app=benh; N=$(kubectl get pod -l app=benh -o jsonpath='{.items[0].spec.nodeName}'); p kubectl drain $N --pod-selector=app=benh --timeout=8s; pdb benh 'minAvailable: 1, unhealthyPodEvictionPolicy: AlwaysAllow' | kubectl apply -f -; sleep 1; p kubectl drain $N --pod-selector=app=benh --timeout=12s; kubectl uncordon $N
echo "== 9 lệch sau bảo trì"; dep lech 6 ScheduleAnyway | kubectl apply -f -; kubectl rollout status deploy/lech --timeout=20s | tail -1; d(){ kubectl get pods -l app=lech --no-headers -o custom-columns=N:.spec.nodeName | sort | uniq -c | awk '{printf "%s=%s ",$2,$1}'; echo; }; d; p kubectl drain node-1 --pod-selector=app=lech --timeout=20s; sleep 3; d; kubectl uncordon node-1; sleep 5; d; kubectl rollout restart deploy/lech; kubectl rollout status deploy/lech --timeout=30s | tail -1; sleep 3; d
echo "== 10 pod trần, DaemonSet"; kubectl run tran --image=x --overrides='{"spec":{"nodeName":"node-2"}}'; printf 'apiVersion: apps/v1\nkind: DaemonSet\nmetadata: { name: ds }\nspec: { selector: { matchLabels: { app: ds } }, template: { metadata: { labels: { app: ds } }, spec: { containers: [ { name: c, image: x } ] } } }\n' | kubectl apply -f -; sleep 3; p kubectl drain node-2 --timeout=8s
