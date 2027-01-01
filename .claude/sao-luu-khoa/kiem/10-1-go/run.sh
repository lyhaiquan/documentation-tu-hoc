RATE=${RATE:-500}
k6() {   # $1 = địa chỉ, $2 = thời gian chạy
  docker run --rm -i --network bench_default --cpuset-cpus 4-7 \
    -e URL="$1" -e RATE="$RATE" -e DUR="$2" grafana/k6 run --quiet - < load.js
}
for i in 1 2 3 4 5 6 7 8; do
  if [ $((i % 2)) = 1 ]; then order="mono micro"; else order="micro mono"; fi
  for arch in $order; do
    target=mono; [ $arch = micro ] && target=page
    docker compose --profile $arch up -d
    sleep 5                                               # chờ các dịch vụ mở cổng
    k6 http://$target:8080/page 30s > /dev/null 2>&1      # khởi động, bỏ kết quả
    k6 http://$target:8080/page 60s > out-$i-$arch.txt 2>&1
    docker compose --profile $arch down                   # dọn trước lượt sau
  done
done
