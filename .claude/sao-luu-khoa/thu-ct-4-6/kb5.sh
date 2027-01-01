for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-6
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
# lấy đúng hai khối YAML trong bài
python3 - $M/html.part <<'P'
import re,sys
t=open(sys.argv[1],encoding="utf-8").read()
def lay(n): return re.search(r"```yaml "+n+r"\n(.*?)```",t,re.S)[1]
open("/tmp/uu-tien.yaml","w").write(lay("uu-tien.yaml"))
sp=lay("rai-deu.yaml")
d='apiVersion: apps/v1\nkind: Deployment\nmetadata: {name: api}\nspec:\n  replicas: 5\n  selector: {matchLabels: {app: api}}\n  template:\n    metadata: {labels: {app: api}}\n    spec:\n      priorityClassName: phuc-vu-khach\n      containers: [{name: c, image: "nginx:1.29", resources: {requests: {cpu: 100m}}}]\n'
open("/tmp/api.yaml","w").write(d+"".join("      "+l+"\n" for l in sp.splitlines()))
P
echo '$ kubectl apply -f uu-tien.yaml'; kubectl apply -f /tmp/uu-tien.yaml
echo '$ kubectl apply -f api.yaml'; kubectl apply -f /tmp/api.yaml
kubectl rollout status deploy/api --timeout=40s
kubectl get po -o custom-columns=PRIO:.spec.priority,NODE:.spec.nodeName --no-headers | sort | uniq -c
