p='bai/8-5.txt'; s=open(p,encoding='utf8').read()
def rep(a,b,f=None):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
rep("Từ `β` khoảng 4 trở đi, trùng ít hơn không bù được việc chu kỳ ngắn lại. Với TTL ngắn, điểm này đến sớm hơn.",
    "Từ `β` 4 tới 8, số truy vấn nạp gần như không đổi (thấp nhất quanh 5–6): trùng ít đi được bao nhiêu thì chu kỳ ngắn lại mất bấy nhiêu. Tăng `β` thêm ở vùng này chủ yếu chỉ mua độ sớm. Với TTL ngắn, vùng phẳng đến sớm hơn.")
# animation: hai chữ số ở cảnh XFetch
rep('const K = 1e6, RR = 0.02;','const fmt2 = x => x.toLocaleString("vi-VN", { maximumFractionDigits: 2 });\nconst K = 1e6, RR = 0.02;')
rep('"trúng đầu: −" + fmt(T1) + " s"','"trúng đầu: −" + fmt2(T1) + " s"')
rep('"trùng trung bình: " + fmt(Math.exp(1 / V.beta))','"trùng trung bình: " + fmt2(Math.exp(1 / V.beta))')
# tối ưu: nói đúng lượng từ
a=s[s.index("Bài báo VLDB 2015 của"):s.index("@@ Chọn β bằng số đo")]
rep(a,"""Bài báo VLDB 2015 của Vattani, Chierichetti và Lowenstein, _Optimal Probabilistic Cache Stampede Prevention_, xét **một key**, thời gian tính lại cố định (lấy làm 1 đơn vị), mỗi request tự quyết định độc lập bằng một phân phối **không được chọn theo tốc độ request**. Gọi `n` là số request trung bình tới trong một đơn vị đó, `β = 1/λ`.
- **Cận trên** (tiệm cận khi `n` lớn): phân phối mũ làm mới sớm trung bình không quá cỡ `β·ln n`, còn số trùng bị chặn bởi một hằng số chỉ phụ thuộc `β`.
- **Cận dưới** (chứng minh với request Poisson): nếu một phân phối như vậy giữ được độ sớm không quá `β·ln n` **với mọi `n`**, thì có những tốc độ `n` mà số trùng trung bình ít nhất `e^Ω(1/β)`. Bổ đề dùng để chứng minh còn đòi `β` đủ nhỏ.

Hai cận cùng bậc, đó là nghĩa của “tối ưu”. Điều nó **không** nói:
- Không nói `β = 1` là tốt nhất. `β` là chỗ bạn đánh đổi giữa sớm và trùng.
- Với `β ≥ 1`, đúng vùng bài này khuyên dùng, `e^Ω(1/β)` chỉ còn nghĩa “ít nhất một hằng số nào đó”. Định lý không chứng tỏ phân phối mũ là tốt nhất ở các `β` này.
- Hằng số bị ẩn, nên nó không nói phân phối mũ thắng từng con số ở mọi tải.
- Nếu **biết gần đúng tốc độ** thì làm tốt hơn được: chính bài báo có thuật toán chỉ cần sớm cỡ `log log n`.
- Không nói gì về khóa, nhiều key cùng hạn, hay cache trống.

""")
# lab: cấu hình khác + nạp lỗi sau khi qua hạn
rep("""          ok(v === "k#2" && w.sets.length === 1, "Phải trả bản cũ k#2 và không ghi gì, nhận " + v);
""","""          ok(v === "k#2" && w.sets.length === 1, "Phải trả bản cũ k#2 và không ghi gì, nhận " + v);
          w.napMs = 200;                                  // bắt đầu nạp khi còn hạn, lỗi về khi đã quá hạn
          threw = false;
          try { await api.doc("k", w.env); } catch (e) { threw = true; }
          ok(threw, "Lúc lỗi trả về bản cũ đã quá hạn thì phải ném lỗi: kiểm hạn theo giờ hiện tại, không theo lúc bắt đầu nạp");
""")
rep("""      { name: "Jitter mỗi lần ghi",""","""      { name: "Cấu hình từ env", desc: "ttl 10.000, ratio 0,5, beta 3: doc phải dùng đúng cả ba, không viết cứng.",
        async run(api) {
          const w = world();
          Object.assign(w.env, { ttl: 10000, ratio: 0.5, beta: 3 });
          await api.doc("k", w.env);
          near(w.sets[0].ttl, 7500, 1, "TTL với ttl 10.000, ratio 0,5, rand 0,5");
          await sleep(w.sets[0].muc.hetHan - now() - 330);     // đọc cache xong còn 300 ms; khoảng nhìn trước β=3 là 416 ms
          await api.doc("k", w.env);
          ok(w.loads === 2, "beta = 3 thì còn 300 ms đã phải làm mới");
          await sleep(w.sets[1].muc.hetHan - now() - 500);
          await api.doc("k", w.env);
          ok(w.loads === 2, "Còn 470 ms, quá khoảng nhìn trước 416 ms: chưa nạp");
        } },
      { name: "Jitter mỗi lần ghi",""")
open(p,'w',encoding='utf8',newline='\n').write(s)

m='kiem/8-5.mjs'; t=open(m,encoding='utf8').read()
a='  "không xử lý lỗi":'
t=t.replace(a,'''  "viết cứng beta 1": sub("env.now(), env.beta, env.rand", "env.now(), 1, env.rand"),
  "viết cứng ratio 0.25": sub("ttlCoJitter(env.ttl, env.ratio, env.rand)", "ttlCoJitter(env.ttl, 0.25, env.rand)"),
  "viết cứng ttl 60000": sub("ttlCoJitter(env.ttl, env.ratio, env.rand)", "ttlCoJitter(60000, env.ratio, env.rand)"),
  "xét hạn theo lúc bắt đầu nạp": sub("env.now() < muc.hetHan", "start < muc.hetHan"),
'''+a)
a='if (!same || issues.length) fail++;'
t=t.replace(a,'''// bảng đều/mũ và bảng β trong bài
const uni = r => { const d = 0.2, T = T1(r, d), xi = ((Math.sqrt(Math.PI / (2 * r)) + Math.sqrt(Math.PI / (2 * r) + 4 * T)) / 2) ** 2; return { T, dup: 1 + r * d * d / (2 * xi) + d * Math.sqrt(Math.PI * r / (2 * xi)) }; };
const vn = (x, n) => x.toFixed(n).replace(".", ",");
for (const [r, label] of [[50, "50"], [200, "200"], [1000, "1.000"], [5000, "5.000"]]) {
  const u = uni(r), row = `| ${label} | ${vn(u.T, 2)} s | 2,7 | ${vn(u.dup, u.dup >= 10 ? 0 : 1)} |`;
  if (!M.html.includes(row)) { fail++; console.log("bảng đều/mũ lệch:", row); }
}
const qps = b => Math.exp(1 / b) / (60.2 - T1(1000, 0.2 * b));
for (const b of [0.5, 1, 2, 4, 8]) { const cell = `| ${vn(qps(b), 3)} |`; if (!M.html.split("\\n").some(l => l.startsWith(`| ${String(b).replace(".", ",")} |`) && l.endsWith(cell))) { fail++; console.log("bảng β lệch:", b, cell); } }
const sweep = []; for (let b = 3; b <= 9; b += 0.5) sweep.push([b, +qps(b).toFixed(4)]);
console.log("quét β:", JSON.stringify(sweep), "thấp nhất ở", sweep.reduce((a, c) => c[1] < a[1] ? c : a)[0]);
'''+a)
open(m,'w',encoding='utf8',newline='\n').write(t)
