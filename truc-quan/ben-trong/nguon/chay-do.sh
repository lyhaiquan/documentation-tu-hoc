# bash nguon/chay-do.sh <bài> "phép1 phép2 …": chạy node do.mjs, ba phép một lúc, rồi ghi ket-qua-do.txt theo thứ tự. SONG=1 để chạy lần lượt khi đo thời gian
cd "$(dirname "$0")/$1" && T=$(mktemp -d) && echo "$2" | tr ' ' '\n' | xargs -P ${SONG:-3} -I{} sh -c "timeout 100 node --expose-gc do.mjs {} > $T/{} 2>&1 || echo 'LỖI {}' >> $T/{}"
{ echo "Đo ngày $(date +%-d/%-m/%Y) trên một máy ảo Linux 4 nhân, Node $(node -v | tr -d v). Dữ liệu là giả."; for v in $2; do echo; echo "== node do.mjs $v"; cat $T/$v; done; } > ket-qua-do.txt; cat ket-qua-do.txt
