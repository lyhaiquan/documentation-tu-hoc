for i in $(seq 40); do kubectl get sa default >/dev/null 2>&1 && break; sleep .5; done
M=/mnt/d/Temp/claude/s/808512082245/scratchpad/thu-ct-4-6
# nguyên khối "Làm lại trên máy thật" lấy từ bản nháp
python3 -c 'import re,sys;t=open(sys.argv[1],encoding="utf-8").read();s=t.split("@@ Làm lại trên máy thật")[1];print(re.search(r"```sh\n(.*?)```",s,re.S)[1])' $M/html.part > /tmp/lai.sh
bash -x /tmp/lai.sh 2>&1
