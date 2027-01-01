p = 'bai/15-1.txt'
s = open(p, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)

# ---------- chữ ----------
r("Tham số tối thiểu mà OWASP", "**Chọn hàm nào:** hệ mới thì dùng argon2id. Đang chạy bcrypt với cost đủ lớn thì chưa phải chuyển gấp; OWASP xếp bcrypt cho hệ cũ.\nTham số tối thiểu mà OWASP")
r("Kiểu bọc phải được đánh dấu trong chuỗi,", "Thứ tự triển khai: **mọi instance** chạy code hiểu kiểu bọc trước, rồi mới chạy job. Làm ngược thì người có dòng đã bọc không đăng nhập được.\nKiểu bọc phải được đánh dấu trong chuỗi,")
r("lớp bọc vẫn yếu hơn: người có chuỗi SHA-256 từ một vụ lộ khác thử được nó mà không cần biết mật khẩu.", "lớp bọc vẫn yếu hơn: người có chuỗi SHA-256 từ một vụ lộ khác thử được nó trên lớp ngoài mà không cần biết mật khẩu, và khi khớp thì chỉ còn phải dò SHA-256, tức lại là dò nhanh.")
r("Ví dụ lưu `HMAC(pepper, chuỗi_hash)` hoặc trộn vào trước khi băm.", "Ví dụ giữ nguyên phần tham số và muối, chỉ thay phần hash cuối chuỗi bằng `HMAC(pepper, hash)`; hoặc trộn pepper vào mật khẩu trước khi băm.")
r("Tính `số core × 1000 ÷ số ms`: đó là số lượt đăng nhập mỗi giây tối đa.", "Tính `số core × 1000 ÷ số ms`: đó là trần số lượt đăng nhập mỗi giây. Node chạy `argon2` trên threadpool, mặc định 4 luồng: máy nhiều core hơn phải tăng `UV_THREADPOOL_SIZE` mới tới được trần đó.")
r("const kq = await kiemTra(mk, u ? u.hash : CHUOI_GIA);\n  if (!u || !kq.dung) return false;\n  if (kq.canNangCap)                                       //",
  "const kq = await kiemTra(mk, u?.hash ?? CHUOI_GIA);      // cả tài khoản không có mật khẩu (bài 15.3)\n  if (!u || !kq.dung) return false;\n  if (kq.canNangCap)                                       //")

# ---------- hash trong hình: sinh bằng Node ----------
r('const H0 = ["8d969eef6ecad3…", "fc8d5c17ee6bd8…", "8d969eef6ecad3…", "c41f7a0b92de55…"];', 'const H0 = ["8d969eef6ecad3…", "fc8d5c17ee6bd8…", "8d969eef6ecad3…", "e78f2bed59043d…"];')
r('const H1 = ["x7Qa · 2be91c…", "m2Lp · 90d4f7…", "Kd8s · 5a0c33…", "p0Ze · e17b8a…"];', 'const H1 = ["x7Qa · d01874…", "m2Lp · 5620fd…", "Kd8s · 0f1d49…", "p0Ze · f8c8ee…"];')

