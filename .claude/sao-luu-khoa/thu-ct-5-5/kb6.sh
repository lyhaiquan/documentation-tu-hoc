# chạy đúng khối kiem-node.sh trên worker đã lắp đủ
gui node-0 $(dirname $(readlink -f $0))/kiem-node.sh /root/kiem-node.sh
echo 'node-0# sh kiem-node.sh'; nut node-0 'sh /root/kiem-node.sh' 2>&1
