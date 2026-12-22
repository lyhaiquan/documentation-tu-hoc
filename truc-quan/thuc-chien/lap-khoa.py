"""Sinh assets/khoa.js (dữ liệu mục lục) từ DAN-KHOA.md.

Chạy: python -X utf8 truc-quan/thuc-chien/lap-khoa.py
Bài nào đã viết xong thì thêm vào DONE: "số bài" -> "tên file trong bai/".
"""
import json, re, pathlib

HERE = pathlib.Path(__file__).parent
DONE = {
    "1.1": "1-1-static-binary.html",
    "1.2": "1-2-dynamic-linking.html",
    "1.3": "1-3-elf-ben-trong.html",
    "1.4": "1-4-cross-compile.html",
    "1.5": "1-5-glibc-musl.html",
    "1.6": "1-6-fork-exec.html",
    "1.7": "1-7-image-toi-gian.html",
    "1.8": "1-8-jit-aot.html",
    "2.1": "2-1-con-so-do-tre.html",
    "2.2": "2-2-cache-false-sharing.html",
    "2.3": "2-3-stack-heap-escape.html",
    "2.4": "2-4-garbage-collector.html",
    "2.5": "2-5-goroutine-scheduler.html",
    "2.6": "2-6-bo-nho-ao.html",
    "2.7": "2-7-memory-leak.html",
    "2.8": "2-8-profiling-flame-graph.html",
    "3.1": "3-1-system-call.html",
    "3.2": "3-2-file-descriptor.html",
    "3.3": "3-3-page-cache.html",
    "3.4": "3-4-fsync.html",
    "3.5": "3-5-epoll.html",
    "3.6": "3-6-io-uring.html",
    "3.7": "3-7-oom-killer.html",
    "3.8": "3-8-cgroup-gomaxprocs.html",
    "4.1": "4-1-tcp-handshake-backlog.html",
    "4.2": "4-2-time-wait-het-cong.html",
    "4.3": "4-3-keep-alive-pool.html",
    "4.4": "4-4-http2-http3-hol.html",
    "4.5": "4-5-tls-handshake.html",
    "4.6": "4-6-dns-ttl.html",
    "4.7": "4-7-load-balancer-l4-l7.html",
    "4.8": "4-8-nat-conntrack.html",
    "4.9": "4-9-nagle-delayed-ack.html",
    "8.3": "8-3-cache-stampede.html",
}
LAB = {"1.1", "1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "8.3"}  # bài có lab chạy trên web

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