# ---------- chế độ 4 và 5 ----------
a = s.index('    { name: "Chuyển hệ"')
b = s.index('  ],\n  draw(g, S) {')
new = '''    { name: "Chuyển hệ", sub: "bọc và rehash", steps: [
      { kind: "seq", msgs: [["đọc hash cũ", 1, 2], ["sha256 cũ", 2, 1], null, ["ghi chuỗi bọc", 1, 2, "ok"]], bars: [[1, 1, 3, "warn"]], v: "bọc: argon2id(sha256 cũ), không cần mật khẩu", good: 1,
        n: "Job trên server đọc từng dòng, đưa chính chuỗi SHA-256 vào argon2id rồi ghi lại, chỉ khi dòng chưa bị đổi. Người cả năm không đăng nhập cũng được bọc.",
        term: [T("job: UPDATE users SET hash = <bọc> WHERE hash = <sha cũ>", "p")] },
      { kind: "seq", msgs: [["mật khẩu", 0, 1, "", "0 ms"], ["tìm an", 1, 2], ["chuỗi bọc", 2, 1], null, null, ["200", 1, 0, "ok", "253 ms"]], bars: [[1, 2, 5, "acc"]], v: "kiểm: argon2id(sha256(mk)) khớp chuỗi bọc", good: 1,
        n: "Chuỗi ghi rõ là kiểu bọc, nên server băm SHA-256 mật khẩu trước rồi mới đưa vào argon2id. Người dùng không thấy gì khác.",
        term: [T("POST /login (an) → 200", "ok")] },
      { kind: "seq", msgs: [["mật khẩu", 0, 1, "", "0 ms"], ["tìm an", 1, 2], ["chuỗi bọc", 2, 1], null, ["UPDATE nếu còn cũ", 1, 2, "ok"], ["200", 1, 0, "ok", "503 ms"]], bars: [[1, 2, 4, "acc"]], v: "rehash: lần này tốn hai lần băm, lần sau một", good: 1,
        n: "Đúng mật khẩu mà chuỗi còn kiểu bọc thì băm thêm một lần, trực tiếp từ mật khẩu, rồi ghi có điều kiện. Đây là lúc duy nhất server cầm mật khẩu gốc.",
        term: [T("an: bọc → argon2id trực tiếp", "ok")] },
      { kind: "seq", msgs: [["email lạ", 0, 1, "", "0 ms"], ["tìm email", 1, 2], ["không có", 2, 1, "bad"], ["401", 1, 0, "bad", "3 ms"]], v: "3 ms so với 253 ms: lộ email nào tồn tại", good: 0,
        n: "Code trả lời ngay khi không thấy người dùng. Thông báo lỗi giống hệt sai mật khẩu, nhưng nhanh hơn hơn 80 lần, nên đo thời gian là biết email nào có tài khoản.",
        term: [T("POST /login (email lạ) → 401 sau 3 ms", "err")] },
      { kind: "seq", msgs: [["email lạ", 0, 1, "", "0 ms"], ["tìm email", 1, 2], ["không có", 2, 1], null, null, ["401", 1, 0, "ok", "253 ms"]], bars: [[1, 2, 5, "acc"]], v: "kiểm với chuỗi giả: cùng công, cùng thời gian", good: 1,
        n: "Server vẫn băm, với một chuỗi giả tạo sẵn đúng tham số hiện hành, rồi trả sai. Hai trường hợp giờ tốn cùng một lượng công.",
        term: [T("POST /login (email lạ) → 401 sau 253 ms", "ok")] },
    ] },
    { name: "Dồn đăng nhập", sub: "phía máy chủ", steps: [
      { kind: "load", ban: 5, cho: 0, ram: 0.3, ramTxt: "0,3 GiB", den: "đang tới 20 lượt/s, sức chứa 32 lượt/s", v: "bình thường: không có hàng chờ", good: 1,
        n: "Mỗi core làm 4 lượt mỗi giây, 8 core làm 32. Ở 20 lượt mỗi giây, trung bình 5 core bận và ai cũng vào sau một phần tư giây.",
        term: [T("20 lượt/s × 0,25 s = 5 lượt đang băm", "p")] },
      { kind: "load", ban: 8, cho: 68, ram: 4.75, ramTxt: "4,75 GiB", den: "đang tới 100 lượt/s, sau 1 giây", v: "hàng dài thêm 68 việc mỗi giây", good: 0,
        n: "Server nhận hết và cho chạy hết, nên mỗi việc đang chờ cũng đã giữ 64 MiB. 8 việc đang băm cộng 68 việc dở là 76 việc.",
        term: [T("t = 1 s: dở 76, RAM 4,75 GiB", "warn")] },
      { kind: "load", ban: 8, cho: 340, ram: 21.75, ramTxt: "21,75 GiB", den: "đang tới 100 lượt/s, sau 5 giây", v: "người mới chờ khoảng 11 giây, RAM sắp cạn", good: 0,
        n: "340 việc đứng trước, mỗi giây xong 32. Người dùng bỏ đi hoặc bấm lại, còn server vẫn băm cho những request không ai đợi nữa.",
        term: [T("t = 5 s: dở 348, RAM 21,75 GiB", "err")] },
      { kind: "load", ban: 0, cho: 0, ram: 25, ramTxt: "hết RAM", den: "khoảng giây thứ 6 trên máy 25 GiB", v: "OOM kill: mất cả tiến trình", good: 0, chet: 1,
        n: "Trước khi kịp tới giây thứ 10, hệ điều hành giết tiến trình vì hết bộ nhớ. Mọi request đang dở mất theo, kể cả những request không liên quan đến đăng nhập.",
        term: [T("Out of memory: Killed process (node)", "err")] },
      { kind: "load", ban: 8, cho: 16, ram: 0.5, ramTxt: "0,5 GiB", den: "đang tới 100 lượt/s, có giới hạn", v: "giữ 32 lượt/s, phần thừa nhận 503 ngay", good: 1, tuChoi: 1,
        n: "Số lần băm cùng lúc bằng số core, hàng chờ tối đa 16, nên người được nhận chờ không quá 0,5 giây rồi băm 0,25 giây. Rate limit đặt trước nữa để một nguồn không chiếm hết chỗ.",
        term: [T("8 đang băm, 16 chờ, còn lại → 503", "ok")] },
    ] },
'''
s = s[:a] + new + s[b:]

