. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); python3 $D/reg.py > reg.log 2>&1 &
n0 'mkdir -p "/etc/containerd/certs.d/192.168.50.1:5000"; printf "server = \"http://192.168.50.1:5000\"\n[host.\"http://192.168.50.1:5000\"]\n  capabilities = [\"pull\",\"resolve\"]\n" > "/etc/containerd/certs.d/192.168.50.1:5000/hosts.toml"; printf "\n[plugins.\"io.containerd.cri.v1.images\".registry]\n  config_path = \"/etc/containerd/certs.d\"\n" >> /etc/containerd/config.toml; /lab/bat.sh tat containerd; sleep 1; /lab/bat.sh containerd; sleep 2; containerd config dump 2>/dev/null | grep "  config_path" | head -2'
R=192.168.50.1:5000
pod(){ cat <<Y | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { terminationGracePeriodSeconds: 1, restartPolicy: ${RP:-Always}, containers: [ { name: c, image: "$2", $3 } ] } }
Y
}
B=busybox:1.37

echo "== cấu hình"; kubectl get --raw /api/v1/nodes/node-0/proxy/configz | grep -oE '"(serializeImagePulls|maxParallelImagePulls)":[a-z0-9]*'
echo "== 403 một mình"; pod k-403 $R/cam/web:1; sleep 6; kubectl get pod k-403 -o jsonpath='{.status.containerStatuses[0].state.waiting.reason} {.status.containerStatuses[0].state.waiting.message}{"\n"}'; kubectl delete pod k-403 --wait=false >/dev/null
echo "== registry treo, rồi một image khác"; pod k-treo $R/cham/web:1; sleep 3; pod k-404 $R/khong/web:1; for i in 1 2 3 4; do sleep 10; kubectl get pods k-treo k-404 --no-headers | awk '{printf "%s=%s  ",$1,$3}'; echo; done
kubectl get events --field-selector involvedObject.name=k-404 -o custom-columns=R:.reason,M:.message --no-headers | grep -v DNS | cut -c1-200
