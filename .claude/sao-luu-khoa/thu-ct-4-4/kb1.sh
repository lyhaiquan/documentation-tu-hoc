T=$(kubectl config view --raw -o jsonpath='{.users[0].user.token}')
A=https://127.0.0.1:6443
c(){ curl -sk -A do-byte/1 -H "Authorization: Bearer $T" "$@"; }
kubectl create ns shop
kubectl -n shop create deployment web --image=nginx:1.29 --replicas=200
kubectl -n shop rollout status deploy/web --timeout=90s | tail -1
sleep 5
echo "== kich thuoc mot lan list 200 pod"
c -o list.json -w 'json          %{size_download} byte, HTTP %{http_code}\n' $A/api/v1/pods
c -o /dev/null -w 'json+gzip     %{size_download} byte\n' -H 'Accept-Encoding: gzip' $A/api/v1/pods
c -o /dev/null -w 'protobuf      %{size_download} byte\n' -H 'Accept: application/vnd.kubernetes.protobuf' $A/api/v1/pods
c -o /dev/null -w 'protobuf+gzip %{size_download} byte\n' -H 'Accept: application/vnd.kubernetes.protobuf' -H 'Accept-Encoding: gzip' $A/api/v1/pods
c -o /dev/null -w 'table         %{size_download} byte\n' -H 'Accept: application/json;as=Table;v=v1;g=meta.k8s.io' $A/api/v1/pods
python3 -c 'import json;l=json.load(open("list.json"));print("so pod",len(l["items"]),"rv",l["metadata"]["resourceVersion"])'
RV=$(python3 -c 'import json;print(json.load(open("list.json"))["metadata"]["resourceVersion"])')
P=($(kubectl -n shop get pod -o name | head -5))
echo "== 30 giay, 5 lan doi nhan: poll moi giay so voi list mot lan + watch"
Q="$A/api/v1/pods?watch=1&resourceVersion=$RV&timeoutSeconds=45"
c -o w.json -w '%{size_download}' "$Q" > w.sz &
c -o w.pb -w '%{size_download}' -H 'Accept: application/vnd.kubernetes.protobuf' "$Q" > wpb.sz &
: > poll.sz; : > pollpb.sz
t0=$(date +%s.%N)
for i in $(seq 0 29); do
  [ $((i%6)) = 3 ] && kubectl -n shop label ${P[$((i/6))]} dot=$i >/dev/null
  c -o /dev/null -w '%{size_download}\n' $A/api/v1/pods >> poll.sz
  c -o /dev/null -w '%{size_download}\n' -H 'Accept: application/vnd.kubernetes.protobuf' $A/api/v1/pods >> pollpb.sz
  sleep 1
done
python3 -c "import time;print('vong poll keo dai %.0f giay'%(time.time()-$t0))"
wait
L=$(stat -c %s list.json)
awk -v l=$L -v w=$(cat w.sz) '{s+=$1;n++} END{printf "JSON:     poll %d lan = %d byte; list 1 lan %d + watch %d = %d byte; gap %.1f lan\n",n,s,l,w,l+w,s/(l+w)}' poll.sz
awk -v l=$(head -1 pollpb.sz) -v w=$(cat wpb.sz) '{s+=$1;n++} END{printf "protobuf: poll %d lan = %d byte; list 1 lan %d + watch %d = %d byte; gap %.1f lan\n",n,s,l,w,l+w,s/(l+w)}' pollpb.sz
echo "su kien trong watch: $(wc -l < w.json)"
python3 -c '
import json
for x in open("w.json"):
    e=json.loads(x); o=e["object"]; print(e["type"],o["metadata"]["name"],"rv",o["metadata"]["resourceVersion"],len(x),"byte")'
echo "== kubectl get -o json xin gi"
kubectl options | grep -A1 disable-compression
echo "dong trong list.json: $(wc -l < list.json)"
kubectl get pods -A -o json -v=8 2>v.txt >k.json; stat -c 'kubectl in ra %s byte' k.json
grep -E 'GET https|"Request"|Response Headers|Content-Encoding|Accept|url=' v.txt | head -8 | cut -c1-220
echo "== theo node"
for q in '' '?fieldSelector=spec.nodeName%3Dnode-1'; do c -o n.json -w "%{size_download} byte  /api/v1/pods$q\n" "$A/api/v1/pods$q"; python3 -c 'import json;print(len(json.load(open("n.json"))["items"]),"pod")'; done
