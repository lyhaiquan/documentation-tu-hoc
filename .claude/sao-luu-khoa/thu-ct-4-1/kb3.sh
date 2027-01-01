kubectl create namespace thu-4-1
kubectl config set-context --current --namespace=thu-4-1

kubectl create deployment web --image=nginx:1.29 --replicas=3
kubectl rollout status deployment/web --timeout=90s; echo "exit=$?"
kubectl get events --sort-by=.metadata.creationTimestamp          # ai làm gì, theo lời kể của chính họ
kubectl get deployment web -o jsonpath='{range .metadata.managedFields[*]}{.manager}{" "}{.operation}{" "}{.subresource}{"\n"}{end}'
kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{" chủ="}{.metadata.ownerReferences[0].kind}{" node="}{.spec.nodeName}{"\n"}{end}'

# một pod không scheduler nào nhận: Pending và không có Event
kubectl run lac --image=nginx:1.29 --overrides='{"spec":{"schedulerName":"khong-co"}}'
# một pod scheduler nhận nhưng từ chối: Pending và có FailedScheduling
kubectl run to-qua --image=nginx:1.29 --overrides='{"spec":{"containers":[{"name":"to-qua","image":"nginx:1.29","resources":{"requests":{"cpu":"1000"}}}]}}'
sleep 5
kubectl get pods lac to-qua
kubectl events --for pod/lac
kubectl events --for pod/to-qua

# apply báo xong, rollout thì không
kubectl apply -f - <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata: { name: treo }
spec:
  replicas: 1
  progressDeadlineSeconds: 10
  selector: { matchLabels: { app: treo } }
  template:
    metadata: { labels: { app: treo } }
    spec:
      schedulerName: khong-co
      containers: [ { name: treo, image: nginx:1.29 } ]
Y
echo "exit=$?"
kubectl rollout status deployment/treo --timeout=60s; echo "exit=$?"

# dọn, rồi trả context về namespace bạn vẫn dùng
kubectl config set-context --current --namespace=default
kubectl delete namespace thu-4-1 --timeout=60s
