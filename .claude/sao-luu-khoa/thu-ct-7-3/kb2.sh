. $(dirname $0)/lib6.sh
sed -n '/^app()/,/^}/p' $(dirname $0)/kb1.sh > a.sh; . ./a.sh
echo "== 1 iptables"; q='/lab/bat.sh tat kube-proxy; nft delete table ip kube-proxy; nft delete table ip6 kube-proxy; sed -i "s/mode: \"nftables\"/mode: \"iptables\"/" /var/lib/kube-proxy/kube-proxy-config.yaml; : >/var/log/kube-proxy.log; /lab/bat.sh kube-proxy'
nut node-0 "$q" >/dev/null 2>&1; app 3 | kubectl apply -f - >/dev/null; kubectl expose deploy kho --port=80 --target-port=8080 >/dev/null; kubectl rollout status deploy/kho --timeout=90s >/dev/null; sleep 4
IP=$(kubectl get svc kho -o jsonpath='{.spec.clusterIP}'); n0 'iptables-save -t nat | grep -E "default/kho" | cut -c1-210'; n0 "curl -s http://$IP/"
n0 'iptables-save -t nat | grep -E "^-A (PREROUTING|OUTPUT|POSTROUTING)"'
echo "== 2 IPVS"; nut node-0 '/lab/bat.sh tat kube-proxy; sed -i "s/mode: \"iptables\"/mode: \"ipvs\"/" /var/lib/kube-proxy/kube-proxy-config.yaml; : >/var/log/kube-proxy.log; /lab/bat.sh kube-proxy; sleep 6; grep -iE "ipvs|deprecat" /var/log/kube-proxy.log | cut -c1-260 | head -6'
echo "== 3 mode trống"; nut node-0 '/lab/bat.sh tat kube-proxy; sed -i "s/mode: \"ipvs\"/mode: \"\"/" /var/lib/kube-proxy/kube-proxy-config.yaml; : >/var/log/kube-proxy.log; /lab/bat.sh kube-proxy; sleep 6; grep -iE "Using|mode|nftables|deprecat" /var/log/kube-proxy.log | cut -c1-260 | head -6'
