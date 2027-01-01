"""Chèn code lõi và kết quả đo vào cuoi.html, để bài luôn khớp với file nguồn.
   python -X utf8 nguon/ghep-cuoi.py 4-2-cloudflare bien.mjs
   @@CODE@@ -> code lõi; @@ten@@ -> khối '== node do.mjs ten' (hoặc '== bash ten.sh') trong ket-qua-do.txt"""
import html,pathlib,re,sys
d=pathlib.Path(__file__).parent/sys.argv[1];c=(d/'cuoi.html').read_text('utf-8');k=(d/'ket-qua-do.txt').read_text('utf-8')
khoi={re.search(r'(\w+)(\.\w+)?$',b.split('\n')[0])[1]:b.strip() for b in re.split(r'^== ',k,flags=re.M)[1:]}
def thay(m):
    if m[1]=='CODE': return html.escape((d/sys.argv[2]).read_text('utf-8').split('\n',2)[2].strip(),quote=False)
    b=khoi[m[1]]; dau,_,sau=b.partition('\n'); return html.escape(dau+'\n\n'+sau,quote=False)
moi=re.sub(r'@@(\w+)@@',thay,c); (d/'cuoi.html').write_text(moi,'utf-8',newline='\n'); print('đã chèn',len(re.findall(r'@@\w+@@',c)),'khối')
