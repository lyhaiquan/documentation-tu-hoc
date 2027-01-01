. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); python3 $D/reg.py > reg.log 2>&1 &
n0 'mkdir -p "/etc/containerd/certs.d/192.168.50.1:5000"; printf "server = \"http://192.168.50.1:5000\"\n[host.\"http://192.168.50.1:5000\"]\n  capabilities = [\"pull\",\"resolve\"]\n" > "/etc/containerd/certs.d/192.168.50.1:5000/hosts.toml"; printf "\n[plugins.\"io.containerd.cri.v1.images\".registry]\n  config_path = \"/etc/containerd/certs.d\"\n" >> /etc/containerd/config.toml; /lab/bat.sh tat containerd; sleep 1; /lab/bat.sh containerd; sleep 2; containerd config dump 2>/dev/null | grep "  config_path" | head -2'
R=192.168.50.1:5000
pod(){ cat <<Y | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { terminationGracePeriodSeconds: 1, restartPolicy: ${RP:-Always}, containers: [ { name: c, image: "$2", $3 } ] } }
Y
}
B=busybox:1.37
echo "== secret kéo image sai chỗ"; kubectl create secret docker-registry kho --docker-server=sai.vi.du --docker-username=a --docker-password=b >/dev/null; kubectl create ns khac >/dev/null; sleep 1; cat <<Y | kubectl -n khac apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: x }, spec: { imagePullSecrets: [ { name: kho } ], containers: [ { name: c, image: "$R/mat/web:1" } ] } }
Y
sleep 8; kubectl -n khac get events -o custom-columns=R:.reason,M:.message --no-headers | cut -c1-260
