. $(dirname $0)/lib6.sh
# app: loại  ngay = thoát ngay khi có TERM | dieu = bỏ qua TERM | prestop = ngủ 5 s trước TERM | nginx
app(){ case $1 in
  ngay|prestop) c='mkdir /w; echo ok > /w/index.html; httpd -f -p 80 -h /w & k=$!; trap "date +%T.TERM; kill -9 $k; exit 0" TERM; while :; do sleep .2; done';;
  dieu) c='mkdir /w; echo ok > /w/index.html; httpd -f -p 80 -h /w & wait; sleep 999';; esac
cat <<Y
apiVersion: apps/v1
kind: Deployment
metadata: { name: $1 }
spec:
  replicas: 3
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  selector: { matchLabels: { app: $1 } }
  template:
    metadata: { labels: { app: $1 } }
    spec:
      terminationGracePeriodSeconds: ${2:-30}
      containers:
      - name: c
        image: busybox:1.37
        env: [ { name: BAN, value: "${3:-1}" } ]
        command: [ sh, -c, '$c' ]
        readinessProbe: { httpGet: { path: /, port: 80 }, periodSeconds: 1 }
$([ $1 = prestop ] && echo '        lifecycle: { preStop: { sleep: { seconds: 5 } } }')
Y
}
cat > khach.py <<'P'
# khach.py <file> <port> : 6 luồng, gọi qua node-1, mỗi request một kết nối mới, tới khi có file "dung"
import sys,os,time,threading,socket,collections
f,port=sys.argv[1],int(sys.argv[2]); dem=collections.Counter(); khoa=threading.Lock(); mau={}
def chay(i):
    ip="192.168.50.21"
    while not os.path.exists("dung"):
        t=time.time()
        try:
            s=socket.create_connection((ip,port),3); s.settimeout(3); s.sendall(b"GET / HTTP/1.0\r\n\r\n"); b=b""
            while True:
                d=s.recv(4096)
                if not d: break
                b+=d
            s.close(); k="200" if b" 200 " in b[:20] else "dut giua chung (tra ve rong)"
        except ConnectionRefusedError: k="bi tu choi ket noi"
        except ConnectionResetError: k="bi cat (reset)"
        except (socket.timeout,TimeoutError): k="het gio 3 s"
        except OSError as e: k="khong toi duoc ("+str(e.errno)+")"
        with khoa: dem[k]+=1; k!="200" and mau.setdefault(k,[]).append(time.time())
        time.sleep(.03)
T=[threading.Thread(target=chay,args=(i,)) for i in range(6)]; [t.start() for t in T]; [t.join() for t in T]
open(f,"w").write("".join("%s: %d\n"%x for x in sorted(dem.items())))
P
for a in ngay prestop; do app $a | kubectl apply -f - >/dev/null; kubectl expose deploy $a --type=NodePort --port=80 >/dev/null; done
for a in ngay prestop; do kubectl rollout status deploy/$a --timeout=120s | tail -1; done; sleep 8
xoa(){ # <app> <giây kube-proxy đứng> <tên>
q=$(kubectl get svc $1 -o jsonpath='{.spec.ports[0].nodePort}'); P=$(kubectl get pod -l app=$1 -o jsonpath='{.items[0].metadata.name}'); rm -f dung
python3 khach.py k$3 $q & k=$!; sleep 2
[ $2 -gt 0 ] && { nut node-1 "p=\$(pidof kube-proxy); kill -STOP \$p; sleep $2; kill -CONT \$p" & sleep .4; }
kubectl delete pod $P --wait=false >/dev/null; sleep 11; touch dung; wait $k; echo "== $1, node-1 chậm $2 s, lượt $4"; cat k$3; kubectl rollout status deploy/$1 --timeout=60s >/dev/null; sleep 3; }
for v in 1 2; do for g in 0 3; do for a in ngay prestop; do xoa $a $g $a$g$v $v; done; done; done
