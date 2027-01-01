. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8/lib.sh
base
thu "cụm lành"
echo "== phá: tắt kubelet node-0"
n0 /lab/bat.sh tat kubelet; T0=$SECONDS
GIU=1 thu "tắt kubelet node-0 (ngay sau khi tắt)"
p kubectl get pods -o wide
p n0 'crictl ps --name web -q | wc -l'
kubectl delete deploy/d$R svc/m$R --wait=false >/dev/null 2>&1
for i in $(seq 60); do kubectl get node node-0 --no-headers | grep -q NotReady && break; sleep 2; done
echo "[$((SECONDS-T0)) s sau khi tắt kubelet]"
p kubectl get nodes
thu "tắt kubelet node-0 (sau khi node NotReady)"
n0 /lab/bat.sh kubelet; kubectl wait --for=condition=Ready node/node-0 --timeout=90s >/dev/null; kubectl rollout status deploy/web --timeout=60s >/dev/null; sleep 5
thu "bật lại kubelet"
echo "== phá: tắt containerd node-0"
n0 /lab/bat.sh tat containerd; T0=$SECONDS
GIU=1 thu "tắt containerd node-0 (ngay sau khi tắt)"
p kubectl get pods -o wide
p n0 'pgrep -c -f containerd-shim-runc; pgrep -c -x nginx'
kubectl delete deploy/d$R svc/m$R --wait=false >/dev/null 2>&1
for i in $(seq 40); do kubectl get node node-0 --no-headers | grep -q NotReady && break; sleep 2; done
echo "[$((SECONDS-T0)) s sau khi tắt containerd]"
p kubectl get nodes
p kubectl get node node-0 -o jsonpath='{range .status.conditions[?(@.type=="Ready")]}{.status} {.reason} {.message}{"\n"}{end}'
n0 /lab/bat.sh containerd; kubectl wait --for=condition=Ready node/node-0 --timeout=90s >/dev/null; kubectl rollout status deploy/web --timeout=60s >/dev/null; sleep 5
thu "bật lại containerd"
