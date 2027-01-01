E="etcdctl --endpoints=127.0.0.1:2379"
eq(){ $E "$@" 2>&1 | grep -v '"level"'; }
hep(){ $E endpoint status -w json | python3 -c 'import json,sys;s=json.load(sys.stdin)[0]["Status"];print("dbSize=%d dbSizeInUse=%d quota=%d revision=%d errors=%s"%(s["dbSize"],s["dbSizeInUse"],s.get("dbSizeQuota",0),s["header"]["revision"],s.get("errors","-")))'; }
mr(){ $E get "$1" -w json | python3 -c 'import json,sys;k=json.load(sys.stdin)["kvs"][0];print("create_revision=%d mod_revision=%d version=%d lease=%s"%(k["create_revision"],k["mod_revision"],k["version"],format(k.get("lease",0),"x")))'; }
kubectl create ns shop >/dev/null
kubectl -n shop create deployment web --image=nginx:1.27 --replicas=3 >/dev/null
kubectl -n shop expose deployment web --port=80 >/dev/null
kubectl -n shop create configmap cau-hinh --from-literal=mau=xanh >/dev/null
kubectl -n shop create secret generic thu-bi-mat --from-literal=mat-khau=GIA-TRI-GIA-123 >/dev/null
sleep 3
echo "== hep-dau"; hep
echo "== keys-head"; eq get /registry --prefix --keys-only | grep . | head -8
echo "== dem-khoa"; eq get /registry --prefix --keys-only | grep . | wc -l
echo "== dem-loai"; eq get /registry --prefix --keys-only | grep . | awk -F/ '{print $3}' | sort | uniq -c | sort -rn | head -8
echo "== keys-shop"; eq get /registry --prefix --keys-only | grep . | grep -E '/shop(/|$)' | grep -v events
echo "== keys-nhom"; eq get /registry --prefix --keys-only | grep . | grep -E 'apiextensions|apiregistration|rbac|clusterroles|/minions/|/services/' | awk -F/ '{k="/"$2"/"$3"/"$4; if(!seen[$3]++) print $0}'
echo "== gia-tri"; $E get /registry/configmaps/shop/cau-hinh --print-value-only | head -c 4 | od -An -c
$E get /registry/configmaps/shop/cau-hinh --print-value-only | strings | head -8
echo "== kich-thuoc"; for k in configmaps/shop/cau-hinh deployments/shop/web; do echo "$k $($E get /registry/$k --print-value-only | wc -c) byte, json $(kubectl get --raw $( [ ${k%%/*} = configmaps ] && echo /api/v1/namespaces/shop/configmaps/cau-hinh || echo /apis/apps/v1/namespaces/shop/deployments/web ) | wc -c) byte"; done
echo "== secret"; $E get /registry/secrets/shop/thu-bi-mat --print-value-only | strings | grep -B1 -A0 'GIA-TRI' 
echo "== rv"; echo "resourceVersion=$(kubectl -n shop get cm cau-hinh -o jsonpath='{.metadata.resourceVersion}')"; mr /registry/configmaps/shop/cau-hinh
kubectl -n shop get cm cau-hinh -o yaml > cu.yaml
kubectl -n shop patch cm cau-hinh -p '{"data":{"mau":"do"}}' >/dev/null
echo "resourceVersion=$(kubectl -n shop get cm cau-hinh -o jsonpath='{.metadata.resourceVersion}')"; mr /registry/configmaps/shop/cau-hinh
echo "== 409"; sed 's/mau: xanh/mau: vang/' cu.yaml | kubectl replace -f -
echo "== get-rev"; OLD=$(grep resourceVersion cu.yaml | grep -o '[0-9]*'); echo rev=$OLD; $E get /registry/configmaps/shop/cau-hinh --rev=$OLD --print-value-only | strings | grep -A1 '^mau'
echo "== events"; eq get /registry/events/shop --prefix --keys-only | grep . | head -2
K=$(eq get /registry/events/shop --prefix --keys-only | grep . | head -1); mr "$K"; L=$($E get "$K" -w json | python3 -c 'import json,sys;print(format(json.load(sys.stdin)["kvs"][0]["lease"],"x"))'); eq lease timetolive $L
echo "== lon-configmap"; python3 -c 'print("a"*2000000,end="")' > to.txt
kubectl -n shop create configmap to --from-file=to.txt 2>&1 | cut -c1-300
cat > crd.yaml <<'Y'
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata: {name: kienhangs.thu.local}
spec:
  group: thu.local
  scope: Namespaced
  names: {plural: kienhangs, singular: kienhang, kind: KienHang}
  versions:
  - name: v1
    served: true
    storage: true
    schema: {openAPIV3Schema: {type: object, x-kubernetes-preserve-unknown-fields: true}}
Y
kubectl apply -f crd.yaml >/dev/null; kubectl wait --for=condition=Established crd/kienhangs.thu.local --timeout=20s >/dev/null
for n in 1400000 2000000; do python3 -c "import json;print(json.dumps({'apiVersion':'thu.local/v1','kind':'KienHang','metadata':{'name':'k$n','namespace':'shop'},'spec':{'du':'a'*$n}}))" > kh.json; echo "-- custom resource $n byte"; kubectl create -f kh.json 2>&1 | cut -c1-300; done
echo "== khoa-cr"; eq get /registry/thu.local --prefix --keys-only | grep .
echo "== cr-json"; $E get /registry/thu.local/kienhangs/shop/k1400000 --print-value-only | head -c 60; echo
kubectl -n shop delete kienhang --all >/dev/null
echo "== day"; hep
python3 -c 'print("a"*1000000,end="")' > mb.bin
for i in $(seq 30); do if ! $E put /rac/x < mb.bin >o.txt 2>&1; then echo "lan ghi $i: $(tail -1 o.txt)"; break; fi; done
hep
echo "== apply"; printf 'apiVersion: v1\nkind: ConfigMap\nmetadata: {name: moi, namespace: shop}\ndata: {a: "1"}\n' > moi.yaml; kubectl apply -f moi.yaml
echo "== get"; kubectl -n shop get deploy web; kubectl -n shop get pods
echo "== scale"; kubectl -n shop scale deploy web --replicas=5
echo "== delete-pod"; P=$(kubectl -n shop get pod -o name | head -1); timeout 20 kubectl -n shop delete $P --wait=false
echo "== delete-cm"; kubectl -n shop delete cm cau-hinh
echo "== node-sau-60s"; sleep 60; kubectl get nodes; eq alarm list
echo "== api-log"; grep -c 'database space exceeded' api.log kcm.log sched.log 2>/dev/null
echo "== cuu"
REV=$($E endpoint status -w json | grep -o '"revision":[0-9]*' | head -1 | grep -o '[0-9]*'); echo rev=$REV
eq compact $REV --physical; hep
eq del /rac/x
eq defrag; hep
kubectl apply -f moi.yaml
eq alarm disarm
kubectl apply -f moi.yaml; hep
