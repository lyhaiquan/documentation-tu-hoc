. $(dirname $0)/lib6.sh
mkdir -p goc that; cat > goc/kustomization.yaml <<'Y'
resources: [ deploy.yaml ]
configMapGenerator:
- name: cau-hinh
  literals: [ LOG=info ]
Y
cat > goc/deploy.yaml <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: kho.cty/web:1.4
        args: [ --a, --b ]
        env: [ { name: LOG, value: info }, { name: MUI, value: "7" } ]
        envFrom: [ { configMapRef: { name: cau-hinh } } ]
      - name: phu
        image: kho.cty/phu:1
Y
cat > that/kustomization.yaml <<'Y'
resources: [ ../goc ]
namePrefix: that-
images: [ { name: kho.cty/web, newTag: "1.5" } ]
replicas: [ { name: web, count: 5 } ]
patches: [ { path: va.yaml } ]
Y
cat > that/va.yaml <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  template:
    spec:
      containers:
      - name: web
        args: [ --c ]
        env: [ { name: LOG, value: warn }, { name: MOI, value: "1" } ]
      - name: phu
        $patch: delete
Y
echo "== 1 bản that"; kubectl kustomize that; echo "== 2 đổi một giá trị"; a=$(kubectl kustomize that | grep -m1 "name: that-cau"); sed -i 's/LOG=info/LOG=debug/' goc/kustomization.yaml; b=$(kubectl kustomize that | grep -m1 "name: that-cau"); echo "$a -> $b"
echo "== 3 vá trượt"; sed -i 's/metadata: { name: web }/metadata: { name: wep }/' that/va.yaml; kubectl kustomize that 2>&1 | tail -2; sed -i 's/name: wep/name: web/; s/- name: web$/- name: wed/' that/va.yaml; kubectl kustomize that 2>&1 | grep -A3 "name: wed\|image:"
echo "== 4 dọn cấu hình cũ"; git -C . --version >/dev/null; sed -i 's/- name: wed$/- name: web/' that/va.yaml; kubectl create ns s >/dev/null; kubectl -n s apply -k that | head -4; sed -i 's/LOG=debug/LOG=error/' goc/kustomization.yaml; kubectl -n s apply -k that; p kubectl -n s get cm
