import re,glob,os,sys
B='D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/container/bai'
co={'.'.join(f.split('-')[:2]):f for f in os.listdir(B) if f.endswith('.html')}
for p in sorted(glob.glob('D:/Temp/claude/s/808512082245/scratchpad/bai/ct-[0-9]*-[0-9]*.txt')):
    s=open(p,encoding='utf8').read(); i=s.index('===html'); j=s.index('\n===',i+5); me='.'.join(os.path.basename(p)[3:-4].split('-')); n=0; ma=False; out=[]
    for d in s[i:j].split('\n'):
        if d.startswith('```'): ma=not ma
        elif not ma:
            def f(m):
                global n
                if m[1] not in co or m[1]==me: return m[0]
                n+=1; return f'<a href="{co[m[1]]}">bài {m[1]}</a>'
            # bỏ qua chữ đã nằm trong thẻ a
            d=''.join(x if x.startswith('<a ') else re.sub(r'\bbài (\d+\.\d+)(?![\d.]*\d)(?! khóa)',f,x) for x in re.split(r'(<a .*?</a>)',d))
        out.append(d)
    if n: open(p,'w',encoding='utf8',newline='\n').write(s[:i]+'\n'.join(out)+s[j:]); print(os.path.basename(p),n)
