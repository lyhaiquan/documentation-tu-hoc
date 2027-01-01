p=r'D:/Temp/claude/s/808512082245/scratchpad/kiem/11-3-than.txt';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
# mũi tên: tự vẽ nhãn để đủ tương phản
i=s.index('      const c = k => ({ still'); j=s.index('      mid(g, 396, S.v',i)
s=s[:i]+'''      [[[282, 75], [616, 75], "đủ mẫu, ≥ 50% xấu", 449, 65], [[760, 112], [560, 258], "sau 5 s", 728, 200],
        [[340, 258], [140, 114], "3 lần tốt", 172, 200], [[470, 258], [640, 113], "1 lần xấu", 488, 170]].forEach(([a, b, t, x, y], k) => {
        g.arrow(a, b, "", { still: S.a !== k, color: S.a === k ? "acc" : "line" });
        g.text(x, y, t, { anchor: "middle", size: 15, weight: 700, color: S.a === k ? "acc" : "mu", halo: true });
      });
'''+s[j:]
# bước cuối "Về muộn"
i=s.index('      { e: 2, a: 2, p: 1, wrong: 1'); j=s.index('    ] },',i)
s=s[:i]+'''      { e: 2, a: 2, p: 1, wrong: 1, v: "Không có gen: A thành lời thăm dò chậm, mở lại nhầm",
        n: "A chạy hơn 5 giây, vượt ngưỡng chậm 800 ms. Breaker không nhớ thế hệ sẽ coi đó là một lần thăm dò xấu và ngắt tiếp, kể cả khi payment đã khỏe. Nó còn trả chỗ cho một lời thăm dò mà A chưa từng giữ.", term: [T("sai: A về chậm → half-open → open", "err")] },
'''+s[j:]
r('big(g, 310, 300, 280, "số lần tốt", S.wrong ? "1 / 3 (sai)" : "0 / 3", S.wrong ? "bad" : "", "n");',
  'big(g, 310, 300, 280, "breaker", S.wrong ? "mở lại (sai)" : ["closed", "open", "half-open"][S.e], S.wrong ? "bad" : "", "n");')
