. $(dirname $0)/lib6.sh; T=$(cut -d, -f1 tk.csv)
echo "== số đo lúc khỏe"; m(){ kubectl get --raw /metrics; }; curl -s http://127.0.0.1:2379/metrics | grep -E '^etcd_(mvcc_db_total_size_in_bytes|mvcc_db_total_size_in_use|server_quota_backend_bytes|server_has_leader)' ; m | grep -E '^(apiserver_storage_size_bytes|etcd_db_total)' | head -3
echo "== đo hạn tờ giữa kết nối đang mở"; openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -subj /CN=ca -days 9 2>/dev/null
python3 - <<'P'
from cryptography import x509; from cryptography.x509.oid import NameOID as N; from cryptography.hazmat.primitives import hashes,serialization as s; from cryptography.hazmat.primitives.asymmetric import rsa; import datetime as d
ca=x509.load_pem_x509_certificate(open('ca.crt','rb').read()); ck=s.load_pem_private_key(open('ca.key','rb').read(),None); k=rsa.generate_private_key(65537,2048); n=d.datetime.now(d.timezone.utc)
c=x509.CertificateBuilder().subject_name(x509.Name([x509.NameAttribute(N.ORGANIZATION_NAME,'system:masters'),x509.NameAttribute(N.COMMON_NAME,'ngan')])).issuer_name(ca.subject).public_key(k.public_key()).serial_number(5).not_valid_before(n-d.timedelta(hours=1)).not_valid_after(n+d.timedelta(seconds=26)).add_extension(x509.ExtendedKeyUsage([x509.oid.ExtendedKeyUsageOID.CLIENT_AUTH]),False).sign(ck,hashes.SHA256())
open('ng.crt','wb').write(c.public_bytes(s.Encoding.PEM)); open('ng.key','wb').write(k.private_bytes(s.Encoding.PEM,s.PrivateFormat.TraditionalOpenSSL,s.NoEncryption()))
P
A=$(tr '\0' '\n' < /proc/$(pgrep -x kube-apiserver)/cmdline | tail -n +2 | grep -v client-ca | tr '\n' ' '); pkill -x kube-apiserver; sleep 1.5; kube-apiserver $A --client-ca-file=ca.crt >> api.log 2>&1 & for i in $(seq 40); do kubectl get --raw /readyz >/dev/null 2>&1 && break; sleep .5; done
python3 - <<'P'
import ssl,http.client,time,datetime
c=ssl._create_unverified_context(); c.load_cert_chain('ng.crt','ng.key'); h=http.client.HTTPSConnection('127.0.0.1',6443,context=c); cu=None; t0=time.time(); w=http.client.HTTPSConnection('127.0.0.1',6443,context=c); w.request('GET','/api/v1/namespaces/default/configmaps?watch=1&timeoutSeconds=60'); wr=w.getresponse()
import threading; dem=[0]
def doc():
    for l in wr: dem[0]+=1; print('  watch nhận sự kiện lúc %.0f s'%(time.time()-t0),flush=True)
threading.Thread(target=doc,daemon=True).start()
while time.time()-t0<34:
    h.request('GET','/api/v1/namespaces/default'); r=h.getresponse(); b=r.read()
    if r.status!=cu: print('%.0f s: %d'%(time.time()-t0,r.status),b[-120:].decode() if r.status!=200 else ''); cu=r.status
    time.sleep(.5)
import subprocess; subprocess.run('kubectl create cm sau-han >/dev/null',shell=True); time.sleep(1.5); print('watch sau hạn:',dem[0],'sự kiện')
P
