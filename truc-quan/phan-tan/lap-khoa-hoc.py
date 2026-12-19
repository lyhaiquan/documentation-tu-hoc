# -*- coding: utf-8 -*-
"""Sinh truc-quan/phan-tan/index.html: mục lục khóa Hệ phân tán, đọc từ GIAO-TRINH.md.

Mỗi "## Chương N. Tên" là một chương; mỗi dòng bảng "| N.k | Đơn vị | Dạy gì | Nguồn chính | ... |" là một đơn vị.
Chương đã có trang thì khai báo trong DONE: đơn vị N.k mở thẳng bước k của trang chương.
Script kiểm: số chương và số đơn vị phải khớp con số ghi ở đầu GIAO-TRINH.md.

Chạy:  python -X utf8 truc-quan/phan-tan/lap-khoa-hoc.py
"""
import os, re, html

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'GIAO-TRINH.md')
OUT = os.path.join(HERE, 'index.html')

# Chương đã làm xong: số chương -> file trang
DONE = {1: 'ch01-nen-tang.html', 2: 'ch02-giao-tiep.html', 3: 'ch03-thoi-gian.html', 4: 'ch04-phat-hien-loi.html', 5: 'ch05-bau-lanh-dao.html', 6: 'ch06-nhan-ban.html', 7: 'ch07-mo-hinh-nhat-quan.html', 8: 'ch08-nhat-quan-cuoi-cung.html', 9: 'ch09-phan-vung.html', 10: 'ch10-giao-dich.html', 11: 'ch11-dong-thuan.html', 12: 'ch12-raft.html', 13: 'ch13-kv-nhan-ban.html', 14: 'ch14-log-su-kien.html', 15: 'ch15-giao-dich-da-dich-vu.html', 16: 'ch16-chiu-loi.html', 17: 'ch17-thiet-ke.html'}
# Số bước của trang và bước mở cho đơn vị thứ k. Từ Chương 2 mỗi đơn vị có 2 bước (khái niệm, lỗi và cách sửa).
NSTEPS = {1: 8, 2: 17, 3: 15, 4: 11, 5: 11, 6: 23, 7: 17, 8: 11, 9: 17, 10: 19, 11: 15, 12: 23, 13: 17, 14: 17, 15: 13, 16: 13, 17: 13}
STEP_OF = {2: lambda k: 2*k - 1, 3: lambda k: 2*k - 1, 4: lambda k: 2*k - 1, 5: lambda k: 2*k - 1, 6: lambda k: 2*k - 1, 7: lambda k: 2*k - 1, 8: lambda k: 2*k - 1, 9: lambda k: 2*k - 1, 10: lambda k: 2*k - 1, 11: lambda k: 2*k - 1, 12: lambda k: 2*k - 1, 13: lambda k: 2*k - 1, 14: lambda k: 2*k - 1, 15: lambda k: 2*k - 1, 16: lambda k: 2*k - 1, 17: lambda k: 2*k - 1}

md = open(SRC, encoding='utf-8').read()
want = re.search(r'\*\*(\d+) chương · (\d+) đơn vị', md)
chapters = []
for m in re.finditer(r'^## Chương (\d+)\. (.+?)\n(.*?)(?=^## |\Z)', md, re.S | re.M):
    num, title, body = int(m.group(1)), m.group(2).strip(), m.group(3)
    goal = re.search(r'^Mục tiêu: (.+)$', body, re.M)
    units = []
    for row in re.finditer(r'^\| (\d+\.\d+) \| (.+?) \| (.+?) \| (.+?) \|', body, re.M):
        units.append((row.group(1), row.group(2).strip(), row.group(3).strip(), row.group(4).strip()))
    chapters.append((num, title, goal.group(1).strip() if goal else '', units))

n_units = sum(len(c[3]) for c in chapters)
if want and (int(want.group(1)), int(want.group(2))) != (len(chapters), n_units):
    raise SystemExit(f'GIAO-TRINH.md ghi {want.group(1)} chương, {want.group(2)} đơn vị nhưng đọc được {len(chapters)} chương, {n_units} đơn vị')

