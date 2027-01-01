p(){ echo "\$ $*"; "$@" 2>&1; }
d(){ kubectl get pods -l app=$1 --no-headers -o custom-columns=N:.spec.nodeName,P:.metadata.deletionTimestamp | grep none | sort | uniq -c | awk '{printf "%s=%s ",$2,$1}'; echo; }
dep(){ cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: 6
  selector: { matchLabels: { app: $1 } }
  template:
    metadata: { labels: { app: $1 } }
    spec:
      topologySpreadConstraints: [ { maxSkew: 1, topologyKey: kubernetes.io/hostname, whenUnsatisfiable: ScheduleAnyway, labelSelector: { matchLabels: { app: $1 } } $2 } ]
      containers: [ { name: c, image: x } ]
Y
}
dep lech | kubectl apply -f - >/dev/null; dep deu ', matchLabelKeys: [ pod-template-hash ]' | kubectl apply -f - >/dev/null
for x in lech deu; do kubectl rollout status deploy/$x --timeout=20s >/dev/null; echo "$x ban đầu:      $(d $x)"; done
kubectl drain node-1 --timeout=20s >/dev/null; sleep 4; for x in lech deu; do echo "$x rút node-1:   $(d $x)"; done
kubectl uncordon node-1 >/dev/null; sleep 5; for x in lech deu; do echo "$x mở lại node-1: $(d $x)"; done
for v in 1 2 3; do for x in lech deu; do kubectl rollout restart deploy/$x >/dev/null; kubectl rollout status deploy/$x --timeout=40s >/dev/null; sleep 3; echo "$x restart lần $v: $(d $x)"; done; done
echo "== phần trăm"; dep ba | sed 's/replicas: 6/replicas: 3/' | kubectl apply -f - >/dev/null; kubectl create pdb ba --selector=app=ba --min-available=90% ; kubectl create pdb deu --selector=app=deu --max-unavailable=25%; sleep 6; p kubectl get pdb -o custom-columns=TEN:.metadata.name,CAN:.status.desiredHealthy,KHOE:.status.currentHealthy,CHO:.status.disruptionsAllowed
echo "== hai PDB"; kubectl create pdb deu2 --selector=app=deu --min-available=1; P=$(kubectl get pods -l app=deu -o jsonpath='{.items[0].metadata.name}'); N=$(kubectl get pod $P -o jsonpath='{.spec.nodeName}'); p kubectl drain $N --pod-selector=app=deu --timeout=5s | head -4; kubectl uncordon $N
