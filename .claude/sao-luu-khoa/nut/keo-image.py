# kéo image linux/amd64 về dạng OCI layout tar (cho ctr images import), đối chiếu digest từng blob
import hashlib,json,os,sys,tarfile,tempfile,urllib.request,urllib.parse
L=os.path.expanduser('~/k8s-lab/image')
def lay(u,h={}): return urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=120).read()
ACC=', '.join(['application/vnd.oci.image.index.v1+json','application/vnd.docker.distribution.manifest.list.v2+json','application/vnd.oci.image.manifest.v1+json','application/vnd.docker.distribution.manifest.v2+json'])
def keo(ten,reg,repo,tag,ra):
    h={'Accept':ACC}
    if 'docker.io' in reg: h['Authorization']='Bearer '+json.loads(lay(f'https://auth.docker.io/token?service=registry.docker.io&scope=repository:{repo}:pull'))['token']
    b=f'https://{reg}/v2/{repo}'
    m=json.loads(lay(f'{b}/manifests/{tag}',h)); 
    if 'manifests' in m:
        x=next(i for i in m['manifests'] if i['platform']['os']=='linux' and i['platform']['architecture']=='amd64'); raw=lay(f"{b}/manifests/{x['digest']}",h); assert 'sha256:'+hashlib.sha256(raw).hexdigest()==x['digest']
    else: raw=lay(f'{b}/manifests/{tag}',h)
    m=json.loads(raw); d=tempfile.mkdtemp(); os.makedirs(d+'/blobs/sha256'); w=lambda b_:open(f'{d}/blobs/sha256/{hashlib.sha256(b_).hexdigest()}','wb').write(b_)
    w(raw)
    for l in [m['config']]+m['layers']:
        v=lay(f"{b}/blobs/{l['digest']}",h); assert 'sha256:'+hashlib.sha256(v).hexdigest()==l['digest']; w(v)
    json.dump({'imageLayoutVersion':'1.0.0'},open(d+'/oci-layout','w'))
    json.dump({'schemaVersion':2,'manifests':[{'mediaType':m['mediaType'],'digest':'sha256:'+hashlib.sha256(raw).hexdigest(),'size':len(raw),'annotations':{'io.containerd.image.name':ten,'org.opencontainers.image.ref.name':tag}}]},open(d+'/index.json','w'))
    with tarfile.open(f'{L}/{ra}.tar','w') as t:
        for n in ('oci-layout','index.json','blobs'): t.add(f'{d}/{n}',n)
    print(ten,os.path.getsize(f'{L}/{ra}.tar')//1000,'KB',flush=True)
keo('registry.k8s.io/pause:3.10.1','registry.k8s.io','pause','3.10.1','pause')
keo('docker.io/library/busybox:1.37','registry-1.docker.io','library/busybox','1.37','busybox')
keo('docker.io/library/nginx:1.29-alpine','registry-1.docker.io','library/nginx','1.29-alpine','nginx')
