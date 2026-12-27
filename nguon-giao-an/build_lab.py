# Sinh ouroboros-lab.html từ lab_data.py và toc.json.
# Chạy: python build_lab.py   (từ thư mục nguon-giao-an)
import json, os, re, html, sys
from urllib.parse import quote
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from lab_data import LABS, TRACKS, ORDER, TOP5

T = json.load(open(os.path.join(HERE, 'toc.json'), encoding='utf-8'))
NAME = {'TLPI': 'The Linux Programming Interface', 'CSAPP': 'CSAPP 3e', 'OSTEP': 'OSTEP', 'LKD': 'Linux Kernel Development 3e',
        'DDIA': 'Designing Data-Intensive Applications', 'DBI': 'Database Internals', 'PG14': 'PostgreSQL 14 Internals',
        'UNP': 'UNIX Network Programming Vol.1', 'STEVENS': 'TCP/IP Illustrated Vol.1', 'CD': 'Continuous Delivery', 'DOCKER': 'Docker Deep Dive', 'NETGO': 'Network Programming with Go', 'LGO2': 'Learning Go 2e',
        'DS': 'Distributed Systems (Tanenbaum)', 'DSGO': 'Distributed Services with Go', 'CONSEC': 'Container Security 2e',
        'KUAR': 'Kubernetes Up & Running 3e', 'CNGO': 'Cloud Native Go', 'MSP': 'Microservices Patterns',
        'KAFKA': 'Kafka: The Definitive Guide 2e', 'EIP': 'Enterprise Integration Patterns', 'HTTPG': 'HTTP: The Definitive Guide',
        'SP': 'Systems Performance 2e', 'OBS': 'Observability Engineering 2e', 'MLS1': 'Machine Learning Systems Vol 1',
        'MLS2': 'Machine Learning Systems Vol 2', 'BOJIE': 'Understanding AI Infra'}
TRK = {t[0]: t for t in TRACKS}
E = html.escape


def md(s):
    s = E(s, quote=False)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', s)
    return s


def book(code, pat, label):
    b = T[code]
    fn = os.path.basename(b['path'])
    assert os.path.exists(os.path.join(ROOT, 'sach', fn)), fn
    if isinstance(pat, int):
        page = pat
    else:
        hit = [p for l, t, p in b['toc'] if re.search(pat, t)]
        assert hit, (code, pat)
        page = hit[0]
    href = 'sach/' + quote(fn) + '#page=%d' % page
    return f'<li><a class="bk" href="{href}"><span class="bn">{E(NAME[code])}</span> {E(label)} <span class="pg">tr. {page}</span></a></li>'


STARS = {1: '★', 2: '★★', 3: '★★★'}
HOURS = {1: '2–4 giờ', 2: '4–8 giờ', 3: '8–15 giờ'}


