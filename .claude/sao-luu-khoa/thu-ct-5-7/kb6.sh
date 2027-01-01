. /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-7/chung.sh
T=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-7
cp $T/dong-bo-route.sh $T/dong-bo-route-cu.sh $T/tren-node.sh /tmp/hw/; sed -i 's/\r$//' /tmp/hw/*.sh
printf 'apiVersion: v1\nkind: Node\nmetadata: { name: node-1 }\n' | kubectl apply -f - >/dev/null
kubectl patch node node-1 --subresource=status -p '{"status":{"addresses":[{"type":"InternalIP","address":"192.168.50.21"}]}}' >/dev/null
for i in $(seq 60); do x=$(kubectl get node node-1 -o jsonpath='{.spec.podCIDR}'); [ -n "$x" ] && break; sleep 1; done
for i in $(seq 60); do kubectl get node node-0 -o jsonpath='{.spec.podCIDR}' | grep -q . && break; sleep 1; done
p kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR
echo "== bản chưa kiểm lỗi, API chết"
p bash /tmp/hw/dong-bo-route-cu.sh node-0
np node-0 'ip route show proto 200'
p tat api
p bash /tmp/hw/dong-bo-route-cu.sh node-0
np node-0 'ip route show proto 200; echo "số route proto 200: $(ip route show proto 200 | wc -l)"'
bat api
echo "== bản có kiểm lỗi, API chết"
p bash /tmp/hw/dong-bo-route.sh node-0
np node-0 'ip route show proto 200'
p tat api
p bash /tmp/hw/dong-bo-route.sh node-0
echo "mã thoát $?"
np node-0 'echo "số route proto 200: $(ip route show proto 200 | wc -l)"'
bat api
p kubectl delete node node-1
p bash /tmp/hw/dong-bo-route.sh node-0
np node-0 'echo "số route proto 200: $(ip route show proto 200 | wc -l)"'
