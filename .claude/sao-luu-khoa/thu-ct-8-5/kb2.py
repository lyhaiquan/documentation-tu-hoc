import tarfile,json,io,os
G=next(p for p in (l.split(':')[5]+'/k8s-lab/image' for l in open('/etc/passwd')) if os.path.exists(p+'/nginx.tar'))
for ten in ('nginx','busybox'):
    t=tarfile.open(f'{G}/{ten}.tar'); doc=lambda n:t.extractfile(n).read(); b=lambda d:doc('blobs/'+d.replace(':','/'))
    m=json.loads(b(json.loads(doc('index.json'))['manifests'][0]['digest'])); f=0; goi={}; con=set()
    for l in m['layers']:
        x=tarfile.open(fileobj=io.BytesIO(b(l['digest'])))
        for i in x:
            f+=i.isfile(); con.add(i.name)
            if i.name.endswith(('apk/db/installed','dpkg/status')) and i.isfile():
                goi={}; p=None
                for d in x.extractfile(i).read().decode().split('\n'):
                    if d[:2]=='P:': p=d[2:]
                    if d[:2]=='V:': goi[p]=d[2:]
    print(f'{ten}: {len(m["layers"])} lớp, {f} file, danh sách gói: {len(goi) if goi else "không có"}')
    for p in ('openssl','libcrypto3','busybox','nginx','curl'):
        if p in goi: print('  ',p,goi[p])
