# chuẩn bị nâng cấp: API đã lỗi thời, phiên bản giả lập
che(){ sed -u "s/$(hostname)/server/g"; }
main(){
echo "\$ kubectl version"; kubectl version 2>&1
dem(){ kubectl get --raw /metrics | grep '^apiserver_requested_deprecated_apis' ; }
echo "== truoc khi goi"; echo "số dòng metric: $(dem | wc -l)"
echo "\$ kubectl get endpoints"; kubectl get endpoints 2>&1
echo "\$ kubectl get componentstatuses"; kubectl get componentstatuses 2>&1 | head -n 3
echo "\$ kubectl get --raw /metrics | grep ^apiserver_requested_deprecated_apis"; dem
echo "== gia lap ban cu"
echo "--emulated-version=1.36" >> co/api; tat sched; tat kcm; tat api; if bat api; then
echo "\$ kubectl get --raw /version"; kubectl get --raw /version 2>&1
echo "\$ kubectl version"; kubectl version 2>&1
else tail -n 5 log/api.log | cut -c1-250; fi
echo "== nhay coc: gia lap 1.30"
sed -i 's/--emulated-version=1.36/--emulated-version=1.30/' co/api; tat api; CHO=30 bat api; echo "bat api trả mã $?"; grep -i 'emulat' log/api.log | tail -n 2 | cut -c1-260
}
main 2>&1 | che
