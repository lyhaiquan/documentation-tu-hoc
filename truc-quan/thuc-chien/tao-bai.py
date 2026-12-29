"""Dựng trang bài MỚI từ một file nguồn gọn (markdown rút gọn + kịch bản animation + lab).

  python -X utf8 tao-bai.py nguon.txt     → bai/<phần>-<bài>-<file>.html, rồi chạy lap-khoa.py
  Dòng đầu file "khoa: he-thong" thì bài được ghi vào ../he-thong/bai/ (khóa Lập trình hệ thống và kernel).

Nguồn: vài dòng "khóa: giá trị" (id, phan, file, short, lab, title, lede), rồi các mục ===html, ===sach, ===anim,
===start, ===sol, ===worker. Trong ===html: "@1 " là mục ①…⑥, "@@ " là tiểu mục, "!! " là ô lưu ý, "?? a :: b" là gợi ý,
"|api " mở bảng API, ```ngôn_ngữ tên_file là khối code tự tô màu, [[…]] trong khối text là chữ đậm.
Có sẵn cho animation: seq(g, S, cột, {h, dy, w}) vẽ sơ đồ tuần tự, cells(g, y, tiêu_đề, ô, khóa) vẽ một hàng ô.
Trang đã dựng là bản chính: muốn sửa bài cũ thì sửa thẳng file HTML.
"""
import sys,re,html,pathlib
OUT=pathlib.Path(__file__).resolve().parent/"bai"
SACH=OUT.parents[2]/"sach"
# tên khóa, thuộc tính thêm trên <body>, thư mục assets dùng chung, tiền tố khóa lưu code lab
KHOA={'thuc-chien':('Bên dưới lớp vỏ','','../assets/','lab-'),
      'he-thong':('Lập trình hệ thống và kernel',' data-course="Lập trình hệ thống và kernel" data-seen="he-thong-da-doc" data-ten-sang="Nền bơ" data-ten-toi="Nền sô cô la"','../../thuc-chien/assets/','ht-lab-'),
      'container':('Container và Kubernetes',' data-course="Container và Kubernetes" data-seen="container-da-doc"','../../thuc-chien/assets/','ct-lab-')}
# khóa he-thong dùng bảng màu và bộ máy animation khối 3D riêng (HT.scene, xem he-thong/assets/ht-3d.js)
CSS={'he-thong':'\n<link rel="stylesheet" href="../assets/ht.css">','container':'\n<link rel="stylesheet" href="../assets/ct.css">'}
MAY={'he-thong':'../assets/ht-3d.js','container':'../assets/ct-tang.js'}  # container: sơ đồ theo tầng CT.scene
KW={'go':'func type struct return if else for range var const defer go nil error string int bool byte package import interface map chan select case switch break continue true false err',
'js':'const let var function return if else for while of in new async await try catch throw class export import true false null undefined',
'py':'def return if else elif for while in import from as with try except raise class async await None True False not and or yield lambda',
'sql':'SELECT FROM WHERE ORDER BY LIMIT OFFSET INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX UNIQUE ON CONFLICT DO NOTHING AND OR DESC ASC PRIMARY KEY NOT NULL DEFAULT RETURNING BEGIN COMMIT ROLLBACK FOR EXPLAIN ANALYZE JOIN AS IN ANY ALTER ADD COLUMN IS DISTINCT GROUP HAVING WITH LEFT REFERENCES CHECK USING',
'proto':'syntax message service rpc returns repeated optional reserved enum import package stream','yaml':'','sh':'','conf':'','graphql':'query type fragment on','c':'int char long short unsigned signed void struct union enum const static inline extern volatile return if else for while do switch case break continue goto sizeof typedef NULL size_t ssize_t pid_t include define ifdef ifndef endif',
'java':'public private static final void class new return if else for int long String import'}
CM={'go':'//','c':'//','js':'//','proto':'//','java':'//','py':'#','sql':'--','yaml':'#','sh':'#','conf':'#','graphql':'#'}
e=lambda s:html.escape(s,quote=False)
def hl(code,lang):
    if lang not in KW:
        t=e(code); return re.sub(r'\[\[(.+?)\]\]',r'<b>\1</b>',t)
    kw=set(KW[lang].split()); c=re.escape(CM[lang])
    rx=re.compile(r'(?P<c>(?:(?<=\s)|^)'+c+r'[^\n]*)|(?P<s>"(?:\\.|[^"\\\n])*"|\'(?:\\.|[^\'\\\n])*\'|`[^`]*`)|(?P<y>^[ \-]*[\w.-]+(?=:))|(?P<n>\b\d[\d_.]*\b)|(?P<w>[A-Za-z_]\w*)',re.M)
    o=[];i=0
    for m in rx.finditer(code):
        o.append(e(code[i:m.start()]));t=e(m[0]);k=m.lastgroup
        if k=='y' and lang!='yaml':
            ind=re.match(r'[ \-]*',m[0])[0]; w=m[0][len(ind):]
            t=e(ind)+(f'<span class="kw">{e(w)}</span>' if w in kw else e(w))
        elif k=='y': ind=re.match(r'[ \-]*',m[0])[0]; t=e(ind)+f'<span class="kw">{e(m[0][len(ind):])}</span>'
        elif k=='c': t=f'<span class="c">{t}</span>'
        elif k in 'sn': t=f'<span class="s">{t}</span>'
        elif m[0] in kw or (lang=='sql' and m[0].upper() in kw and m[0].isupper()): t=f'<span class="kw">{t}</span>'
        elif lang not in('sql','sh','conf','yaml') and code[m.end():m.end()+1]=='(': t=f'<span class="f">{t}</span>'
        o.append(t);i=m.end()
    return ''.join(o)+e(code[i:])
