"""Từ cuoi.mau.html sinh ra cuoi.html, chèn code lõi và kết quả đo, để bài luôn khớp với file nguồn.
   python -X utf8 nguon/ghep-cuoi.py 4-2-cloudflare bien.mjs
   @@CODE@@ -> code lõi; @@ten@@ -> khối '== node do.mjs ten' (hoặc '== bash ten.sh') trong ket-qua-do.txt"""
import html,pathlib,re,sys
d=pathlib.Path(__file__).parent/sys.argv[1];c=(d/'cuoi.mau.html').read_text('utf-8');k=(d/'ket-qua-do.txt').read_text('utf-8')
khoi={re.search(r'(\w+)(\.\w+)?$',b.split('\n')[0])[1]:b.strip() for b in re.split(r'^== ',k,flags=re.M)[1:]}
def loi(f):   # bỏ chú thích đầu file, các dòng import và phần chạy thử ở cuối
    L=(d/f).read_text('utf-8').split('if (import.meta.main)')[0].split('\n')
    while L[0].startswith(('//','import')) or not L[0].strip(): L.pop(0)
    return '\n'.join(L).strip()
def thay(m):
    if m[1]=='CODE': return html.escape(loi(sys.argv[2]),quote=False)
    b=khoi[m[1]]; dau,_,sau=b.partition('\n'); return html.escape(dau+'\n\n'+sau,quote=False)
moi=re.sub(r'@@(\w+)@@',thay,c); (d/'cuoi.html').write_text(moi,'utf-8',newline='\n'); print('đã chèn',len(re.findall(r'@@\w+@@',c)),'khối')
