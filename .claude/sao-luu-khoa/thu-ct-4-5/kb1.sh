M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-5
cp $M/giu3.py $M/thu-loi.py .
kubectl version 2>/dev/null | grep -i server
kubectl create ns shop >/dev/null; kubectl config set-context --current --namespace=shop >/dev/null
for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
kubectl proxy >proxy.log 2>&1 &
sleep 2
dem(){ sleep 3; echo '$ kubectl get pods -l app=dem --no-headers | wc -l'; kubectl get pods -l app=dem --no-headers | wc -l; }
don(){ kubectl delete pod -l app=dem --grace-period=0 --force >/dev/null 2>&1; for i in $(seq 60); do [ -z "$(kubectl get pods -l app=dem -o name)" ] && break; sleep .5; done; }
echo "== 1. bộ đệm trễ 2 giây, không nhớ gì"
echo '$ python3 giu3.py cu'
python3 giu3.py cu; dem
echo '$ kubectl get pods -l app=dem | head -4'
kubectl get pods -l app=dem | head -4
don
echo "== 2. tên tất định"
echo '$ python3 giu3.py ten'
python3 giu3.py ten; dem
kubectl get pods -l app=dem
don
echo "== 3. nhớ việc đang chờ"
echo '$ python3 giu3.py nho'
python3 giu3.py nho; dem
don
echo "== 4. hai bản 'nho' chạy cùng lúc"
python3 giu3.py nho > a.txt & sleep .1; python3 giu3.py nho > b.txt; wait $!
echo "bản A: $(tail -1 a.txt)"; echo "bản B: $(tail -1 b.txt)"; dem
don
echo "== 5. hai bản 'ten' chạy cùng lúc"
python3 giu3.py ten > a.txt & sleep .1; python3 giu3.py ten > b.txt; wait $!
echo "bản A: $(tail -1 a.txt)"; echo "bản B: $(tail -1 b.txt)"; dem
don
echo "== 6. API từ chối (quota pods=0)"
kubectl create quota khoa --hard=pods=0 >/dev/null
for i in $(seq 20); do [ "$(kubectl get quota khoa -o jsonpath='{.status.hard.pods}')" = 0 ] && break; sleep .5; done
echo '$ python3 thu-loi.py ngay; python3 thu-loi.py gian'
python3 thu-loi.py ngay; python3 thu-loi.py gian
