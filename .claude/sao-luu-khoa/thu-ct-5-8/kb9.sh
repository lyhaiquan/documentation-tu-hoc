D=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-8
echo '$ bash nghiem-thu.sh'; bash $D/nghiem-thu.sh 2>&1
echo '$ etcdctl get /registry/secrets/nghiem-thu/thu | hexdump -C | head -n 5    # trên server'
etcdctl get /registry/secrets/nghiem-thu/thu | hexdump -C | head -n 5
echo '$ kubectl delete ns nghiem-thu'; kubectl delete ns nghiem-thu --wait=false 2>&1
