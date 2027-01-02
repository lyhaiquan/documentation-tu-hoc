"""Sinh assets/khoa.js (dữ liệu mục lục) từ DAN-KHOA.md.

Chạy: python -X utf8 truc-quan/thuc-chien/lap-khoa.py            (khóa thuc-chien)
      python -X utf8 truc-quan/thuc-chien/lap-khoa.py he-thong   (khóa truc-quan/he-thong)
Bài đã viết được tự nhận từ thư mục bai/ (tên file: <phần>-<bài>-<tên>.html).
"""
import json, re, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
if len(sys.argv) > 1:
    HERE = HERE.parent / sys.argv[1]
# Bài đã viết: tự nhận từ tên file bai/<phần>-<bài>-<tên>.html; bài có lab: file có gọi TC.mountLab
DONE, LAB = {}, set()
for f in sorted((HERE / "bai").glob("*.html")):
    m = re.match(r"(\d+)-(\d+)-", f.name)
    if m:
        lid = f"{m[1]}.{m[2]}"
        assert lid not in DONE, f"Hai file cùng số bài {lid}: {DONE.get(lid)}, {f.name}"
        DONE[lid] = f.name
        if "TC.mountLab" in f.read_text(encoding="utf8"):
            LAB.add(lid)

parts, cur = [], None
for line in (HERE / "DAN-KHOA.md").read_text(encoding="utf8").splitlines():
    m = re.match(r"## Phần (\d+)\. (.+?) \((\d+) bài\)", line)
    if m:
        cur = {"no": int(m[1]), "title": m[2], "read": "", "lessons": []}
        parts.append(cur)
        continue
    if not cur:
        continue
    m = re.match(r"\*Đọc sâu: (.+)\*$", line) or re.match(r"\*(Mỗi bài .+)\*$", line)
    if m:
        cur["read"] = m[1]
        continue
    m = re.match(r"(\d+)\. (.+)", line)
    if m:
        lid = f'{cur["no"]}.{m[1]}'
        title = m[2]
        star = title.startswith("★")
        title = title.lstrip("★ ").strip()
        cur["lessons"].append({"id": lid, "title": title, "star": star,
                               "slug": DONE.get(lid), "lab": lid in LAB})

missing = set(DONE) - {l["id"] for p in parts for l in p["lessons"]}
assert not missing, f"DONE có bài không có trong dàn khóa: {missing}"
for p in parts:
    assert p["lessons"], f"Phần {p['no']} không có bài"

out = HERE / "assets" / "khoa.js"
out.write_text("/* Sinh tự động bởi lap-khoa.py từ DAN-KHOA.md: đừng sửa tay. */\nwindow.KHOA = "
               + json.dumps(parts, ensure_ascii=False, indent=1) + ";\n", encoding="utf8")
n = sum(len(p["lessons"]) for p in parts)
print(f"OK: {len(parts)} phần, {n} bài, {len(DONE)} bài đã có -> {out.name}")
