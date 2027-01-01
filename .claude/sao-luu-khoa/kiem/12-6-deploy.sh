set -eu
IMAGE=$1                                   # ví dụ shop/api:v2
TAG=${IMAGE##*:}                           # tag phải hợp lệ làm tên Job
# Job cũ cùng tên đã hỏng thì phải kubectl delete job trước khi chạy lại
sed -e "s|TAG|$TAG|" -e "s|IMAGE|$IMAGE|" migrate-job.yaml | kubectl apply -f -

# kubectl wait chỉ đợi một điều kiện, nên tự hỏi cả hai để thấy Job hỏng ngay
while :; do
  s=$(kubectl get job "migrate-$TAG" -o jsonpath='{.status.conditions[?(@.status=="True")].type}')
  case $s in
    *Failed*)   kubectl logs "job/migrate-$TAG"; exit 1 ;;
    *Complete*) break ;;
  esac
  sleep 3
done

kubectl set image deployment/api api="$IMAGE"
kubectl rollout status deployment/api --timeout=5m
