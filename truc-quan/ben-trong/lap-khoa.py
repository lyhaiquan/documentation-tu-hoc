"""Dựng trang mục lục từ DAN-KHOA.md: python -X utf8 lap-khoa.py. Bài nào có file bai/<phần>-<số>-*.html thì thành link."""
import re
from pathlib import Path
G = Path(__file__).parent; s = (G / "DAN-KHOA.md").read_text(encoding="utf8")
co = {tuple(f.name.split("-")[:2]): f.name for f in (G / "bai").glob("*.html")}; n = xong = 0; than = ""
for p, ten, so, noi in re.findall(r"## Phần (\d+)\. (.+?) \((\d+) bài\)\n(.*?)(?=\n## )", s, re.S):
    than += f"<section><h2>{p}. {ten}</h2><ol>"
    L = re.findall(r"^(\d+)\. (.+)$", noi, re.M); assert len(L) == int(so), f"Phần {p} ghi {so} bài nhưng có {len(L)}"
    for i, t in L:
        t = re.sub(r"\s*(🔬|🧪|📖)|\s*\(đã có\)", "", t); f = co.get((p, i)); n += 1; xong += bool(f)
        than += f'<li value="{i}">' + (f'<a href="bai/{f}">{t}</a>' if f else f"<span>{t}</span>") + "</li>"
    than += "</ol></section>"
(G / "index.html").write_text(f"""<!DOCTYPE html>
<html lang="vi" data-mau="toi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mổ xẻ hệ thống lớn</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/bt.css">
<style>.ml{{max-width:1080px;margin:0 auto;padding:0 24px 90px;columns:2 420px;column-gap:56px}}.ml section{{break-inside:avoid;padding:0 0 30px}}.ml h2{{font-size:24px;margin-bottom:8px}}.ml ol{{margin:0;padding-left:26px}}.ml li{{margin:7px 0;color:var(--chu2)}}.ml a{{font-weight:600;color:var(--msg)}}[data-mau=sang] .ml a{{color:#8a5a00}}</style></head><body>
<header class="dau" style="padding-bottom:40px"><div class="thanh"><span>{xong} trên {n} bài đã viết</span><button id="mau">Nền sáng</button></div><h1>Mổ xẻ hệ thống lớn</h1><p>Mỗi bài dựng lại một hệ thống thật từ viên gạch đầu tiên: cách làm cũ, chỗ nó gãy, và lời giải.</p></header>
<main class="ml">{than}</main>
<script>const b=document.getElementById("mau"),d=document.documentElement,dat=m=>{{d.dataset.mau=m;b.textContent=m=="toi"?"Nền sáng":"Nền tối";try{{localStorage.setItem("ben-trong-mau",m)}}catch(e){{}}}};let m;try{{m=localStorage.getItem("ben-trong-mau")}}catch(e){{}}dat(m=="sang"?"sang":"toi");b.onclick=()=>dat(d.dataset.mau=="toi"?"sang":"toi")</script></body></html>
""", encoding="utf8", newline="\n"); print(f"OK: {n} bài, {xong} đã có")