# ---------- vẽ ----------
r('''  draw(g, S) {
    if (S.kind === "tbl") {''', '''  draw(g, S) {
    if (S.kind === "seq") {
      seq(g, S, [{ x: 150, t: "client" }, { x: 450, t: "server" }, { x: 750, t: "DB" }], { h: 400 });
    } else if (S.kind === "load") {
      g.text(20, 30, S.den, { size: 15, weight: 700 });
      for (let k = 0; k < 8; k++) g.box(20 + k * 108, 44, 98, 56, { title: S.chet ? "✕" : k < S.ban ? "băm" : "rảnh", center: true, state: S.chet ? "bad" : k < S.ban ? "hl" : "ghost", key: "c" + k + S.ban + S.chet });
      const bar = (y, label, val, max, state, key) => {
        g.text(20, y - 12, label, { size: 15, weight: 700 });
        g.box(20, y, 860, 40, { state: "ghost", key: key + "nen" });
        if (val) g.box(20, y, Math.max(14, 860 * val / max), 40, { fill: "panel2", state, key: key + val });
      };
      bar(160, "hàng chờ: " + (S.chet ? "mất hết" : S.cho + " việc"), S.cho, 400, S.cho > 16 ? "bad" : "warn", "q");
      bar(260, "RAM cho argon2 (thang 25 GiB): " + S.ramTxt, S.ram, 25, S.ram > 4 ? "bad" : "ok", "r");
      if (S.tuChoi) g.text(880, 148, "thừa → 503", { anchor: "end", size: 15, weight: 700, color: "warn" });
      g.text(450, 375, S.v, { anchor: "middle", size: 16, weight: 700, color: S.good ? "ok" : "bad" });
    } else if (S.kind === "tbl") {''')

# ---------- biên cost ----------
r('const t = e.build(10); kq(', 'for (const c of [4, 20]) { s.reset(); kq(await s.kiemTra("abc", MK("abc", c)), true, c < 12, "cost " + c + " (biên hợp lệ)"); } const t = e.build(10); kq(')
r('"$toy$3$s0$ab", ', '"$toy$3$s0$ab", "$toy$21$s0$ab", ')
open(p, 'w', encoding='utf8', newline='\n').write(s)

k = 'kiem/15-1.mjs'
t = open(k, encoding='utf8').read()
def rk(a, b):
    global t
    assert t.count(a) == 1, a
    t = t.replace(a, b)
rk('  ["không kiểm cost là số nguyên"', '  ["biên cost bị loại", "cost < 4 || cost > 20 ||", "cost <= 4 || cost >= 20 ||"],\n  ["chặn trần quá cao", "cost > 20 ||", "cost > 30 ||"],\n  ["không kiểm cost là số nguyên"')
rk('new Function("TC", scripts[0])({ stepper: o => (demo = o) });', 'new Function("TC", scripts[0])({ stepper: o => (demo = o) });\n// seq() và draw dùng chung phạm vi của script đầu')
rk('    text(x, y, s, o = {}) { add(x, y, s, 11.3, o.anchor); },', '''    text(x, y, s, o = {}) {
      const w = String(s).length * 11.3, x0 = o.anchor === "end" ? x - w : o.anchor === "middle" ? x - w / 2 : x;
      add(x0, y, s, 11.3, "start");
    },
    line() {},
    arrow(a, b, label) {
      if (!label) return;
      if (label.length * 11.3 > Math.abs(b[0] - a[0]) - 8) loi.add(`${at}: nhãn mũi tên dài “${label}”`);
      add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, label, 11.3, "middle");
    },''')
open(k, 'w', encoding='utf8', newline='\n').write(t)
