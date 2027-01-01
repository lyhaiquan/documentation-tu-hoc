# lệnh thu hẹp phải kèm dòng "-- contract: <lý do>" trong cùng file
bad=0
for f in "$@"; do
  if grep -qiE 'drop +(table|column)|rename |set +not +null|alter +column .+ type |add +constraint|create +unique' "$f" \
     && ! grep -q -- '-- contract:' "$f"; then
    echo "$f: lệnh thu hẹp chưa ghi lý do"; bad=1
  fi
  if grep -iE 'create +(unique +)?index' "$f" | grep -qiv concurrently; then
    echo "$f: CREATE INDEX thiếu CONCURRENTLY"; bad=1
  fi
done
exit $bad
