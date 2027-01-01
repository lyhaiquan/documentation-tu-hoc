source /mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-5-4/lib.sh
K=$HOME/encryption-config.yaml; cp $K khoa-goc.yaml
nen
enc(){ etcdctl get /registry/secrets/default/cu --print-value-only | head -c 24; echo; }
chay "etcdctl get /registry/secrets/default/cu --print-value-only | head -c 24"; echo
moi(){ head -c 32 /dev/urandom | base64; }
thu(){ # khởi động lại API với file khóa hiện tại
  lai; do_api 100; [ "$(song api)" = sống ] || { tail -n 1 log/api.log | cut -c1-300; return; }
  chay "kubectl get secret cu -o name --request-timeout=15s 2>&1 | tail -n 2 | cut -c1-330"
  chay "kubectl get secrets -A -o name --request-timeout=15s 2>&1 | tail -n 2 | cut -c1-330"
  chay "kubectl get ns default -o name --request-timeout=8s"
  echo "log API, dòng nói về khóa:"; grep -E '^E' log/api.log | grep -iE 'decrypt|transform|key|identity' | head -n 2 | cut -c1-330; }
ghi(){ printf 'kind: EncryptionConfiguration\napiVersion: apiserver.config.k8s.io/v1\nresources:\n  - resources: [secrets]\n    providers:\n      - aescbc: { keys: [{ name: %s, secret: %s }] }\n      - identity: {}\n' $1 $(moi) > $K; }
echo "== 1. cùng tên key1, giá trị khóa khác"
ghi key1; thu
echo "== 2. khóa mới tên key2, bỏ key1"
ghi key2; thu
echo "== 3. bỏ cờ --encryption-provider-config"
cp khoa-goc.yaml $K; sed -i '/encryption-provider-config/d' co/api; thu
echo "== 4. trả lại đúng khóa"
cp khoa-goc.yaml $K; cp $B/api co/api; thu
