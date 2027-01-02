# -*- coding: utf-8 -*-
"""Sinh khoa-hoc-linux.html từ dữ liệu các phần (p1_*.py … p5_*.py).

Định dạng mỗi bài (tham khảo cấu trúc của Red Hat RH124/RH134, Linux Foundation LFS101,
Linux Kernel Labs, Bootlin và Linux Upskill Challenge):
  noi   nối từ bài trước          mt   mục tiêu (sau bài này bạn làm được)
  doc   phần đọc (sách, trang)     kt   kiến thức cốt lõi theo mục, mỗi ý kèm trang sách
  hd    bài tập có hướng dẫn       lab  lab tự làm (các bước) + dat (tiêu chí đạt)
  hoi   kiểm tra nhanh (có đáp án) tk   tài liệu tham khảo ngoài
  sau   dẫn sang bài sau           gio  thời gian ước lượng (giờ)
Trích trang trong kt viết dạng chuỗi "TLCL 121" hoặc "TLCL 121; ADV 40".
Chạy: python build_khoa.py  (ghi ../khoa-hoc-linux.html)

Tiến độ người học lưu trong localStorage theo id bài (khl:<id>): KHÔNG đổi số id bài đã có;
thêm bài mới thì dùng id mới (vd 3.27 hoặc 3.10a), không chèn rồi đánh số lại.
Sau khi thêm bản dịch vào vi-links.js, chạy lại script để ô “Trích trang mở bản” nhận sách mới.
"""
import sys, os, re, json, html, importlib
from urllib.parse import quote
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
TOC = json.load(open(os.path.join(ROOT, 'nguon-giao-an', 'toc.json'), encoding='utf-8'))

BOOKS = {  # mã: (tên đầy đủ, tác giả, năm)
    'TLCL': ('The Linux Command Line, 7th Internet Ed', 'William Shotts', '2026'),
    'ADV': ('Adventures with the Linux Command Line', 'William Shotts', '2021'),
    'HLW': ('How Linux Works, 3rd Ed', 'Brian Ward', '2021'),
    'TLPI': ('The Linux Programming Interface', 'Michael Kerrisk', '2010'),
    'LKD': ('Linux Kernel Development, 3rd Ed', 'Robert Love', '2010'),
    'LKP': ('Linux Kernel Programming, 2nd Ed', 'Kaiwan N. Billimoria', '2024'),
    'LKP2': ('Linux Kernel Programming Part 2: Char Device Drivers and Kernel Synchronization', 'Kaiwan N. Billimoria', '2021'),
    'SP': ('Systems Performance: Enterprise and the Cloud, 2nd Ed', 'Brendan Gregg', '2020'),
}
PARTS = ['p1_dung', 'p2_vanhanh', 'p3_laptrinh', 'p4_kernel', 'p5_hieunang']
COLORS = ['#1b6b4a', '#2e6f8e', '#7a3fb5', '#b4530a', '#8c2f1f']
REFS = [  # các khoá đã tham khảo để dựng định dạng
    ('Linux Foundation — Introduction to Linux (LFS101)', 'https://training.linuxfoundation.org/training/introduction-to-linux/'),
    ('Red Hat — System Administration I (RH124)', 'https://www.redhat.com/en/services/training/rh124-red-hat-system-administration-i'),
    ('Red Hat — System Administration II (RH134)', 'https://www.redhat.com/en/services/training/rh134-red-hat-system-administration-ii'),
    ('Linux Kernel Teaching (Linux Kernel Labs, ĐH Bách khoa Bucharest)', 'https://linux-kernel-labs.github.io/'),
    ('Bootlin — Linux kernel driver development training', 'https://bootlin.com/training/kernel/'),
    ('Linux Upskill Challenge', 'https://linuxupskillchallenge.org/'),
]

err = []


def esc(s):
    return html.escape(s, quote=True)


