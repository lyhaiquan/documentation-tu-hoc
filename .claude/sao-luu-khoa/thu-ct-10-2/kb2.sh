. $(dirname $0)/lib6.sh; D=$(cd $(dirname $0); pwd); python3 $D/reg.py > reg.log 2>&1 &
n0 'mkdir -p "/etc/containerd/certs.d/192.168.50.1:5000"; printf "server = \"http://192.168.50.1:5000\"\n[host.\"http://192.168.50.1:5000\"]\n  capabilities = [\"pull\",\"resolve\"]\n" > "/etc/containerd/certs.d/192.168.50.1:5000/hosts.toml"; printf "\n[plugins.\"io.containerd.cri.v1.images\".registry]\n  config_path = \"/etc/containerd/certs.d\"\n" >> /etc/containerd/config.toml; /lab/bat.sh tat containerd; sleep 1; /lab/bat.sh containerd; sleep 2; containerd config dump 2>/dev/null | grep "  config_path" | head -2'
R=192.168.50.1:5000
pod(){ cat <<Y | kubectl apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: $1 }, spec: { terminationGracePeriodSeconds: 1, restartPolicy: ${RP:-Always}, containers: [ { name: c, image: "$2", $3 } ] } }
Y
}
B=busybox:1.37
pod k-404 $R/khong/web:1; pod k-401 $R/mat/web:1; pod k-403 $R/cam/web:1; pod k-tat 192.168.50.1:5999/a:1; pod k-ten kho-khong-co.vi.du/web:1; pod k-sai 'web:1:2'; pod k-cam khong-co-san:1 'imagePullPolicy: Never'; pod k-treo $R/cham/web:1
sleep 50; p kubectl get pods
echo "== lý do chờ"; kubectl get pods -o json | python3 -c '
import json,sys
for p in json.load(sys.stdin)["items"]:
    for c in p["status"].get("containerStatuses",[]):
        s=c["state"]; l=c.get("lastState",{}).get("terminated",{}) ; k=list(s)[0] if s else "-"; v=s.get(k,{})
        print("%-9s %s %s | lần trước: %s %s sig=%s | %s"%(p["metadata"]["name"],k,v.get("reason",""),l.get("reason",""),l.get("exitCode",""),l.get("signal",""),(v.get("message") or l.get("message") or "")[:330]))'
echo "== sự kiện k-404"; kubectl get events --field-selector involvedObject.name=k-404 -o custom-columns=R:.reason,N:.count,M:.message --no-headers | cut -c1-300; echo "-- registry thấy"; grep -c . reg.log; grep khong reg.log | awk '{print $1,$2,$3,int($4-t0+.5); t0=$4}' | head -12
echo "== secret kéo image sai chỗ"; kubectl create secret docker-registry kho --docker-server=sai.vi.du --docker-username=a --docker-password=b >/dev/null; kubectl create ns khac >/dev/null; sleep 1; cat <<Y | kubectl -n khac apply -f - >/dev/null
{ apiVersion: v1, kind: Pod, metadata: { name: x }, spec: { imagePullSecrets: [ { name: kho } ], containers: [ { name: c, image: "$R/mat/web:1" } ] } }
Y
sleep 8; kubectl -n khac get events -o custom-columns=R:.reason,M:.message --no-headers | cut -c1-260
