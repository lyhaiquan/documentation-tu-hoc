# kb4: chạy nguyên khối kiem-node.sh in trong bài
printf 'apiVersion: v1\nkind: Node\nmetadata: {name: node-0}\n' | kubectl apply -f - >/dev/null
bash /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-3/kiem-node.sh 2>&1
