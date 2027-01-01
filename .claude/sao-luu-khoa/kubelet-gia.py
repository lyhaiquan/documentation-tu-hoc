# Kubelet GIẢ: chỉ báo cáo trạng thái, không chạy container nào.
# node có annotation gia/tat=1: máy chết, ngừng báo cáo (có hiệu lực trong 3 giây)
# annotation trên pod: gia/ready="false" (pod không ready), gia/crash="1" (container chết, đếm restart), gia/bo-qua="1" (không đụng tới)
import sys,json,ssl,time,threading,urllib.request,datetime
U,T,N=sys.argv[1],sys.argv[2],int(sys.argv[3]); C=ssl._create_unverified_context()
def g(): return datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
def r(m,p,b=None,ct='application/json'):
    q=urllib.request.Request(U+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':ct,'User-Agent':'kubelet-gia'})
    try:
        with urllib.request.urlopen(q,context=C) as x: return json.load(x)
    except urllib.error.HTTPError as e:
        print(m,p,e.code,e.read()[:200],flush=True)
SM='application/strategic-merge-patch+json'
def node():
    for i in range(1,N+1):
        n=f'node-{i}'; r('POST','/api/v1/nodes',{'metadata':{'name':n,'labels':{'kubernetes.io/hostname':n,'kubernetes.io/os':'linux','kubernetes.io/arch':'amd64'}}})
    while True:
        for o in (r('GET','/api/v1/nodes') or {'items':[]})['items']:
            if o['metadata'].get('annotations',{}).get('gia/tat'): tat.add(o['metadata']['name'])
            else: tat.discard(o['metadata']['name'])
        for i in range(1,N+1):
            if f'node-{i}' in tat: continue
            r('PATCH',f'/api/v1/nodes/node-{i}/status',{'status':{'capacity':{'cpu':'4','memory':'8Gi','pods':'110'},'allocatable':{'cpu':'4','memory':'8Gi','pods':'110'},
             'nodeInfo':{'kubeletVersion':'v1.37.4','osImage':'gia','kernelVersion':'gia','containerRuntimeVersion':'gia://0','architecture':'amd64','operatingSystem':'linux','machineID':'','systemUUID':'','bootID':'','kubeProxyVersion':''},
             'addresses':[{'type':'InternalIP','address':f'192.0.2.{20+i}'}],'conditions':[{'type':'Ready','status':'True','reason':'KubeletReady','message':'gia','lastHeartbeatTime':g(),'lastTransitionTime':g()}]}},SM)
        time.sleep(3)
ip={}; dem={}; tat=set()
threading.Thread(target=node,daemon=True).start()
def xu(p):
    m,s=p['metadata'],p['spec']; n=s.get('nodeName'); a=m.get('annotations',{})
    if not n or a.get('gia/bo-qua') or not n.startswith('node-') or n in tat: return
    base=f"/api/v1/namespaces/{m['namespace']}/pods/{m['name']}"
    if m.get('deletionTimestamp'):
        if m['uid'] not in dem: dem[m['uid']]=1; threading.Timer(1,lambda:r('DELETE',base,{'gracePeriodSeconds':0,'preconditions':{'uid':m['uid']}})).start()
        return
    if m['uid'] not in ip: k=n[5:]; ip[m['uid']]=f"10.244.{k}.{sum(1 for v in ip.values() if v.startswith(f'10.244.{k}.'))+2}"
    rd=a.get('gia/ready')!='false'; cr=a.get('gia/crash')
    st=p['status']
    if st.get('podIP') and [c['status'] for c in st.get('conditions',[]) if c['type']=='Ready']==['True' if rd and not cr else 'False'] : return
    t=g(); f=lambda c,ok:{'name':c['name'],'image':c['image'],'imageID':'','ready':ok,'started':True,'restartCount':3 if cr else 0,
        'state':{'waiting':{'reason':'CrashLoopBackOff'}} if cr else {'running':{'startedAt':t}}, **({'lastState':{'terminated':{'exitCode':1,'reason':'Error','startedAt':t,'finishedAt':t}}} if cr else {})}
    ok=rd and not cr
    b={'phase':'Running','hostIP':f'192.0.2.{20+int(n[5:])}','podIP':ip[m['uid']],'podIPs':[{'ip':ip[m['uid']]}],'startTime':t,'containerStatuses':[f(c,ok) for c in s['containers']],
       'conditions':[{'type':c,'status':'True' if ok or c in('Initialized','PodScheduled') else 'False','lastTransitionTime':t} for c in('PodScheduled','Initialized','ContainersReady','Ready')]}
    if s.get('initContainers'): b['initContainerStatuses']=[{'name':c['name'],'image':c['image'],'imageID':'','ready':True,'started':c.get('restartPolicy')=='Always','restartCount':0,'state':{'running':{'startedAt':t}} if c.get('restartPolicy')=='Always' else {'terminated':{'exitCode':0,'reason':'Completed','startedAt':t,'finishedAt':t}}} for c in s['initContainers']]
    r('PATCH',base+'/status',{'status':b},SM)
while True:
    try:
        l=r('GET','/api/v1/pods')
        for p in l['items']: xu(p)
        q=urllib.request.Request(U+f"/api/v1/pods?watch=1&timeoutSeconds=300&resourceVersion={l['metadata']['resourceVersion']}",headers={'Authorization':'Bearer '+T,'User-Agent':'kubelet-gia'})
        for d in urllib.request.urlopen(q,context=C):
            e=json.loads(d)
            if e['type'] in('ADDED','MODIFIED'): xu(e['object'])
            elif e['type']=='ERROR': break
    except Exception as x: print('lỗi',x,flush=True); time.sleep(.5)