def inl(s):
    keep=[]
    def k(m): keep.append('<code>'+e(m[1])+'</code>'); return f'\x00{len(keep)-1}\x00'
    s=re.sub(r'`([^`]+)`',k,s)
    s=re.sub(r'&(?!\w+;|#)','&amp;',s); s=re.sub(r'<(?!/?(em|b|a|br|sup|sub)\b)','&lt;',s)
    s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s); s=re.sub(r'(?<!\w)_([^_]+)_(?!\w)',r'<em>\1</em>',s)
    return re.sub('\x00(\\d+)\x00',lambda m:keep[int(m[1])],s)
def md(t):
    L=t.strip('\n').split('\n');o=[];i=0
    while i<len(L):
        l=L[i]
        if not l.strip(): i+=1; continue
        if l.startswith('```'):
            m=re.match(r'```(\w*)\s*(.*)',l); j=i+1
            while L[j]!='```': j+=1
            if m[2]: o.append(f'<div class="file">{inl(m[2])}</div>')
            o.append('<pre>'+hl('\n'.join(L[i+1:j]),m[1])+'</pre>'); i=j+1; continue
        m=re.match(r'@(\d) (.+)',l)
        if m: o.append(f'\n<h2><span class="no">{"①②③④⑤⑥"[int(m[1])-1]}</span>{inl(m[2])}</h2>'); i+=1; continue
        if l.startswith('@@ '): o.append(f'<h3>{inl(l[3:])}</h3>'); i+=1; continue
        if l.startswith('!! '): o.append(f'<div class="callout">{inl(l[3:])}</div>'); i+=1; continue
        if l.startswith('?? '):
            a,b=l[3:].split(' :: '); o.append(f'<details class="hint"><summary>{inl(a)}</summary>\n<p>{inl(b)}</p></details>'); i+=1; continue
        if l.startswith('| ') or l.startswith('|api '):
            api=l.startswith('|api'); r=[]
            while i<len(L) and L[i].startswith('|'):
                r.append([c.strip().replace('\\|','|') for c in re.split(r'(?<!\\)\|',re.sub(r'^\|(api)?','',L[i]).rstrip().rstrip('|'))]); i+=1
            assert len({len(x) for x in r})==1,('bảng lệch cột',r)
            o.append(f'<table{" class=api" if api else ""}>\n<tr>'+''.join(f'<th>{inl(c)}</th>' for c in r[0])+'</tr>\n'+'\n'.join('<tr>'+''.join(f'<td>{inl(c)}</td>' for c in x)+'</tr>' for x in r[1:])+'\n</table>'); continue
        m=re.match(r'(- |\d+\. )',l)
        if m:
            tag='ul' if l[0]=='-' else 'ol'; it=[]
            while i<len(L) and re.match(r'- ' if tag=='ul' else r'\d+\. ',L[i]): it.append('<li>'+inl(re.sub(r'^(- |\d+\. )','',L[i]))+'</li>'); i+=1
            o.append(f'<{tag}>\n'+'\n'.join(it)+f'\n</{tag}>'); continue
        if l.startswith('<'): o.append(l)
        else: o.append(f'<p>{inl(l)}</p>')
        i+=1
    return '\n'.join(o)
