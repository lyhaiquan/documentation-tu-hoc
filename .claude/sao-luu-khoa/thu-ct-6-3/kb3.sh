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
# khach.py <file> <port> : 12 luồng, mỗi request một kết nối mới, tới khi có file "dung"
import sys,os,time,threading,socket,collections
f,port=sys.argv[1],int(sys.argv[2]); dem=collections.Counter(); khoa=threading.Lock(); mau={}
def chay(i):
    ip=["192.168.50.20","192.168.50.21"][i%2]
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
        time.sleep(.01)
T=[threading.Thread(target=chay,args=(i,)) for i in range(12)]; [t.start() for t in T]; [t.join() for t in T]
open(f,"w").write("".join("%s: %d\n"%x for x in sorted(dem.items())))
P
for a in ngay prestop; do app $a | kubectl apply -f - >/dev/null; kubectl expose deploy $a --type=NodePort --port=80 >/dev/null; done
for a in ngay prestop; do kubectl rollout status deploy/$a --timeout=90s | tail -1; done; sleep 8
for v in 1 2 3; do for a in ngay prestop; do q=$(kubectl get svc $a -o jsonpath='{.spec.ports[0].nodePort}'); rm -f dung
python3 khach.py k$a$v $q & k=$!; sleep 1; app $a 30 1$v | kubectl apply -f - >/dev/null; kubectl rollout status deploy/$a --timeout=90s >/dev/null; sleep 7; touch dung; wait $k; echo "== $a, rollout lần $v"; cat k$a$v; done; done
