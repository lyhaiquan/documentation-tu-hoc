import sys,pathlib
p=pathlib.Path(sys.argv[1]); s=p.read_text(encoding='utf8'); L=pathlib.Path(sys.argv[2]).read_text(encoding='utf8').split('\n<<<\n')
for x in L:
    a,b=x.strip('\n').split('\n>>>\n') if '\n>>>\n' in x else (x.strip('\n').replace('\n>>>',''), '')
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
p.write_text(s,encoding='utf8',newline='\n'); print(len(L),'chỗ')