SEQ='''/* sơ đồ tuần tự: L = các cột {x, t}; msgs = [nhãn, từ cột, tới cột, "ok"|"bad"|"", mốc giờ]; bars = [cột, từ dòng, tới dòng, màu] */
function seq(g, S, L, o) {
  const DY = o.dy || 40, Y0 = 80, w = o.w || 200, y = i => Y0 + i * DY;
  for (const [c, a, b, color] of S.bars || []) g.line([L[c].x, y(a)], [L[c].x, y(b)], { color: color || "warn", width: 12, key: "b" + c + a + b });
  L.forEach((l, i) => { g.line([l.x, 56], [l.x, o.h - 42], { dash: "4 4" }); g.box(l.x - w / 2, 12, w, 44, { title: l.t, ts: 14, center: true, state: (S.st || {})[i], key: "l" + i + (S.st || {})[i] }); });
  (S.msgs || []).forEach((m, i) => { if (!m) return;
    const [lab, a, b, st, time] = m;
    g.arrow([L[a].x, y(i)], [L[b].x, y(i) + 14], lab, { ok: st === "ok", bad: st === "bad", key: "m" + i + lab });
    if (time) g.text(L[0].x - 14, y(i) + 19, time, { anchor: "end", size: 13, weight: 700, color: st === "bad" ? "bad" : "mu", key: "t" + i + time });
  });
  if (S.v) g.text(450, o.h - 14, S.v, { anchor: "middle", size: 15, weight: 700, color: S.good ? "ok" : "bad" });
}
const T = (t, c) => [t, c];
'''
CELLS='''/* một hàng ô: arr = [[chữ, trạng thái, số ô gộp]]; ô thứ i nằm ở cột i */
const BX = i => 24 + i * 85.4, BW = 80;
function cells(g, y, title, arr, key) {
  if (title) g.text(24, y - 12, title, { size: 14, weight: 700 });
  (arr || []).forEach((c, i) => c && g.box(BX(i), y, BW * (c[2] || 1) + 5.4 * ((c[2] || 1) - 1), 46, { title: c[0], state: c[1], mono: true, center: true, ts: 14, key: key + i + c[0] }));
}
'''
bt=lambda s:s.strip('\n').replace('\\','\\\\').replace('`','\\`').replace('${','\\${')+'\n'
def build(p):
    src=pathlib.Path(p).read_text(encoding='utf8')
    head,*rest=re.split(r'^===(\w+)\n',src,flags=re.M); M=dict(l.split(': ',1) for l in head.strip().split('\n')); X=dict(zip(rest[::2],rest[1::2]))
    khoa=M.get('khoa','thuc-chien'); TEN,ATTR,AS,LK=KHOA[khoa]; out_dir=OUT.parents[1]/khoa/'bai'
    pn,bn=M['id'].split('.'); body=md(X['html'])
    if khoa=='container':  # nhãn ba bậc trên mục ①…④, đúng bảng đầu DAN-KHOA.md
        for no,bac in zip('①②③④',('Cơ bản','Cơ bản','Nâng cao','Đào sâu')): body=re.sub(rf'(<h2><span class="no">{no}</span>.*?)</h2>',rf'\1 <span class="bac">{bac}</span></h2>',body)
    bk=[]
    for l in X['sach'].strip().split('\n'):
        f,pg,lab,why=[c.strip() for c in l.split('|')]
        assert (SACH/f).exists(),f
        vi=next((v for v in [f[:-4]+'.vi.mono.pdf','Designing Data-Intensive Applications - ban tieng Viet.pdf' if 'Kleppmann' in f else ''] if v and (SACH/v).exists()),None)
        bk.append(f'<li><a class="book" data-file="{f}" data-page="{pg}"'+(f' data-vi="{vi}"' if vi else '')+f'>{inl(lab)}</a><span class="why">{inl(why)}</span></li>')
    nt=len(re.findall(r'\{ name: "[^"]*", desc:',X['worker'])); slug=M['file']
    anim=X['anim']
    out=f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{M['id']} {e(M['short'])} · {TEN}</title>
<link rel="stylesheet" href="{AS}tc.css">{CSS.get(khoa,'')}
</head>
<body data-theme="toi" data-root="../" data-lesson="{M['id']}"{ATTR}>
<main>
<div class="crumb">Phần {pn} · {M['phan']} · Bài {bn}</div>
<h1>{inl(M['title'])}</h1>
<p class="lede">{inl(M['lede'])}</p>
<ul class="toc"><li>① Vấn đề</li><li>② Giải pháp ban đầu</li><li>③ Giải pháp nâng cao</li><li>④ Cơ chế chi tiết</li><li>⑤ Lab</li><li>⑥ Code</li></ul>
{body}

<h2><span class="no">📚</span>Đọc sâu</h2>
<ul class="books">
{chr(10).join(bk)}
</ul>
</main>

<script src="../assets/khoa.js"></script>
<script src="{AS}tc-core.js"></script>
<script src="{MAY.get(khoa,AS+'tc-steps.js')}"></script>
<script src="{AS}tc-lab.js"></script>
<script>
/* ---------- animation ---------- */
{SEQ if 'seq(' in anim else 'const T = (t, c) => [t, c];'+chr(10)}{CELLS if 'cells(' in anim and 'function cells' not in anim else ''}{anim.strip(chr(10))}
</script>

<script>
/* ---------- LAB ---------- */
const LAB_START = `{bt(X['start'])}`;
const LAB_SOL = `{bt(X['sol'])}`;
TC.mountLab({{
  el: "#ide", key: "{LK}{pn}-{bn}", file: "{M['lab']}", ntests: {nt}, start: LAB_START, solution: LAB_SOL,
  worker: function () {{
{X['worker'].strip(chr(10))}
  }},
}});
</script>
</body>
</html>
'''
    assert '<div id="demo"></div>' in out and '<div id="ide"></div>' in out
    (out_dir/f'{pn}-{bn}-{slug}.html').write_text(out,encoding='utf8'); print(f'{pn}-{bn}-{slug}.html',nt,'bài kiểm',len(out)//1024,'KB')
for p in sys.argv[1:]: build(p)
