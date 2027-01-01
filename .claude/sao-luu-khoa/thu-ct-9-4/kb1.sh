. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); export GIT_AUTHOR_NAME=thu GIT_AUTHOR_EMAIL=thu@vi.du GIT_COMMITTER_NAME=thu GIT_COMMITTER_EMAIL=thu@vi.du
git init -q --bare -b main kho.git; git clone -q kho.git lam 2>/dev/null; cd lam; git checkout -q -b main 2>/dev/null; mkdir shop
cat > shop/kustomization.yaml <<'Y'
namespace: shop
labels: [ { pairs: { quan-ly: git } } ]
resources: [ web.yaml, phu.yaml ]
Y
cat > shop/web.yaml <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec: { replicas: 2, selector: { matchLabels: { app: web } }, template: { metadata: { labels: { app: web } }, spec: { containers: [ { name: web, image: "kho.cty/web:1.4" } ] } } }
Y
sed 's/web/phu/g; s/replicas: 2/replicas: 1/' shop/web.yaml > shop/phu.yaml; day(){ git add -A; git commit -qm "$1"; git push -q origin main 2>/dev/null; git rev-parse --short HEAD; }; echo "commit $(day dau)"; cd ..; git clone -q kho.git ban; kubectl create ns shop >/dev/null
xem(){ kubectl -n shop get deploy web -o jsonpath='replicas={.spec.replicas} image={.spec.template.spec.containers[0].image}' 2>/dev/null; }
cho(){ a=$(date +%s%N); for i in $(seq 150); do [ "$(xem)" = "$1" ] && { echo "sau $(giay $a) giây: $(xem)"; return; }; sleep .1; done; echo "không về: $(xem)"; }
bash $D/dong-bo.sh > db.log 2>&1 & DB=$!
echo "== 1 lần đầu"; cho "replicas=2 image=kho.cty/web:1.4"; echo "== 2 đổi trong Git"; cd lam; sed -i 's/web:1.4/web:1.5/' shop/web.yaml; echo "commit $(day 'len 1.5')"; cd ..; cho "replicas=2 image=kho.cty/web:1.5"
echo "== 3 sửa tay"; kubectl -n shop set image deploy/web web=kho.cty/web:va-gap; kubectl -n shop scale deploy web --replicas=9; cho "replicas=2 image=kho.cty/web:1.5"; echo "-- trường Git không nhắc tới"; kubectl -n shop annotate deploy web ghi-chu=tay >/dev/null; kubectl -n shop patch deploy web -p '{"spec":{"template":{"spec":{"terminationGracePeriodSeconds":5}}}}' >/dev/null; sleep 7; kubectl -n shop get deploy web -o jsonpath='ghi-chu={.metadata.annotations.ghi-chu} grace={.spec.template.spec.terminationGracePeriodSeconds}{"\n"}'
echo "== 4 xóa khỏi Git"; cd lam; git rm -q shop/phu.yaml; sed -i 's/, phu.yaml//' shop/kustomization.yaml; echo "commit $(day 'bo phu')"; cd ..; a=$(date +%s%N); while kubectl -n shop get deploy phu >/dev/null 2>&1; do sleep .1; done; echo "phu mất sau $(giay $a) giây"
echo "== 5 commit hỏng"; cd lam; echo "  sai: [" >> shop/web.yaml; echo "commit $(day hong)"; cd ..; sleep 5; xem; echo; echo "== 6 git revert"; cd lam; git revert --no-edit HEAD >/dev/null; git push -q origin main 2>/dev/null; git revert --no-edit HEAD~2 >/dev/null 2>&1; git log --oneline | head -6; cd ..
sleep 5; echo "== nhật ký của bộ đồng bộ"; cat db.log | cut -c1-260; kill $DB
echo "== 7 chỉ xem, không sửa"; kubectl -n shop scale deploy web --replicas=4 >/dev/null; CHI_XEM=1 timeout 6 bash $D/dong-bo.sh; xem; echo
echo "== 8 quyền"; kubectl -n shop create sa dong-bo >/dev/null; kubectl create clusterrolebinding x --clusterrole=cluster-admin --serviceaccount=shop:dong-bo >/dev/null; kubectl auth can-i '*' '*' --as=system:serviceaccount:shop:dong-bo