def md(s):
    s = esc(s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    return re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', s)


def href(code, page=None):
    rel = 'sach/' + TOC[code]['path'].split('/')[-1]
    h = '/'.join(quote(p, safe='') for p in rel.split('/'))
    return h + ('#page=%d' % page if page else '')


def check_page(code, p, where):
    if code not in TOC:
        err.append('%s: sách %s không có trong toc' % (where, code)); return False
    if not (1 <= p <= TOC[code]['pages']):
        err.append('%s: %s tr.%d ngoài 1..%d' % (where, code, p, TOC[code]['pages'])); return False
    return True


VIJS = open(os.path.join(ROOT, 'vi-links.js'), encoding='utf-8').read()


def vi_attrs(code):
    """data-mono/data-dual cho trích trang nếu sách đã có bản dịch (đọc vi-links.js)."""
    fn = TOC[code]['path'].split('/')[-1]
    i = VIJS.find('"%s"' % fn)
    if i < 0:
        return ''
    blk = VIJS[i:VIJS.find('}', i)]
    if 'map:' in blk:  # bản dịch một phần có ánh xạ trang: không đổi link trích trang
        return ''
    mono = re.search(r'mono:\s*"([^"]+)"', blk)
    dual = re.search(r'dual:\s*"([^"]+)"', blk)
    mx = re.search(r'max:\s*(\d+)', blk)
    q = lambda r: '/'.join(quote(x, safe='') for x in r.split('/'))
    out = ''
    if mono:
        out += ' data-mono="%s"' % q(mono.group(1))
    if dual:
        out += ' data-dual="%s"' % q(dual.group(1))
    if mx:
        out += ' data-max="%s"' % mx.group(1)
    return out


warn = []
CUR_DOC = {}


def refs(s, where):
    out = []
    for part in [x.strip() for x in s.split(';') if x.strip()]:
        m = re.fullmatch(r'([A-Z0-9]+)\s+(\d+)(?:\s*[-–]\s*(\d+))?', part)
        if not m:
            err.append('%s: trích dẫn lạ "%s"' % (where, part)); continue
        code, p = m.group(1), int(m.group(2))
        rg = CUR_DOC.get(code, [])
        if rg and not any(a <= p <= b for a, b in rg):
            warn.append('%s: %s tr.%d ngoài phần đọc %s' % (where, code, p, rg))
        if check_page(code, p, where):
            lab = '%s tr.%d' % (code, p) + ('–%s' % m.group(3) if m.group(3) else '')
            out.append('<a class="ref" data-vi="1" data-p="%d"%s href="%s" target="_blank" rel="noopener">%s</a>' % (p, vi_attrs(code), href(code, p), lab))
    return ' '.join(out)


def lesson_html(L, color, idx_in_part):
    w = 'Bài ' + L['id']
    for k in ['t', 'noi', 'mt', 'doc', 'kt', 'hd', 'lab', 'dat', 'hoi', 'sau']:
        if not L.get(k):
            err.append('%s thiếu %s' % (w, k))
    h = ['<details class="lesson" id="b-%s"><summary><input type="checkbox" class="done" data-id="%s" aria-label="Đã xong bài %s">'
         '<span class="lid" style="background:%s">%s</span><span class="lt">%s</span><span class="gio">~%s giờ</span></summary>'
         % (L['id'], L['id'], L['id'], color, L['id'], md(L['t']), L.get('gio', '3–4'))]
    h.append('<div class="lb">')
    h.append('<p class="noi"><b>Nối từ bài trước.</b> %s</p>' % md(L['noi']))
    h.append('<h4>Mục tiêu</h4><p class="sm">Sau bài này bạn có thể:</p><ul>%s</ul>' % ''.join('<li>%s</li>' % md(x) for x in L['mt']))
    rows = []
    for code, lab, p1, p2 in L['doc']:
        check_page(code, p1, w); check_page(code, p2, w)
        if p2 < p1:
            err.append('%s: khoảng trang ngược %s %d–%d' % (w, code, p1, p2))
        rows.append('<li><a class="book" href="%s" target="_blank" rel="noopener">%s</a> %s <span class="pg">tr.%d–%d (%d trang)</span></li>'
                    % (href(code, p1), code, md(lab), p1, p2, p2 - p1 + 1))
    h.append('<h4>Đọc</h4><ul class="doc">%s</ul>' % ''.join(rows))
    CUR_DOC.clear()
    for code, _, p1, p2 in L['doc']:
        CUR_DOC.setdefault(code, []).append((p1, p2))
    h.append('<h4>Kiến thức cốt lõi</h4>')
    for sec, items in L['kt']:
        h.append('<div class="kt"><h5>%s</h5><ul>' % md(sec))
        for it in items:
            txt, r = it if isinstance(it, tuple) else (it, '')
            h.append('<li>%s %s</li>' % (md(txt), refs(r, w) if r else ''))
        h.append('</ul></div>')
    h.append('<h4>Bài tập có hướng dẫn</h4><ol class="hd">%s</ol>' % ''.join('<li>%s</li>' % md(x) for x in L['hd']))
    lab = L['lab']
    if isinstance(lab, dict):
        h.append('<h4>Lab: %s</h4>' % md(lab['ten']))
        if lab.get('bt'):
            h.append('<p>%s</p>' % md(lab['bt']))
        h.append('<ol class="labs">%s</ol>' % ''.join('<li>%s</li>' % md(x) for x in lab['buoc']))
    else:
        h.append('<h4>Lab</h4><p>%s</p>' % md(lab))
    h.append('<div class="dat"><b>Đạt khi</b><ul>%s</ul></div>' % ''.join('<li>%s</li>' % md(x) for x in L['dat']))
    h.append('<h4>Kiểm tra nhanh</h4><ol class="hoi">')
    for q, a in L['hoi']:
        h.append('<li>%s<details class="da"><summary>Xem đáp án</summary><p>%s</p></details></li>' % (md(q), md(a)))
    h.append('</ol>')
    if L.get('mr'):
        h.append('<h4>Mở rộng (không bắt buộc)</h4><ul>%s</ul>' % ''.join('<li>%s</li>' % md(x) for x in L['mr']))
    if L.get('tk'):
        h.append('<h4>Tài liệu tham khảo</h4><ul class="tk">%s</ul>' % ''.join(
            '<li><a href="%s" target="_blank" rel="noopener">%s</a></li>' % (esc(u), md(t)) for t, u in L['tk']))
    h.append('<p class="sau"><b>Dẫn sang bài sau.</b> %s</p>' % md(L['sau']))
    h.append('</div></details>')
    return '\n'.join(h)


def main():
    parts = []
    for i, name in enumerate(PARTS):
        try:
            m = importlib.import_module(name)
        except ModuleNotFoundError:
            continue
        parts.append((i, m.PART, m.LESSONS))
    seen = set()
    body, nav = [], []
    nles = npg = 0
    for i, P, LS in parts:
        color = COLORS[i]
        nav.append('<a href="#phan-%d" style="border-color:%s">Phần %d · %s <span class="np" data-part="%d"></span></a>' % (P['so'], color, P['so'], esc(P['ten']), P['so']))
        b = ['<section class="part" id="phan-%d" style="--c:%s">' % (P['so'], color)]
        b.append('<h2>Phần %d — %s</h2>' % (P['so'], esc(P['ten'])))
        b.append('<p>%s</p>' % md(P['gioi_thieu']))
        b.append('<p><b>Đầu vào:</b> %s</p>' % md(P['dau_vao']))
        b.append('<p><b>Sách:</b> %s</p>' % ', '.join('<a href="%s" target="_blank" rel="noopener">%s</a>' % (href(c), esc(BOOKS[c][0])) for c in P['sach']))
        D = P['du_an']
        b.append('<div class="proj"><h3>Dự án xuyên suốt: %s</h3><p>%s</p><b>Đạt khi</b><ul>%s</ul></div>'
                 % (md(D['ten']), md(D['mo_ta']), ''.join('<li>%s</li>' % md(x) for x in D['dat'])))
        for k, L in enumerate(LS):
            if L['id'] in seen:
                err.append('Trùng id bài %s' % L['id'])
            seen.add(L['id'])
            nles += 1
            npg += sum(p2 - p1 + 1 for _, _, p1, p2 in L['doc'])
            b.append(lesson_html(L, color, k))
        b.append('</section>')
        body.append('\n'.join(b))
    books = ''.join('<tr><td><a href="%s" target="_blank" rel="noopener">%s</a></td><td>%s</td><td>%s</td><td>%d</td></tr>'
                    % (href(c), esc(t), esc(a), y, TOC[c]['pages']) for c, (t, a, y) in BOOKS.items() if c in TOC)
    out = TEMPLATE.replace('__NAV__', '\n'.join(nav)).replace('__BODY__', '\n'.join(body)).replace('__BOOKS__', books)
    out = out.replace('__REFS__', ''.join('<li><a href="%s" target="_blank" rel="noopener">%s</a></li>' % (u, esc(t)) for t, u in REFS))
    out = out.replace('__NL__', str(nles)).replace('__NP__', str(npg))
    p = os.path.join(ROOT, 'khoa-hoc-linux.html')
    open(p, 'w', encoding='utf-8', newline='\n').write(out)
    print('wrote', p, len(out), 'bytes;', nles, 'bài;', npg, 'trang đọc;', len(parts), 'phần')
    print('--- WARN', len(warn))
    for w in warn:
        print(' ', w)
    print('--- ERR', len(err))
    for e in err:
        print(' ', e)
    sys.exit(1 if err else 0)


TEMPLATE = r'''<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Khoá học Linux — từ dòng lệnh tới kernel</title>
<style>
:root{--bg:#fbfaf7;--fg:#1d1d1f;--mut:#5f5f66;--card:#fff;--line:#e3e0d8;--code:#f1eee6;--acc:#1b6b4a}
@media (prefers-color-scheme:dark){:root{--bg:#141416;--fg:#e8e6e1;--mut:#a3a19b;--card:#1d1d21;--line:#33323a;--code:#2a2930;--acc:#5fcf9f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.wrap{max-width:980px;margin:0 auto;padding:24px 18px 80px}
h1{font-size:30px;margin:8px 0 4px}h2{margin:36px 0 8px;padding-top:8px;border-top:3px solid var(--c,var(--acc))}
h4{margin:18px 0 6px;font-size:15px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}h5{margin:10px 0 4px;font-size:15px}
.sub{color:var(--mut)}code{background:var(--code);padding:1px 5px;border-radius:4px;font-size:.9em;word-break:break-word}
a{color:var(--acc)}.box{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 18px;margin:14px 0}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;font-size:14px}
nav.parts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}nav.parts a{border:2px solid;border-radius:20px;padding:4px 12px;text-decoration:none;color:var(--fg);font-size:14px}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:center}
.bar .tr{flex:1;height:8px;background:var(--line);border-radius:4px;overflow:hidden}.bar .tr i{display:block;height:100%;background:var(--acc);width:0}
.proj{background:var(--card);border-left:5px solid var(--c);border-radius:8px;padding:10px 16px;margin:12px 0}
.lesson{background:var(--card);border:1px solid var(--line);border-radius:10px;margin:10px 0}
.lesson>summary{cursor:pointer;padding:10px 14px;display:flex;gap:10px;align-items:center;list-style:none}
.lesson>summary::-webkit-details-marker{display:none}.lid{color:#fff;border-radius:6px;padding:1px 8px;font-weight:600;font-size:14px}
.lt{flex:1;font-weight:600}.gio{color:var(--mut);font-size:13px;white-space:nowrap}.lb{padding:0 18px 14px}
.noi,.sau{background:var(--code);border-radius:8px;padding:8px 12px}.kt{border-left:3px solid var(--c);padding-left:12px;margin:8px 0}
.ref{font-size:12px;border:1px solid var(--line);border-radius:10px;padding:0 6px;text-decoration:none;white-space:nowrap;margin-left:2px}
.pg{color:var(--mut);font-size:13px}.ref.vi{border-color:var(--acc)}.lang{font-size:13px;color:var(--mut);white-space:nowrap}.dat{background:var(--code);border-radius:8px;padding:8px 12px;margin:10px 0}
.da summary{cursor:pointer;color:var(--acc);font-size:14px}.sm{margin:0;color:var(--mut);font-size:14px}
.done{width:18px;height:18px}.lesson.ok .lt{text-decoration:line-through;color:var(--mut)}
</style></head><body><div class="wrap">
<h1>Khoá học Linux — từ dòng lệnh tới kernel</h1>
<p class="sub">__NL__ bài trong 5 phần, khoảng __NP__ trang đọc từ 8 cuốn sách trong kho. Mỗi bài: nối từ bài trước → mục tiêu → đọc (trang cụ thể) → kiến thức cốt lõi có trích trang → bài tập có hướng dẫn → lab có tiêu chí đạt → kiểm tra nhanh → dẫn sang bài sau. Mỗi phần có một dự án lớn dần qua từng bài.</p>
<div class="bar"><span id="cnt">0/__NL__</span><div class="tr"><i id="prog"></i></div><label class="lang">Trích trang mở bản <select id="lang"><option value="goc">gốc</option><option value="mono">tiếng Việt</option><option value="dual">song ngữ</option></select></label><button id="reset" type="button">Xoá tiến độ</button></div>
<nav class="parts">__NAV__</nav>
<div class="box"><h3>Cách học khoá này</h3>
<ul><li><b>Thứ tự:</b> Phần 1 dùng Linux → Phần 2 vận hành hệ thống → Phần 3 lập trình hệ thống → Phần 4 kernel (lý thuyết rồi thực hành) → Phần 5 hiệu năng. Mỗi phần dùng lại kết quả của phần trước: dịch vụ ở Phần 2, daemon C ở Phần 3, module kernel ở Phần 4 đều được đo ở Phần 5.</li>
<li><b>Một bài</b> thường mất một tới hai buổi: đọc trước, làm bài tập có hướng dẫn trong lúc đọc, lab làm sau cùng và chỉ đánh dấu xong khi đạt mọi tiêu chí.</li>
<li><b>Trích trang</b> (vd <span class="ref">TLCL tr.121</span>) mở thẳng trang sách. Mọi số trang trong khoá là <b>số trang của file PDF</b> trong thư mục sach/ (ô trang của trình xem PDF), không phải số in trên trang giấy — ví dụ How Linux Works lệch 24 trang. Ở mục Đọc, sách có bản tiếng Việt có thêm nút VI / Song ngữ; với trích trang trong bài, chọn bản cần mở ở ô “Trích trang mở bản” phía trên (bản dịch trùng số trang với bản gốc; sách chưa dịch thì vẫn mở bản gốc).</li>
<li><b>Máy thực hành:</b> Phần 1 làm trên máy bạn. Từ Phần 2 trở đi làm trong máy ảo KVM, không làm trên máy thật: nhiều bài cố ý làm hỏng hệ thống để học cách sửa.</li>
<li><b>Kiểm tra nhanh:</b> trả lời trước rồi mới mở đáp án.</li></ul>
<p class="sm">Định dạng bài học tham khảo từ:</p><ul>__REFS__</ul></div>
<div class="box"><h3>Sách dùng trong khoá</h3><table><tr><th>Sách</th><th>Tác giả</th><th>Năm</th><th>Trang</th></tr>__BOOKS__</table></div>
__BODY__
</div>
<script src="vi-links.js"></script>
<script>
(function(){var K='khl:',boxes=[].slice.call(document.querySelectorAll('.done')),N=boxes.length;
function upd(){var n=0,per={};boxes.forEach(function(b){var ok=localStorage.getItem(K+b.dataset.id)==='1';b.checked=ok;b.closest('.lesson').classList.toggle('ok',ok);if(ok)n++;var p=b.dataset.id.split('.')[0];per[p]=per[p]||[0,0];per[p][1]++;if(ok)per[p][0]++;});
document.getElementById('cnt').textContent=n+'/'+N;document.getElementById('prog').style.width=(N?100*n/N:0)+'%';
[].forEach.call(document.querySelectorAll('.np'),function(s){var v=per[s.dataset.part]||[0,0];s.textContent='('+v[0]+'/'+v[1]+')';});}
boxes.forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();localStorage.setItem(K+b.dataset.id,b.checked?'1':'0');upd();});});
document.getElementById('reset').onclick=function(){if(confirm('Xoá toàn bộ tiến độ khoá Linux?')){boxes.forEach(function(b){localStorage.removeItem(K+b.dataset.id)});upd();}};
var LS=document.getElementById('lang'),refs=[].slice.call(document.querySelectorAll('a.ref'));
refs.forEach(function(a){a.dataset.goc=a.getAttribute('href');});
function lang(){var v=LS.value;localStorage.setItem('khl-lang',v);refs.forEach(function(a){var t=a.dataset[v],p=+a.dataset.p,mx=+(a.dataset.max||0);var ok=v!=='goc'&&t&&(!mx||p<=mx);a.setAttribute('href',ok?t+'#page='+p:a.dataset.goc);a.classList.toggle('vi',!!ok);});}
LS.value=localStorage.getItem('khl-lang')||'goc';LS.onchange=lang;lang();
upd();
if(location.hash){var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t&&t.tagName==='DETAILS'){t.open=true;t.scrollIntoView();}}})();
</script></body></html>'''

if __name__ == '__main__':
    main()
