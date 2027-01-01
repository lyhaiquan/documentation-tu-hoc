import re,html
K='D:/Temp/claude/s/808512082245/scratchpad/'
css=re.search(r'<style>(.*?)</style>',open(K+'kafka/trang.html',encoding='utf8').read(),re.S)[1]
css+='''.nhip{min-height:80vh}.noi.a{color:var(--chu2)!important}.noi.b{color:var(--do)!important}.noi.c{color:var(--xanh)!important}
.sodo{display:flex;flex-wrap:wrap;gap:10px 30px;margin:4px 0 16px}.sodo div{font-size:15px;color:var(--chu2)}.sodo b{display:block;font:600 clamp(24px,2.3vw,32px)/1.25 var(--tieu);color:var(--chu)}.b+h2+p+.sodo b{color:var(--do)}.c+h2+p+.sodo b{color:var(--xanh)}
.k{fill:var(--hop);stroke:var(--chu);stroke-width:4;stroke-linejoin:round}.n{fill:none;stroke:var(--chu);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.n2{fill:var(--hop2);stroke-width:3}.n3{fill:none;stroke:var(--chu2);stroke-width:1.6}.d{fill:var(--coban);stroke:none}.vg{stroke:var(--xanh)}.mo2{opacity:.45}
.hao{fill:var(--msg);opacity:0;fill-opacity:.3}.ten{font-weight:600}.day{fill:none;stroke:var(--chu2);stroke-width:4;stroke-linejoin:round}.day.b{stroke:var(--xanh);stroke-dasharray:4 11;stroke-linecap:round}.day.t,.day.x{stroke:var(--do)}.day.x{stroke-dasharray:14 10}.vung{fill:none;stroke-width:3;stroke-dasharray:12 10}.vt{font-weight:600}
.loi{fill:var(--do)}svg .loi{fill:var(--do)}.loi2{stroke:var(--nen);stroke-width:6;stroke-linecap:round}.cham *{stroke:var(--nen);stroke-width:3;fill:var(--msg)}.cham.g *{fill:var(--xanh)}.cham.t *,.cham.x *{fill:var(--do)}.cham .v{fill:var(--nen);stroke:none}
#kyhieu{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:22px 14px;margin-top:20px}#kyhieu div{text-align:center;font-size:14px;line-height:1.35;color:var(--chu2)}#kyhieu svg{display:block;width:66px;height:64px;margin:0 auto 8px}
.daydo{display:flex;flex-wrap:wrap;gap:10px 30px;margin-top:26px;font-size:15px;color:var(--chu2)}.daydo span{display:flex;align-items:center;gap:10px}.daydo svg{width:54px;height:16px}
.rong{max-width:1500px;margin:0 auto;padding:0 20px;overflow-x:auto}#to{display:block;width:100%;min-width:1060px;background:var(--san);border-radius:18px;--k:1}#to .nut{cursor:pointer;outline:none}#to .nut:hover .hao,#to .nut:focus-visible .hao{opacity:1!important}#to .nut *{pointer-events:all}
@media(max-width:1000px){.nhip{min-height:56vh}}
'''
art=''
for d in open(K+'stripe/bai.txt',encoding='utf8').read().strip().split('\n'):
    o,l,k,h,p1,so,p2=d.split('|'); s=''
    if so: s='<div class="sodo">'+''.join('<div><b>%s</b>%s</div>'%tuple(reversed(x.split('~'))) for x in so.split(';'))+'</div>'
    art+=f'<article class="nhip" data-o="{o}"><div class="noi {l}">{k}</div><h2>{h}</h2><p>{p1}</p>{s}<p>{p2}</p></article>\n'
dau='''<!DOCTYPE html>
<html lang="vi" data-mau="toi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stripe: dựng từ viên gạch đầu tiên</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>'''+css+'''</style></head><body>
<header class="dau"><div class="thanh"><span>Mổ xẻ hệ thống lớn · bài thử 2</span><button id="mau">Nền sáng</button></div>
<h1>Stripe: dựng từ viên gạch đầu tiên</h1><p>Mười bài toán, theo đúng một nhịp: cách làm cũ là gì, áp vào Stripe thì gãy ở đâu, họ giải ra sao. Mỗi lời giải thêm một khối vào bản vẽ, tới khi thành một hệ thống thanh toán hoàn chỉnh.</p>
<div id="kyhieu"></div>
<div class="daydo"><span><svg viewBox="0 0 54 16"><path class="day d" d="M2 8H52"/></svg>gọi rồi chờ trả lời</span><span><svg viewBox="0 0 54 16"><path class="day b" d="M4 8H52"/></svg>gửi đi, không chờ</span><span><svg viewBox="0 0 54 16"><path class="day t" d="M2 8H52"/></svg>số thẻ thật đi qua</span></div></header>
<main><section class="hanh" aria-label="Dựng dần hệ thống"><div class="san"><div class="hud"><span>Đang xem: <b id="o"></b></span><span id="dem"></span></div><svg id="s" role="img" aria-label="Bản vẽ hệ thống lớn dần theo từng bài toán"></svg>
<div class="lai"><button id="lui" aria-label="Nhịp trước">‹</button><button id="toi" aria-label="Nhịp sau">›</button><i></i><button id="chay">Tự chạy</button></div></div><div class="ke">
'''
ra=dau+art+'</div></section>\n'+open(K+'stripe/cuoi.html',encoding='utf8').read()+'</main>\n<footer class="chan">Bài thử cho khóa "Mổ xẻ hệ thống lớn". Không phải tài liệu chính thức của Stripe.</footer>\n<script>\n'+open(K+'stripe/may.js',encoding='utf8').read()+'</script></body></html>\n'
open('D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/ben-trong/mau-stripe.html','w',encoding='utf8',newline='\n').write(ra); print(len(ra), art.count('<article'))
