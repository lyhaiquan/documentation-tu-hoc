import fitz,json,re,os,sys
d=json.load(open('nguon-giao-an/toc.json',encoding='utf8'))
def pg(k,n,c=1200):
    doc=fitz.open('sach/'+os.path.basename(d[k]['path'])); print('=====',k,n, re.sub(r'\s+',' ',doc[n-1].get_text())[:c])
for n in (292,293,294,295): pg('CNGO',n,1500)
pg('HPBN',44,1500)
pg('SP',62,700); pg('STEVENS',456,500)
print([x for x in d['DDIA']['toc'] if re.search('perform|queue|overload|latency|Timeouts|congestion',x[1],re.I)])
print([x for x in d['CNGO']['toc'] if 285<x[2]<310])