r('mẫu=480 xấu=2 (0,4%)','mẫu=500 xấu=2 (0,4%)')
r('Khác hẳn timeout ở bài 11.1','Điều đó chỉ đúng cho **lần này**: đơn từng có một lần gọi bị timeout trước đó thì vẫn là chưa rõ. Khác hẳn timeout ở bài 11.1')
r('50 request/giây chia cho 20 bản chạy','50 request/giây chia đều cho 20 bản chạy')
r('Gọi `done` bằng `defer` để `panic`','`demo.go` gọi `done` thẳng cho gọn. Code thật nên gọi bằng `defer` để `panic`')
# gọn lại
i=s.index('|api Kiểu | Đặc điểm |'); j=s.index('Lab dùng kiểu theo thời gian.',i)
s=s[:i]+'Đếm **N lời gọi gần nhất** thì luôn đủ mẫu, nhưng ít tải thì lỗi từ sáng vẫn còn tính. Đếm **N giây gần nhất** phản ánh hiện tại, nhưng ít tải thì thiếu mẫu. '+s[j:]
r('- **Phạm vi quá rộng:** một shard, một host, một khách hàng kéo theo tất cả.\n','')
# bài kiểm mới
r('    ];\n    function metaOf()','''      { name: "Lỗi cũ về lúc đang mở", desc: "Kết quả của thời kỳ trước không được đẩy lùi đồng hồ openMs.",
        run: async e => { const h = e.make(); const ps = []; for (let i = 0; i < 20; i++) ps.push(h.call("net", 1000 + i * 10)); await Promise.all(ps); h.is("open", "20 lỗi"); await sleep(6089 - now()); refused(await h.call(), "4999 ms sau khi mở"); await sleep(1); passed(await h.call(), "đúng 5000 ms sau lúc mở (mẫu thứ 10)"); } },
      { name: "404 chậm vẫn không tính", desc: "Không tính là không tính, dù mất 900 ms, ở cả closed lẫn half-open.",
        run: async e => { let h = e.make(); await h.many(10, 404, 900); await h.many(10, "cancel", 900); h.is("closed", "toàn lời chậm không tính"); await h.trip(); await sleep(5000); await h.call(404, 900); await h.call("cancel", 900); h.is("half-open", "thăm dò chậm không tính"); } },
      { name: "Đổi cấu hình", desc: "Mọi con số lấy từ opt: cửa sổ 2 giây, 4 mẫu, ngưỡng 75%, mở 1 giây, 1 thăm dò, chậm trên 100 ms.",
        run: async e => { const cfg = { windowMs: 2000, minCalls: 4, failRate: 0.75, openMs: 1000, probes: 1, slowMs: 100 }; let h = e.make(cfg); await h.many(2, "ok"); await h.many(2, "net"); h.is("closed", "2/4 lỗi, ngưỡng 75%"); h = e.make(cfg); await h.many(3, "net"); await sleep(2000); await h.call("net"); h.is("closed", "3 lỗi đã quá cửa sổ 2 giây"); h = e.make(cfg); await h.call("ok"); await h.many(2, "net"); await h.call("ok", 101); h.is("open", "3/4 xấu"); await sleep(999); refused(await h.call(), "999 ms"); await sleep(1); const a = h.call("ok", 50), b = h.call("ok", 50); refused(await b, "probes = 1"); await a; h.is("closed", "1 lần tốt là đủ"); } },
      { name: "Ghi mẫu lúc xong", desc: "Lời gọi mất 9 giây rồi lỗi: tuổi của mẫu tính từ lúc nó về, không phải lúc đi.",
        run: async e => { const h = e.make({ slowMs: 60000 }); const ps = []; for (let i = 0; i < 9; i++) ps.push(h.call("net", 9000)); await Promise.all(ps); await sleep(1500); await h.call("net"); h.is("open", "9 mẫu mới 1,5 giây tuổi và 1 mẫu nữa"); } },
    ];
    function metaOf()''')
open(p,'w',encoding='utf8').write(s)

p=r'D:/Temp/claude/s/808512082245/scratchpad/kiem/11-3.mjs';s=open(p,encoding='utf8').read()
r('  ["thăm dò lỗi không mở",','''  ["lỗi cũ lúc đang mở đẩy lùi đồng hồ", "if (myGen !== gen) return;", "if (myGen !== gen) { if (state === \\"open\\") openedAt = now(); return; }"],
  ["404 chậm tính là xấu", "record(myGen, ignored(error) ? null : true)", "record(myGen, ignored(error) ? (now() - start > slowMs ? true : null) : true)"],
  ["số viết cứng: minCalls", "samples.length >= minCalls", "samples.length >= 10"],
  ["số viết cứng: failRate", ">= failRate) to", ">= 0.5) to"],
  ["số viết cứng: windowMs", "t - s.t < windowMs", "t - s.t < 10000"],
  ["số viết cứng: openMs", "now() - openedAt >= openMs", "now() - openedAt >= 5000"],
  ["số viết cứng: probes", "inflight + passed >= probes", "inflight + passed >= 3", "++passed >= probes", "++passed >= 3"],
  ["mẫu đóng dấu lúc đi", "record(myGen, now() - start > slowMs); return value;", "record(myGen, now() - start > slowMs, start); return value;", "record(myGen, ignored(error) ? null : true)", "record(myGen, ignored(error) ? null : true, start)", "function record(myGen, bad) {", "function record(myGen, bad, at) {", "samples.push({ t, bad });", "samples.push({ t: at, bad });"],
  ["thăm dò lỗi không mở",''')
r('    arrow(a, b, label, o = {}) { if (label)','    arrow(a, b, label, o = {}) { if (label && o.color && !["acc", "ok", "bad", "warn", "purple", "blue"].includes(o.color)) issues.push(`${at}: nhãn mũi tên sai màu ${label}`); if (label)')
open(p,'w',encoding='utf8').write(s)
