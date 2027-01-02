#!/usr/bin/env python3
"""python3 truc-quan/qa-chu-lo.py   Tìm ký hiệu soạn thảo lộ ra trên trang và chú thích cùng dòng trong Dockerfile (QA-RULES R6, R7)."""
import glob, html, os, re, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); loi = 0
def bao(f, t, i, s):
    global loi; loi += 1; print(f"{f}:{t[:i].count(chr(10)) + 1}: {s[:110]!r}")
for f in sorted(glob.glob("*/bai/*.html")):
    t = open(f, encoding="utf-8").read()
    che = re.sub(r"<(script|style|pre|textarea|code)\b.*?</\1>", lambda m: re.sub(r"[^\n]", "\0", m[0]), t, flags=re.S)
    for m in re.finditer(r"\[\[|\]\]|`|(?<![\w*/])\*[^\s*<>][^*<>\n]{0,60}[^\s*]\*(?![\w*/])|@@\w+@@|&lt;/(?:pre|p|li|td|code)(?:>|&gt;)", che): bao(f, t, m.start(), t[m.start() - 20:m.end() + 30])
    for m in re.finditer(r"<pre>(.*?)</pre>", t, re.S):
        s = html.unescape(re.sub(r"<[^>]+>", "", m[1]))
        if re.search(r"^FROM ", s, re.M):
            for d in s.split("\n"):
                if re.match(r"(FROM|ARG|COPY|ADD|ENV|WORKDIR|USER|EXPOSE|CMD|ENTRYPOINT)\b.*\s#\s", d): bao(f, t, m.start(), d)
print("lỗi:", loi); sys.exit(bool(loi))
