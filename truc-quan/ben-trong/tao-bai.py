"""Dựng một bài kiểu "dựng dần": python -X utf8 tao-bai.py <bài>   (ví dụ 7-1-stripe)
Đọc nguon/<bài>/{dau.txt,bai.txt,ban-ve.js,cuoi.html}, ghi bai/<bài>.html.
bai.txt, mỗi dòng một nhịp: nơi|m a b c|nhãn|tiêu đề|đoạn 1|nhãn~số;nhãn~số|đoạn 2|đào sâu (HTML, không bắt buộc)
"""
import re, sys
from pathlib import Path
G = Path(__file__).parent; b = sys.argv[1]; D = G / "nguon" / b
doc = lambda n: (D / n).read_text(encoding="utf8")
dau = dict(l.split(": ", 1) for l in doc("dau.txt").strip().splitlines())
art = []
for so, l in enumerate(doc("bai.txt").strip().splitlines(), 1):
    p = l.split("|"); assert len(p) in (7, 8), f"bai.txt dòng {so}: có {len(p)} ô, cần 7 hoặc 8"
    o, k, nh, h, p1, s, p2, *dao = p
    so_do = "".join("<div><b>%s</b>%s</div>" % tuple(reversed(x.split("~"))) for x in s.split(";")) if s else ""
    art.append(f'<article class="nhip" data-o="{o}"><div class="noi {k}">{nh}</div><h2>{h}</h2><p>{p1}</p>' + (f'<div class="sodo">{so_do}</div>' if s else "") + f"<p>{p2}</p>" + (f'<details class="dao"><summary>Đào sâu</summary>{dao[0]}</details>' if dao and dao[0] else "") + "</article>")
day = "".join(f'<span><svg viewBox="0 0 54 16"><path class="day {x.strip()[0]}" d="M3 8H52"/></svg>{x.strip()[2:]}</span>' for x in dau["day"].split(";"))
html = f"""<!DOCTYPE html>
<html lang="vi" data-mau="toi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{dau["tieu-de"]}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/bt.css"></head><body>
<header class="dau"><div class="thanh"><a href="../index.html" data-noi="1">Mổ xẻ hệ thống lớn</a><button id="mau">Nền sáng</button></div>
<h1>{dau["tieu-de"]}</h1><p>{dau["mo-ta"]}</p><div id="kyhieu"></div><div class="daydo">{day}</div></header>
<main><section class="hanh" aria-label="Dựng dần hệ thống"><div class="san"><div class="hud"><span>Đang xem: <b id="o"></b></span><span id="dem"></span></div><svg id="s" role="img" aria-label="Bản vẽ hệ thống lớn dần theo từng bài toán"></svg>
<div class="lai"><button id="lui" aria-label="Nhịp trước">‹</button><button id="toi" aria-label="Nhịp sau">›</button><i></i><button id="chay">Tự chạy</button></div></div><div class="ke">
{chr(10).join(art)}
</div></section>
{doc("cuoi.html").strip()}
</main>
<footer class="chan">{dau["chan"]}</footer>
<script src="../nguon/{b}/ban-ve.js"></script>
<script src="../assets/dung-dan.js"></script></body></html>
"""
html = re.sub(r'<a href="(?!#|\.\./index)(?![^"]*"[^>]*target)([^"]+)"', r'<a target="_blank" rel="noopener" href="\1"', html)
(G / "bai" / f"{b}.html").write_text(html, encoding="utf8", newline="\n")
print(b, len(art), "nhịp", len(html) // 1024, "KB")