def lab(L):
    t = TRK[L['id'][0]]
    k = t[3]
    o = [f'<article class="lab {k}" id="{L["id"]}" data-t="{L["id"][0]}">']
    o.append(f'<header><span class="id">{L["id"]}</span><div><h3>{E(L["title"])}</h3>'
             f'<p class="meta"><span title="Độ khó">{STARS[L["star"]]}</span> {HOURS[L["star"]]} · {E(L["lang"])} · nhóm {t[0]}: {E(t[1])}'
             + (' · <span class="top">1 trong 5 bài chính</span>' if L['id'] in TOP5 else '') + '</p></div>'
             f'<button class="done" data-id="{L["id"]}" aria-pressed="false">Đánh dấu đã xong</button></header>')
    o.append(f'<section class="prob"><h4>Lab này giải quyết vấn đề gì</h4><p>{md(L["problem"])}</p>'
             f'<p class="apply"><b>Áp dụng vào dự án:</b> {md(L["apply"])}</p></section>')
    o.append('<div class="two"><section><h4>Cần biết trước</h4><ul>' + ''.join(f'<li>{md(x)}</li>' for x in L['know']) + '</ul></section>')
    o.append('<section class="refs"><h4>Tài liệu tham khảo</h4><p class="sub">Sách trong repo, mở đúng trang của chương</p><ul class="books">'
             + ''.join(book(*r) for r in L['refs']) + '</ul><p class="sub">Trên mạng</p><ul class="ext">'
             + ''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(n)}</a></li>' for n, u in L['ext']) + '</ul></section></div>')
    o.append('<div class="two"><section><h4>Đề bài</h4><ol>' + ''.join(f'<li>{md(x)}</li>' for x in L['steps']) + '</ol></section>')
    o.append('<section><h4>Kiểm tra</h4><p class="sub">Chưa qua hết thì chưa xong</p><ul class="chk">'
             + ''.join(f'<li><label><input type="checkbox" data-k="{L["id"]}-{i}"><span>{md(x)}</span></label></li>' for i, x in enumerate(L['check']))
             + '</ul></section></div>')
    o.append('<section><h4>Vấn đề thường gặp</h4><div class="pits">'
             + ''.join(f'<div class="pit"><b>{md(a)}</b><p>{md(b)}</p></div>' for a, b in L['pitfalls']) + '</div></section>')
    o.append('<section><h4>Các hướng giải quyết</h4><div class="scroll"><table class="stack"><thead><tr><th>Hướng</th><th>Cách làm</th><th>Được</th><th>Mất</th></tr></thead><tbody>'
             + ''.join(f'<tr><td><b>{md(a)}</b></td><td>{md(b)}</td><td>{md(c)}</td><td>{md(d)}</td></tr>' for a, b, c, d in L['approaches'])
             + '</tbody></table></div></section>')
    o.append('<section class="qs"><h4>Câu hỏi tự kiểm</h4><ul>' + ''.join(f'<li>{md(x)}</li>' for x in L['q']) + '</ul>'
             '<p class="sub">Trả lời bằng lời của mình, ghi vào <code>NOTES.md</code> của lab.</p></section>')
    o.append('</article>')
    return '\n'.join(o)


nav = ''.join(f'<a href="#{L["id"]}" data-n="{L["id"]}" class="{TRK[L["id"][0]][3]}"><span>{L["id"]}</span> {E(L["title"])}</a>' for L in LABS)
chips = '<button class="chip on" data-f="all">Tất cả</button>' + ''.join(
    f'<button class="chip" data-f="{t[0]}">{t[0]} · {E(t[1])}</button>' for t in TRACKS) + \
    '<button class="chip" data-f="top">5 bài chính</button><button class="chip" data-f="todo">Chưa xong</button>'
tracks_tbl = ''.join(f'<tr><td><b>{t[0]}</b></td><td>{E(t[1])}</td><td>{E(t[2])}</td><td>{E(t[4])}</td><td>{", ".join(L["id"] for L in LABS if L["id"][0]==t[0])}</td></tr>' for t in TRACKS)
order_tbl = ''.join(f'<tr><td><b>{E(a)}</b></td><td>{E(b)}</td><td>{E(c)}</td></tr>' for a, b, c in ORDER)
body = '\n'.join(lab(L) for L in LABS)