e = lambda s: html.escape(re.sub(r'\*\*|`', '', s))
cards = []
for num, title, goal, units in chapters:
    page = DONE.get(num)
    rows = []
    for k, (uid, name, what, src) in enumerate(units, 1):
        label = f'<b>{uid}</b> {e(name)}'
        inner = f'<a href="{page}#/{STEP_OF.get(num, lambda k: k)(k)}">{label}</a>' if page else f'<span>{label}</span>'
        rows.append(f'<li title="{e(what)} · Nguồn chính: {e(src)}">{inner}</li>')
    badge = f'<a class="badge on" href="{page}">Đã có trang · {NSTEPS.get(num, len(units))} bước</a>' if page else '<span class="badge">Chưa làm</span>'
    cards.append(f'''<section class="ch{' done' if page else ''}">
  <div class="chhead"><span class="no">{num}</span><h2>{e(title)}</h2>{badge}</div>
  <p>{e(goal)}</p>
  <ol>{''.join(rows)}</ol>
</section>''')

done_units = sum(len(c[3]) for c in chapters if c[0] in DONE)
page = f'''<!DOCTYPE html>
<html lang="vi" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hệ phân tán · Sổ tay Trực quan</title>
<!-- Trang này do lap-khoa-hoc.py sinh từ GIAO-TRINH.md. Sửa đề cương rồi chạy lại, đừng sửa tay. -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="pt.css">
<style>
body{{height:auto}}
.toc{{max-width:1180px;margin:0 auto;padding:28px 24px 60px}}
.toc h1{{margin:0;font-size:30px;line-height:36px;font-weight:700;letter-spacing:-.025em;color:var(--ink-strong)}}
.toc .lead{{margin:8px 0 6px;max-width:760px;color:var(--body)}}
.toc .stat{{margin:0 0 22px;color:var(--muted);font-size:13.5px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px}}
.ch{{background:var(--surface);border:1px solid var(--card-line);border-radius:16px;padding:16px 18px}}
.ch.done{{border-color:var(--accent)}}
.chhead{{display:flex;align-items:center;gap:10px}}
.chhead .no{{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-weight:800;background:var(--sunken);color:var(--ink-strong)}}
.ch.done .no{{background:var(--accent);color:#2a221d}}
.chhead h2{{margin:0;font-size:16.5px;line-height:22px;color:var(--ink-strong);flex:1}}
.badge{{flex:none;font-size:11.5px;padding:2px 9px;border-radius:99px;border:1px dashed var(--card-line);color:var(--faint)}}
a.badge.on{{border-style:solid;border-color:var(--accent);color:var(--accent-ink);text-decoration:none}}
.ch p{{margin:10px 0 8px;font-size:13.5px;line-height:20px;color:var(--body)}}
.ch ol{{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px;font-size:13.5px}}
.ch li b{{display:inline-block;min-width:38px;color:var(--muted);font-weight:700}}
.ch li span{{color:var(--muted)}}
.ch li a{{color:var(--ink);text-decoration:none}}
.ch li a:hover{{color:var(--accent-ink)}}
</style>
</head>
<body>
<header>
  <a class="brand" href="index.html">
    <svg width="30" height="30" viewBox="-16 -17 32 34"><path d="M0 -14L13 -6.5L0 1L-13 -6.5Z" fill="#f2b38f"/><path d="M-13 -6.5L0 1L0 16L-13 8.5Z" fill="#e8865a"/><path d="M13 -6.5L0 1L0 16L13 8.5Z" fill="#c4643c"/></svg>
    Sổ tay Trực quan
  </a>
  <span class="spacer"></span>
  <button class="ibtn" id="theme" title="Đổi giao diện sáng/tối"></button>
</header>
<main class="toc">
  <h1>Hệ phân tán</h1>
  <p class="lead">Khóa học tổng hợp từ Tanenbaum, Kleppmann, Petrov và các sách khác trong thư mục sách. Mỗi đơn vị là một bước có hình động, kèm chỗ đọc ở cả ba bản: bản gốc, bản Việt và song ngữ.</p>
  <p class="stat">{len(chapters)} chương · {n_units} đơn vị · đã có trang: {len(DONE)} chương ({done_units} đơn vị)</p>
  <div class="grid">
{chr(10).join(cards)}
  </div>
</main>
<script>
const SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
const MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const btn = document.getElementById("theme");
const setTheme = t => {{ document.documentElement.dataset.theme = t; btn.innerHTML = t === "dark" ? SUN : MOON; try {{ localStorage.setItem("tq-theme", t); }} catch(e){{}} }};
btn.onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
let saved = null; try {{ saved = localStorage.getItem("tq-theme"); }} catch(e){{}}
setTheme(saved || "dark");
</script>
</body>
</html>
'''
open(OUT, 'w', encoding='utf-8').write(page)
print(f'Đã ghi {os.path.relpath(OUT, HERE)}: {len(chapters)} chương, {n_units} đơn vị, {len(DONE)} chương có trang')
