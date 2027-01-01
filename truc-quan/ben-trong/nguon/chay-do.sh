# bash nguon/chay-do.sh <bài> "phép 1 phép 2 …": chạy lần lượt node do.mjs rồi ghi ket-qua-do.txt
cd "$(dirname "$0")/$1" && { echo "Đo ngày $(date +%-d/%-m/%Y) trên một máy ảo Linux 4 nhân, Node $(node -v | tr -d v). Dữ liệu là giả."; for v in $2; do echo; echo "== node do.mjs $v"; node --expose-gc do.mjs $v; done; } > ket-qua-do.txt; cat ket-qua-do.txt