page = f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bộ lab Ouroboros</title>
<meta name="claude:search" content="Bộ {len(LABS)} bài lab học trước khi xây dự án Ouroboros, chia bảy nhóm: lưu trữ, mạng, phân tán và container, dịch vụ nghiệp vụ, AI trong hạ tầng, hạ tầng cho AI, tích hợp và giao hàng (CI/CD, Kafka, tracing). Mỗi bài có vấn đề cần giải, kiến thức cần biết, đề bài, tiêu chí kiểm tra, lỗi thường gặp, các hướng giải quyết và link tới chương sách. Có lọc theo nhóm và đánh dấu bài đã xong.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Spectral:wght@600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0e1116);--ink:light-dark(#14171f,#e8eaf0);--mut:light-dark(#5b6170,#a1a7b6);--line:light-dark(#e3e6ec,#2a2f3a);--soft:light-dark(#f6f7f9,#161a22);
--core:light-dark(#0f766e,#4fd1bf);--corebg:light-dark(#e3f4ef,#0f2a27);--svc:light-dark(#3451d1,#8ea2ff);--svcbg:light-dark(#eaf0ff,#18204a);--ai:light-dark(#b45309,#f5b041);--ai2:light-dark(#6d28d9,#c4a5ff);--int:light-dark(#be185d,#f9a8d4);--aibg:light-dark(#fff3dc,#33240a);--ac:light-dark(#1d2bd8,#9aa3ff)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Inter,system-ui,sans-serif;overflow-x:clip}}
pre,.scroll{{overflow-x:auto}}code{{font:.88em "JetBrains Mono",ui-monospace,monospace;background:var(--soft);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}}
html{{scroll-padding-top:72px;scroll-behavior:smooth}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
a{{color:var(--ac)}}
.wrap{{max-width:1240px;margin:0 auto;padding:0 20px}}
.hero{{padding:40px 0 24px;border-bottom:1px solid var(--line)}}
.hero h1{{font:600 clamp(34px,5vw,52px)/1.05 Spectral,Georgia,serif;margin:0 0 12px}}
.hero p{{max-width:72ch;color:var(--mut);margin:0 0 10px;font-size:17px}}
.hero .back{{font-size:14px}}
.prog{{display:flex;align-items:center;gap:14px;margin:18px 0 6px;flex-wrap:wrap}}
.bar{{flex:1 1 240px;height:10px;background:var(--soft);border-radius:6px;overflow:hidden;border:1px solid var(--line)}}
.bar i{{display:block;height:100%;width:0;background:var(--core);transition:width .3s}}
.prog b{{font-size:15px}}
.map{{margin:22px 0 0}}.map img{{width:100%;height:auto;border-radius:10px;border:1px solid var(--line);background:#fff}}
.map figcaption{{color:var(--mut);font-size:14px;margin-top:6px}}
.intro{{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;padding:26px 0}}
.intro h2,.end h2{{font:600 26px/1.2 Spectral,Georgia,serif;margin:0 0 10px}}
.intro ol,.intro ul{{margin:0;padding-left:20px}}.intro li{{margin:0 0 6px}}
table{{border-collapse:collapse;width:100%;font-size:15px}}th,td{{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}}th{{font-weight:600;background:var(--soft)}}
.chips{{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 0;display:flex;gap:8px;overflow-x:auto}}
.chip{{flex:none;font:500 14px Inter,sans-serif;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:9px 14px;min-height:40px;cursor:pointer}}
.chip.on{{background:var(--ink);color:var(--bg);border-color:var(--ink)}}
.chip:focus-visible,.done:focus-visible,a:focus-visible,input:focus-visible{{outline:3px solid var(--ac);outline-offset:2px}}
.main{{display:grid;grid-template-columns:minmax(0,1fr);gap:28px;padding:24px 0 60px}}
@media(min-width:1000px){{.main{{grid-template-columns:240px minmax(0,1fr)}}nav.side{{position:sticky;top:72px;align-self:start;max-height:calc(100vh - 90px);overflow:auto}}}}
@media(max-width:999px){{nav.side{{display:none}}}}
nav.side a{{display:block;font-size:14px;color:var(--ink);text-decoration:none;padding:6px 8px;border-left:3px solid transparent;border-radius:0 6px 6px 0;line-height:1.35}}
nav.side a span{{font-weight:700;margin-right:4px}}nav.side a.core span{{color:var(--core)}}nav.side a.svc span{{color:var(--svc)}}nav.side a.ai span{{color:var(--ai)}}nav.side a.ai2 span{{color:var(--ai2)}}nav.side a.int span{{color:var(--int)}}
nav.side a:hover{{background:var(--soft)}}nav.side a.ok{{color:var(--mut);text-decoration:line-through}}
.lab{{border:1px solid var(--line);border-radius:14px;padding:22px clamp(16px,3vw,28px);margin:0 0 26px;border-top:6px solid var(--core)}}
.lab.svc{{border-top-color:var(--svc)}}.lab.ai{{border-top-color:var(--ai)}}.lab.ai2{{border-top-color:var(--ai2)}}.lab.int{{border-top-color:var(--int)}}.lab.hide{{display:none}}
.lab header{{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}}
.lab header>div{{flex:1 1 300px}}
.id{{flex:none;font:700 22px/1 Inter,sans-serif;color:#fff;background:var(--core);border-radius:10px;padding:12px 12px;min-width:56px;text-align:center}}
.svc .id{{background:var(--svc)}}.ai .id{{background:var(--ai)}}.ai2 .id{{background:var(--ai2)}}.int .id{{background:var(--int)}}
.lab h3{{font:600 clamp(24px,3vw,30px)/1.15 Spectral,Georgia,serif;margin:0 0 4px}}
.meta{{margin:0;color:var(--mut);font-size:14px}}.top{{color:var(--ac);font-weight:600}}
.done{{font:600 14px Inter,sans-serif;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:8px;padding:10px 14px;min-height:44px;cursor:pointer}}
.done[aria-pressed=true]{{background:var(--core);border-color:var(--core);color:#fff}}
.lab h4{{font:700 15px/1.3 Inter,sans-serif;margin:22px 0 8px}}
.prob p{{margin:0 0 8px;max-width:78ch}}.apply{{background:var(--soft);border-radius:8px;padding:10px 12px;font-size:15px}}
.two{{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:4px 28px}}
.lab ul,.lab ol{{padding-left:20px;margin:0}}.lab li{{margin:0 0 6px}}
.sub{{color:var(--mut);font-size:13px;margin:-4px 0 6px}}
.refs ul{{list-style:none;padding:0}}.refs li{{margin:0 0 6px;font-size:15px}}
a.bk{{text-decoration:none;color:var(--ink);display:inline}}a.bk .bn{{font-weight:600;color:var(--ac)}}a.bk .pg{{color:var(--mut);font-size:13px;white-space:nowrap}}a.bk:hover .bn{{text-decoration:underline}}
.ext a{{font-size:15px}}
.chk{{list-style:none;padding:0!important}}.chk label{{display:flex;gap:10px;align-items:flex-start;cursor:pointer}}.chk input{{width:20px;height:20px;margin-top:3px;flex:none;accent-color:var(--core)}}
.chk input:checked+span{{color:var(--mut);text-decoration:line-through}}
.pits{{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}}
.pit{{background:var(--soft);border-radius:10px;padding:12px 14px;border-left:4px solid #dc2626}}.pit b{{display:block;margin-bottom:4px}}.pit p{{margin:0;font-size:15px;color:var(--ink)}}
.qs li{{font-style:italic}}
.end{{padding:10px 0 50px}}.end ul{{margin:0;padding-left:20px}}
footer{{border-top:1px solid var(--line);padding:20px 0 40px;color:var(--mut);font-size:14px}}
@media(max-width:600px){{table{{font-size:13px}}.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}}.stack td{{display:flow-root;border:0;padding:3px 0;padding-inline-start:6.5em;text-align:start}}.stack td::before{{content:attr(data-l);float:inline-start;width:6em;margin-inline-start:-6.5em;white-space:normal;color:var(--mut);font-weight:600}}.stack td:empty{{display:none}}}}
</style>
<script>new MutationObserver(()=>{{for(const c of document.querySelectorAll('.stack td:not([data-l])')){{let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}}}).observe(document,{{childList:true,subtree:true}})</script>
</head>
<body>
<div class="wrap">
<div class="hero">
<p class="back"><a href="ouroboros.html">← Ouroboros</a> · <a href="ouroboros-TOM-TAT.md">Tài liệu tổng quan</a> · <a href="ouroboros-LAB.md">Bản Markdown</a></p>
<h1>Bộ lab Ouroboros</h1>
<p>{len(LABS)} bài lab nhỏ, mỗi bài là một chương trình 100–300 dòng để học đúng một cơ chế của hệ thống trước khi xây phần thật. Mỗi bài nói rõ nó giải quyết vấn đề gì, cần biết gì, những lỗi hay gặp, các hướng giải quyết khác nhau và được mất của từng hướng, kèm link tới đúng trang sách trong thư mục <code>sach/</code>.</p>
<p>Link sách có thêm nút <b>VI</b> và <b>Song ngữ</b> nếu sách đã có bản dịch, cùng số trang với bản gốc.</p>
<div class="prog"><b id="pt">0 / {len(LABS)} bài đã xong</b><div class="bar"><i id="pb"></i></div></div>
<figure class="map"><img src="hinh-ouroboros/6-ban-do-lab.png" alt="Bản đồ lab: bảy nhóm A đến G, mỗi nhóm dẫn vào một phần của dự án Ouroboros" width="3712" height="1402"><figcaption>Bảy nhóm lab, mỗi nhóm dẫn vào một phần của dự án.</figcaption></figure>
</div>
<div class="intro">
<section><h2>Cách làm một bài</h2><ol>
<li><b>Mỗi bài một thư mục</b> trong repo dự án: <code>labs/A1-fsync/</code> gồm <code>README.md</code>, code, test và <code>NOTES.md</code> (số đo, câu trả lời, chỗ bí).</li>
<li><b>Code lab là code để vứt.</b> Khi xây phần thật thì viết lại cho sạch. Ngoại lệ: bộ test và các bản fake ở nhóm D, giữ lại được.</li>
<li><b>Đo bằng số.</b> Bài nào có chữ "đo" thì <code>NOTES.md</code> phải có bảng số.</li>
<li><b>Bí quá 45 phút</b> thì ghi chỗ bí rồi mới tìm đáp án; đọc xong đóng lại và tự gõ lại.</li>
<li><b>Các làn chạy song song</b>: core, nhóm, tích hợp và giao hàng; hai làn AI là tùy chọn. Thứ tự gợi ý ở cuối trang.</li></ol></section>
<section><h2>Bảy nhóm</h2><div class="scroll"><table class="stack"><thead><tr><th>Nhóm</th><th>Chủ đề</th><th>Ngôn ngữ</th><th>Dẫn vào</th><th>Bài</th></tr></thead><tbody>{tracks_tbl}</tbody></table></div>
<p class="sub" style="margin-top:8px">Độ khó: ★ 2–4 giờ · ★★ 4–8 giờ · ★★★ 8–15 giờ.</p></section>
</div>
</div>
<div class="chips wrap" role="toolbar" aria-label="Lọc bài lab">{chips}</div>
<div class="wrap main">
<nav class="side" aria-label="Danh sách lab">{nav}</nav>
<div>
{body}
<div class="end">
<h2>Thứ tự gợi ý</h2>
<div class="scroll"><table class="stack"><thead><tr><th>Làn</th><th>Thứ tự</th><th>Khi nào</th></tr></thead><tbody>{order_tbl}</tbody></table></div>
<p style="margin-top:14px"><b>Nếu chỉ có thời gian cho 5 bài:</b> {", ".join(TOP5)}. Năm bài này đi vào đúng năm chỗ khó nhất: độ bền dữ liệu, khôi phục sau khi sập, sự kiện không mất, hoàn tác khi lỗi, và đo model cho công bằng.</p>
</div>
</div>
</div>
<footer class="wrap">Sinh từ <code>nguon-giao-an/lab_data.py</code> bằng <code>python build_lab.py</code>. Số trang lấy từ <code>toc.json</code>. Tiến độ tick lưu trong trình duyệt này.</footer>
<script src="vi-links.js"></script>
<script>
{{
const KEY='ouro-lab-v1';let S={{}};
try{{S=JSON.parse(localStorage.getItem(KEY)||'{{}}')||{{}}}}catch(e){{S={{}}}}
const save=()=>{{try{{localStorage.setItem(KEY,JSON.stringify(S))}}catch(e){{}}}};
const TOP={json.dumps(TOP5)};const N={len(LABS)};
const paint=()=>{{let n=0;
  document.querySelectorAll('.done').forEach(b=>{{const on=!!S['done-'+b.dataset.id];if(on)n++;b.setAttribute('aria-pressed',on);b.textContent=on?'Đã xong ✓':'Đánh dấu đã xong';
    const a=document.querySelector('nav.side a[data-n="'+b.dataset.id+'"]');if(a)a.classList.toggle('ok',on)}});
  document.getElementById('pt').textContent=n+' / '+N+' bài đã xong';document.getElementById('pb').style.width=(100*n/N)+'%'}};
document.querySelectorAll('.chk input').forEach(c=>{{c.checked=!!S[c.dataset.k];c.addEventListener('change',()=>{{S[c.dataset.k]=c.checked;save()}})}});
document.querySelectorAll('.done').forEach(b=>b.addEventListener('click',()=>{{const k='done-'+b.dataset.id;S[k]=!S[k];save();paint();filt()}}));
let F='all';
const filt=()=>{{document.querySelectorAll('.lab').forEach(a=>{{const id=a.id;let show=F==='all'||a.dataset.t===F||(F==='top'&&TOP.includes(id))||(F==='todo'&&!S['done-'+id]);a.classList.toggle('hide',!show)}})}};
document.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>{{F=c.dataset.f;document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===c));filt()}}));
paint();
}}
</script>
</body>
</html>
'''
out = os.path.join(ROOT, 'ouroboros-lab.html')
open(out, 'w', encoding='utf-8').write(page)
print('wrote', out, len(page), 'bytes,', sum(len(L['refs']) for L in LABS), 'book links')
