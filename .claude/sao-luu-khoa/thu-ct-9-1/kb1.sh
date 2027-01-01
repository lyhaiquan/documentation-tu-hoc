. $(dirname $0)/lib6.sh
mkdir -p web/templates; cat > web/Chart.yaml <<'Y'
apiVersion: v2
name: web
version: 0.1.0
appVersion: "1.4"
Y
cat > web/values.yaml <<'Y'
replicas: 1
image: { repo: kho.cty/web, tag: "1.4" }
matKhau: mat-khau-that
env: { LOG: info }
Y
cat > web/templates/deploy.yaml <<'Y'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
  labels: { app: {{ .Release.Name }} }
spec:
  replicas: {{ .Values.replicas }}
  selector: { matchLabels: { app: {{ .Release.Name }} } }
  template:
    metadata: { labels: { app: {{ .Release.Name }} } }
    spec:
      containers:
      - name: web
        image: {{ .Values.image.repo }}:{{ .Values.image.tag }}
        env:
          {{- range $k, $v := .Values.env }}
          - name: {{ $k }}
            value: {{ $v | quote }}
          {{- end }}
Y
cat > web/templates/cm.yaml <<'Y'
apiVersion: v1
kind: ConfigMap
metadata: { name: {{ .Release.Name }}-cau-hinh }
data:
  mkMau: {{ .Values.matKhau | quote }}
Y
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
echo "== 1 dựng YAML, không đụng cụm"; helm template web ./web --set replicas=3,image.tag=1.5 -s templates/deploy.yaml
echo "== 2 cài, nâng cấp, quay lui"; p helm install web ./web | grep -v "^LAST\|^NOTES\|^TEST"; p helm upgrade web ./web --set replicas=3 | grep REV; p helm upgrade web ./web --set image.tag=1.5 | grep REV; kubectl get deploy web -o jsonpath='replicas={.spec.replicas} image={.spec.template.spec.containers[0].image}{"\n"}'
p helm rollback web 2; p helm history web; kubectl get deploy web -o jsonpath='replicas={.spec.replicas} image={.spec.template.spec.containers[0].image}{"\n"}'
echo "== 3 bản phát hành nằm ở đâu"; p kubectl get secret -l owner=helm; kubectl get secret sh.helm.release.v1.web.v1 -o jsonpath='{.data.release}' | base64 -d | base64 -d | gunzip > r1.json; ls -l r1.json | awk '{print $5}'; python3 -c "import json;d=json.load(open('r1.json'));print(sorted(d));print(d['info']['status'],d['version']);print([l for l in d['manifest'].splitlines() if 'mkMau' in l])"; kubectl get secret sh.helm.release.v1.web.v1 -o jsonpath='{.metadata.labels}'; echo
echo "== 4 sửa tay rồi nâng cấp"; kubectl scale deploy web --replicas=7 >/dev/null; kubectl set image deploy/web web=kho.cty/web:va-gap >/dev/null; kubectl set env deploy/web TAY=1 >/dev/null; p helm upgrade web ./web --set replicas=3; kubectl get deploy web -o jsonpath='replicas={.spec.replicas} image={.spec.template.spec.containers[0].image} env={.spec.template.spec.containers[0].env}{"\n"}'; kubectl get deploy web -o jsonpath='{range .metadata.managedFields[*]}{.manager}{" "}{.operation}{"\n"}{end}'
helm upgrade web ./web --set replicas=3 --force-conflicts 2>&1 | grep "REV\|STAT\|rror"; kubectl get deploy web -o jsonpath='replicas={.spec.replicas} image={.spec.template.spec.containers[0].image} env={.spec.template.spec.containers[0].env}{"\n"}'
echo "== 5 lỗi mẫu"; cp -r web hong; sed -i 's/{{- range \$k, \$v := .Values.env }}/{{ range $k, $v := .Values.env }}/; s/            value: {{ \$v | quote }}/            value: {{ $v }}/' hong/templates/deploy.yaml; echo "-- số thành true"; helm template x ./hong --set env.BAT=true -s templates/deploy.yaml | tail -9; helm install x ./hong --set-string env.BAT=true 2>&1 | tail -3
cat > hong/templates/deploy.yaml <<'Y'
apiVersion: v1
kind: ConfigMap
metadata: { name: thut }
data:
  a: "1"
{{ toYaml .Values.env | indent 1 }}
Y
helm template x ./hong -s templates/deploy.yaml 2>&1 | tail -8; sed -i 's/indent 1/indent 2/' hong/templates/deploy.yaml; helm template x ./hong -s templates/deploy.yaml 2>&1 | tail -7
echo "-- thiếu biến"; helm template x ./web --set image=null 2>&1 | tail -2; helm template x ./web --set image.tga=9 -s templates/deploy.yaml | grep image:
echo "== 6 nâng cấp hỏng"; helm upgrade web ./web --set replicas=-1 2>&1 | tail -2; helm history web | tail -2; p helm uninstall web; kubectl get secret -l owner=helm 2>&1
echo "== 7 hook"; cat > web/templates/hook.yaml <<'Y'
apiVersion: v1
kind: ConfigMap
metadata: { name: truoc, annotations: { "helm.sh/hook": pre-install, "helm.sh/hook-weight": "1" } }
data: { a: "1" }
Y
helm install web ./web >/dev/null 2>&1; helm get manifest web | grep -c truoc; helm uninstall web >/dev/null; kubectl get cm truoc 2>&1
