package main

// pageTmpl là khung trang. Dữ liệu chèn vào bằng strings.Replacer ở render.
const pageTmpl = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DataGrip clone: tra sách và sơ đồ</title>
<meta name="claude:search" content="Trang tra cứu cho khung dự án database client kiểu DataGrip (engine Go, app Rust, pool C): mỗi hàm còn để trống được nối với sách, chương, mục và ý chính cần đọc. Có ô tìm kiếm, xem theo phần hoặc theo sách, cùng sơ đồ trạng thái, sơ đồ luồng và thiết kế cơ sở dữ liệu vẽ bằng Mermaid. Giống một mục lục tham khảo kiểu bảng tra cho đồ án database client.">
<!-- Tệp này do "make docs" trong dbclient/engine sinh ra. Đừng sửa tay: sửa dòng "Đọc:" trong .go, .rs, .c hoặc docs/*.md rồi sinh lại. -->
<style>
:root{color-scheme:light dark;--bg:light-dark(#fbfaf7,#161616);--fg:light-dark(#1d1d1b,#e8e6e1);--muted:light-dark(#6b6a64,#9a978f);--line:light-dark(#e4e1d8,#2e2d2a);--card:light-dark(#fff,#1e1e1d);--acc:light-dark(#2f5d8a,#8ab4dd);--tag:light-dark(#eef2f6,#243040);--warn:light-dark(#9a5b00,#e0a84f)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{min-width:0}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:14px 20px}
h1{font-size:19px;margin:0 0 8px}
.bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
input[type=search]{flex:1;min-width:220px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font-size:15px}
.tabs button{border:1px solid var(--line);background:var(--card);color:var(--fg);padding:7px 12px;border-radius:8px;cursor:pointer;font-size:14px}
.tabs button.on{background:var(--acc);color:var(--bg);border-color:var(--acc)}
main{max-width:1100px;margin:0 auto;padding:16px 20px 60px}
.muted{color:var(--muted)}
h2{font-size:17px;margin:28px 0 8px;padding-bottom:4px;border-bottom:1px solid var(--line)}
h3{font-size:15px;margin:18px 0 6px}
h4,h5{font-size:14px;margin:14px 0 4px}
.fn{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:8px 0}
.fn .head{display:flex;gap:8px;flex-wrap:wrap;align-items:baseline}
.fn .name{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600}
.fn .name a{color:var(--acc);text-decoration:none}
.fn .desc{margin:2px 0 6px;color:var(--muted);font-size:14px}
.ref{display:grid;grid-template-columns:minmax(150px,230px) 1fr;gap:4px 12px;padding:5px 0;border-top:1px dashed var(--line);font-size:14px}
.ref:first-of-type{border-top:0}
.book{font-weight:600}
.where{display:block;font-weight:400;color:var(--muted)}
.unsure{color:var(--warn);font-size:12px;margin-left:6px}
.pill{background:var(--tag);border-radius:999px;padding:1px 8px;font-size:12px}
.legend{columns:2 320px;font-size:14px}
.legend div{break-inside:avoid;padding:2px 0}
a{color:var(--acc)}
mark{background:#ffe58a;color:#000}
.dia{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;margin:10px 0}
pre{white-space:pre;overflow-x:auto;font-size:13px}
pre.mermaid{margin:0}
details.diafile{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 14px;margin:10px 0}
details.diafile summary{cursor:pointer;font-weight:600}
table{border-collapse:collapse;margin:8px 0;font-size:14px}
th,td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}
blockquote{margin:8px 0;padding:6px 12px;border-left:3px solid var(--warn);color:var(--muted)}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px}
@media (max-width:640px){.ref{grid-template-columns:1fr}}
</style>
</head>
<body>
<header>
<h1>DataGrip clone (dbclient) · hàm nào đọc sách nào</h1>
<div class="bar">
<input id="q" type="search" placeholder="Tìm hàm, tệp, sách, chương hay ý chính… (ví dụ: SCRAM, §54.2.3, epoll, Rust)">
<div class="tabs"><button data-v="part" class="on">Theo phần</button><button data-v="book">Theo sách</button><button data-v="dia">Sơ đồ và CSDL</button></div>
</div>
<div id="count" class="muted" style="font-size:13px;margin-top:6px"></div>
</header>
<main>
<div id="out"></div>
<section id="dia" hidden>
<p class="muted">Các sơ đồ lấy từ docs/*.md. Có mạng thì Mermaid vẽ thành hình; không có mạng thì hiện mã nguồn sơ đồ.</p>
{{DIAGRAMS}}
</section>
</main>
<script id="data" type="application/json">{{DATA}}</script>
<script>
const FNS = JSON.parse(document.getElementById('data').textContent);
const PARTS = {{PARTS}}, NAMES = {{NAMES}}, BLOB = "{{BLOB}}";
let view = 'part';
const LOCAL = location.protocol === 'file:';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
const match = (h, q) => words(q).every(w => h.includes(w));
function hl(s, q){ s = esc(s); const ws = words(q); if(!ws.length) return s;
  return s.replace(new RegExp('('+ws.map(w=>esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi'),'<mark>$1</mark>'); }
function hay(f){ return [f.name,f.file,f.pkg,f.desc,f.who].concat(f.refs.flatMap(r=>[r.book,r.where,r.idea])).join(' ').toLowerCase(); }
FNS.forEach(f => f._h = hay(f));
function refHTML(r, q){
  return '<div class="ref"><div class="book">'+hl(r.book,q)+'<span class="where">'+hl(r.where,q)+'</span></div><div>'+hl(r.idea,q)+
    (r.unsure?'<span class="unsure">cần kiểm lại</span>':'')+'</div></div>';
}
function fnHTML(f, q, only){
  const refs = only ? f.refs.filter(only) : f.refs;
  return '<div class="fn"><div class="head"><span class="name"><a href="'+BLOB+f.file+'#L'+f.line+'" target="_blank" rel="noopener">'+hl(f.name,q)+'</a></span>'+
    '<span class="pill">'+(f.who==='Rust'?'bạn (Rust)':'Quân')+'</span><span class="muted" style="font-size:13px">'+hl(f.file,q)+':'+f.line+(LOCAL?' · <a href="../'+f.file+'">mở tệp</a>':'')+'</span></div>'+
    (f.desc?'<div class="desc">'+hl(f.desc,q)+'</div>':'')+refs.map(r=>refHTML(r,q)).join('')+'</div>';
}
function draw(){
  const q = document.getElementById('q').value.trim();
  const out = document.getElementById('out');
  document.getElementById('dia').hidden = view !== 'dia';
  out.hidden = view === 'dia';
  if (view === 'dia') { document.getElementById('count').textContent = ''; return; }
  const hit = FNS.filter(f => match(f._h, q));
  const nref = hit.reduce((n,f)=>n+f.refs.length,0);
  document.getElementById('count').textContent = hit.length+' / '+FNS.length+' mục · '+nref+' dòng trích sách';
  let h = '';
  if (view === 'part') {
    const order = PARTS.concat([...new Set(FNS.map(f=>f.part))].filter(p=>!PARTS.includes(p)));
    for (const p of order) {
      const fs = hit.filter(f=>f.part===p); if(!fs.length) continue;
      h += '<h2>'+esc(NAMES[p]||p)+' <span class="pill">'+fs.length+' hàm</span></h2>';
      let pkg = '';
      for (const f of fs){ if(f.pkg!==pkg){ pkg=f.pkg; h+='<h3>'+esc(pkg)+'/</h3>'; } h += fnHTML(f,q); }
    }
  } else {
    const books = {};
    for (const f of FNS) for (const r of f.refs) (books[r.book] ||= []).push(f);
    const names = Object.keys(books).sort((a,b)=>books[b].length-books[a].length || a.localeCompare(b));
    h += '<h2>Danh mục nguồn</h2><div class="legend">'+names.map(b=>'<div>'+esc(b)+' <span class="pill">'+books[b].length+'</span>'+
      (/^(Bài báo|Tài liệu ngoài kho)/.test(b)?' <span class="muted">· không có trong sach/</span>':'')+'</div>').join('')+'</div>';
    for (const b of names) {
      const fs = [...new Set(books[b])].filter(f => match(f._h, q));
      if (!fs.length) continue;
      h += '<h2>'+hl(b,q)+' <span class="pill">'+fs.length+' hàm</span></h2>';
      for (const f of fs) h += fnHTML(f,q,r=>r.book===b);
    }
  }
  out.innerHTML = h || '<p class="muted">Không có mục nào khớp.</p>';
}
document.getElementById('q').addEventListener('input', draw);
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on', x===b));
  view = b.dataset.v; draw(); if (view==='dia') drawMermaid();
});
let mermaidDone = false;
function dark(){ const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
async function drawMermaid(){
  if (mermaidDone) return; mermaidDone = true;
  try {
    const m = (await import('https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs')).default;
    m.initialize({startOnLoad:false, securityLevel:'strict', theme: dark() ? 'dark' : 'default'});
    document.querySelectorAll('details.diafile').forEach(d => d.open = true);
    await m.run({querySelector:'pre.mermaid'});
  } catch (e) { console.warn('Không tải được Mermaid, hiện mã nguồn sơ đồ:', e); }
}
if (location.hash === '#so-do') document.querySelector('[data-v=dia]').click(); else draw();
</script>
</body>
</html>
`
