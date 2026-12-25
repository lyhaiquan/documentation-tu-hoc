/* Khóa Lập trình hệ thống và kernel: bộ máy animation KHỐI 3D (canvas), dùng chung cho mọi bài.

   Mỗi bước chỉ KHAI BÁO cảnh lúc đã xong; bộ máy tự làm chuyển động giữa hai bước: vật cùng `key` trượt từ chỗ cũ sang
   chỗ mới, vật mới hiện ra (hoặc bay ra từ vật khác nếu có `from`), vật mất thì mờ đi. Đừng tự tính theo thời gian.

   HT.scene({ el: "#demo", vb: [960, 560], aria: "…", legend: [["bo","cha"],["coban","con"]], term: true,
     modes: [{ name, sub, steps: [{ n: "lời dẫn", term: [["dòng","p|ok|err|warn"]], v: "câu chốt dưới cảnh", good: 1, bad: 1, d: giây, ...dữ liệu riêng }] }],
     draw(g, S, M, i) { … } })                      // vẽ bước S; tọa độ theo vb

   Vật thể (key duy nhất trong một bước, giữ nguyên key qua các bước để vật tự di chuyển):
     g.plate(key, x, y, r, {label, tone})           bệ hình thoi, tâm (x,y), nửa rộng r (nửa cao = 0,58r); label nằm phía trên
     g.block(key, x, y, {r, h, text, name, sub, tone, from, lift, ghost})   khối; (x,y) là tâm ĐÁY. Đặt trên bệ: cùng x, y của bệ − 12
     g.slab(key, x, y, w, h, {text, sub, tone, icon:"khoa"|"mo", mono, left, ghost})     thanh hộp nhìn thẳng, (x,y) góc trên trái: hợp với chữ dài, mảng, thanh thời gian
     g.cells(key, x, y, cols, rows, {tones:[…], size, title})      lưới ô nhỏ (byte, trang, khung)
     g.pill(key, x, y, text, {tone, icon})          nhãn tròn, tâm (x,y), tự rộng theo chữ
     g.orb(key, x, y, {label, on, r})               quả cầu có vành quay (kernel, CPU); on: đang làm việc
     g.disk(key, x, y, {r, h, name, sub, tone})     hình trụ (đĩa)
     g.clock(key, x, y, r, phần_0..1, {name})       mặt đồng hồ
     g.text(key, x, y, s, {size, tone, align, weight, mono})
     g.wire(key, a, b, {tone, flow, dash, label})   dây cong; a, b là key của vật, "key:t|b|l|r" (trên, dưới, trái, phải) hoặc [x,y]
   Hiệu ứng chỉ sống trong bước đó, at:[từ, tới] tính theo 0..1 của bước:
     g.pulse(khóa_dây, {text, tone, rev, at, stop})   hạt sáng chạy dọc dây; rev: chạy ngược; stop: dừng ở phần nào của dây rồi bật lại
     g.shock(key, {tone, at})                       vòng xung kích quanh vật (lỗi, ngắt)
     g.bolt(a, b, {tone, at})                       tia chớp từ vật a tới vật b (ngắt, gọi kernel)
   Khối có `from` thu nhỏ còn một nửa giữa đường (thu) và bay cao thêm `lift`: chọn lift để nó đi trong khe trống, không đè khối khác.
   Mọi vật nhận thêm at:[từ, tới] để hẹn lúc chuyển động (mặc định [0, .4]) và al (độ mờ 0..1).
   tone: bo (vàng bơ), coban, kem, socola, ok (xanh lá), loi (đỏ), cam, mo (chìm).
   Kiểm tự động: HT.kiem() trả về danh sách lỗi (chữ đè chữ, chữ bị che, tràn ô, ra ngoài khung, khối chồng nhau).          */
(function () {
  const HT = (window.HT = { scenes: [] });
  ["Inter", "Be Vietnam Pro", "JetBrains Mono"].forEach(f => [500, 600, 700].forEach(w => document.fonts.load(`${w} 18px "${f}"`, "aậ").catch(() => {})));
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), K = .577;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, t) => { if (t <= 0 || a === b) return a; if (t >= 1) return b; const p = rgb(a), q = rgb(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, "0")).join(""); };
  /* mặt trên sáng, mặt trên tối, trái trên, trái dưới, phải trên, phải dưới, chữ trên khối, màu nét/ánh sáng (nền tối), màu nét (nền sáng) */
  const TONE = {
    bo: ["#fff0b0", "#f9d667", "#edbd45", "#c9922a", "#d8a236", "#a87419", "#3b2116", "#ffd65c", "#b57a08"],
    coban: ["#7fa3ff", "#4a7af0", "#2d5fdc", "#17409f", "#2450bd", "#0f3080", "#ffffff", "#7ba2ff", "#0047ab"],
    kem: ["#fffaf0", "#f5e5cb", "#e8d0ac", "#c7a67c", "#d6b98f", "#ab875d", "#3b2116", "#ffe9c4", "#8a6238"],
    ok: ["#dcf0b4", "#b4d47c", "#99bd5e", "#6f9238", "#83a84a", "#567528", "#26330f", "#b9e07f", "#4f7f22"],
    loi: ["#ff9d88", "#ef6a50", "#d94e36", "#a5311d", "#bf402a", "#842313", "#ffffff", "#ff7257", "#c43a22"],
    cam: ["#ffcb94", "#f5a052", "#e18735", "#b0601a", "#c87329", "#8f4b10", "#3b2116", "#ffab5e", "#b2620d"],
    socola_t: ["#7a543f", "#64412f", "#523325", "#3a2217", "#452a1d", "#2e1a11", "#fff3d6", "#c9a183", "#7a5a42"],
    socola_s: ["#a9785a", "#8a5c42", "#754a34", "#553223", "#633d2a", "#44271a", "#fff6d9", "#c9a183", "#6b4632"],
    mo_t: ["#4b3124", "#412a1e", "#382319", "#2b1a12", "#301e15", "#24150e", "#d9bfa3", "#9a7a62", "#9a7a62"],
    mo_s: ["#fffaea", "#f8ebc6", "#ecd9a8", "#d8c088", "#e0cb96", "#c9b078", "#6b4c36", "#b99a68", "#a3834f"],
  };
  const sang = () => document.body.dataset.theme === "giay";
  const tone = n => TONE[n] || TONE[n + (sang() ? "_s" : "_t")] || TONE.kem;
  const net = n => tone(n)[sang() ? 8 : 7];
  const muc = () => (sang() ? "#3b2116" : "#fff3d6"), mo = () => (sang() ? "#7a5a42" : "#c9ab8e");
  const rnd = (n, i) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };

  /* ---------- gom khai báo ---------- */
  function gom(W, H) {
    const L = [], fx = [];
    const add = (kind, key, o) => { if (L.some(q => q.key === key)) throw new Error("Trùng key: " + key); L.push({ kind, key, al: 1, ...o }); };
    const g = {
      W, H,
      plate: (key, x, y, r, o = {}) => add("plate", key, { x, y, r, h: 12, tone: "mo", ...o }),
      block: (key, x, y, o = {}) => add("block", key, { x, y, r: 46, h: o.h ?? (o.r || 46), tone: "kem", ...o }),
      slab: (key, x, y, w, h, o = {}) => add("slab", key, { x, y, w, h, dd: 9, tone: "kem", ...o }),
      cells: (key, x, y, cols, rows, o = {}) => add("cells", key, { x, y, cols, rows, size: 16, tones: [], ...o }),
      pill: (key, x, y, text, o = {}) => add("pill", key, { x, y, text, tone: "mo", ...o }),
      orb: (key, x, y, o = {}) => add("orb", key, { x, y, r: 32, onn: o.on ? 1 : 0, ...o }),
      disk: (key, x, y, o = {}) => add("disk", key, { x, y, r: 46, h: 54, tone: "socola", ...o }),
      clock: (key, x, y, r, f, o = {}) => add("clock", key, { x, y, r, f, ...o }),
      text: (key, x, y, text, o = {}) => add("text", key, { x, y, text, size: 17, ...o }),
      wire: (key, a, b, o = {}) => add("wire", key, { a, b, tone: "bo", flow: 1, ...o }),
      pulse: (wire, o = {}) => fx.push({ kind: "pulse", wire, tone: "bo", at: [.1, .7], ...o }),
      shock: (key, o = {}) => fx.push({ kind: "shock", key, tone: "loi", at: [.5, .85], ...o }),
      bolt: (a, b, o = {}) => fx.push({ kind: "bolt", a, b, tone: "bo", at: [.55, .95], ...o }),
    };
    return { g, L, fx };
  }
  const SO = ["x", "y", "r", "h", "w", "dd", "al", "f", "onn", "size"];

  /* ---------- trộn cảnh trước và cảnh này ở phần p ---------- */
  function tron(A, B, p) {
    const pa = new Map(A.map(o => [o.key, o])), out = [];
    const u0 = o => ease(clamp((p - (o.at ? o.at[0] : 0)) / ((o.at ? o.at[1] - o.at[0] : .4) || 1e-6)));
    for (const b of B) {
      const a = pa.get(b.key), u = u0(b); pa.delete(b.key);
      if (a && a.kind === b.kind) {
        const o = { ...(u < .5 ? { ...b, text: a.text, sub: a.sub, name: a.name, label: a.label, icon: a.icon, tones: a.tones, ghost: a.ghost, left: a.left, cols: a.cols, rows: a.rows } : b) };
        SO.forEach(k => { if (typeof b[k] === "number") o[k] = lerp(typeof a[k] === "number" ? a[k] : b[k], b[k], u); });
        o.t0 = a.tone; o.t1 = b.tone; o.tu = u; o.a0 = a.a; o.b0 = a.b; o.a = b.a; o.b = b.b; o.wu = u;
        const xa = Math.hypot((b.x ?? 0) - (a.x ?? 0), (b.y ?? 0) - (a.y ?? 0));
        if (b.kind === "block" && xa > 30) o.y -= Math.sin(Math.PI * u) * (b.lift ?? 40);
        if ((a.text !== b.text || a.tone !== b.tone) && u > 0 && u < 1) o.nay = Math.sin(Math.PI * u);
        out.push(o);
      } else {
        const o = { ...b, t0: b.tone, t1: b.tone, tu: 1, wu: 1, moi: u, al: b.al * u }, src = b.from && (A.find(q => q.key === b.from) || B.find(q => q.key === b.from));
        if (src) { o.x = lerp(src.x, b.x, u); o.y = lerp(src.y, b.y, u) - Math.sin(Math.PI * u) * (b.lift ?? 50); o.al = b.al * clamp(u * 3); if (b.kind === "block") { const z = 1 - (b.thu ?? .5) * Math.sin(Math.PI * u); o.r = b.r * z; o.h = b.h * z; } }
        else if (typeof o.y === "number" && b.kind !== "text") o.y -= (1 - u) * 26;
        out.push(o);
      }
    }
    for (const a of pa.values()) { const u = clamp(p / .25); if (u < 1) out.push({ ...a, t0: a.tone, t1: a.tone, tu: 1, wu: 1, al: a.al * (1 - u), di: 1 }); }
    return out;
  }

  /* ---------- vẽ một khung hình ---------- */
  function ve(c, W, H, L, fx, p, t, scale, S, log) {
    const S0 = sang(), fs = n => Math.max(n, 12.5 / scale), M = new Map(L.filter(o => !o.di).map(o => [o.key, o])); L.filter(o => o.di && !M.has(o.key)).forEach(o => M.set(o.key, o));
    let owner = null, lop = 0;
    const FT = (n, w, mono) => `${w || 700} ${n}px ${mono ? '"JetBrains Mono",monospace' : S0 ? '"Be Vietnam Pro",sans-serif' : "Inter,sans-serif"}`;
    const chu = (s, x, y, n, col, o = {}) => { if (s === undefined || s === null || s === "") return 0; n = fs(n); c.font = FT(n, o.w, o.mono); c.textAlign = o.al || "center"; c.textBaseline = "middle"; const w = c.measureText(s).width; if (o.vien) { c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = S0 ? "#fff6d9" : "#22140e"; c.strokeText(s, x, y + 1); } c.fillStyle = col; c.fillText(s, x, y + 1);
      if (log && c.globalAlpha > .5) { const l = x - (o.al === "left" ? 0 : o.al === "right" ? w : w / 2); log.push({ t: "chu", s: String(s), key: owner, x0: l, x1: l + w, y0: y - n * .5, y1: y + n * .5, max: o.max, i: lop++, troi: o.troi }); } return w; };
    const hinh = (ps, kind) => log && c.globalAlpha > .5 && log.push({ t: "hinh", kind, key: owner, ps, i: lop++ });
    const poly = ps => { c.beginPath(); ps.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
    const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); };
    const mau = (o, i) => mixc(tone(o.t0 || o.tone)[i], tone(o.t1 || o.tone)[i], o.tu ?? 1), sac = o => mixc(net(o.t0 || o.tone), net(o.t1 || o.tone), o.tu ?? 1);
    const quang = (x, y, r, col, a, det = .55) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col + "00"); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, det); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
    const khoa = (x, y, s, col, mo2) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2.6; c.lineCap = "round"; c.save(); if (mo2) { c.translate(4.5, -2); c.rotate(.7); c.translate(-4.5, 2); } c.beginPath(); c.moveTo(-4.5, -1); c.lineTo(-4.5, -5); c.arc(0, -5, 4.5, Math.PI, 0); c.lineTo(4.5, -1); c.stroke(); c.restore(); rr(-8, -2, 16, 12, 3); c.fill(); c.restore(); };
    const lang = o => { const r = o.r, d = r * K, { x, y, h } = o; return [[x - r, y - h], [x, y - h - d], [x + r, y - h], [x + r, y], [x, y + d], [x - r, y]]; };
    const hop = o => { const { x, y } = o, s = 1 + .07 * (o.nay || 0), r = o.r * s, h = o.h * s, d = r * K; c.lineJoin = "round"; c.lineWidth = 5;
      if (o.ghost) { c.save(); c.setLineDash([7, 7]); c.lineWidth = 2; c.strokeStyle = sac(o); c.globalAlpha *= .75; poly(lang(o)); c.stroke(); c.beginPath(); c.moveTo(x - r, y - h); c.lineTo(x, y - h + d); c.lineTo(x + r, y - h); c.moveTo(x, y - h + d); c.lineTo(x, y + d); c.stroke(); c.restore(); return; }
      const mat = (ps, a, b, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = c.strokeStyle = g; poly(ps); c.fill(); c.stroke(); };
      mat([[x - r, y - h], [x, y - h + d], [x, y + d], [x - r, y]], mau(o, 2), mau(o, 3), y - h, y + d); mat([[x + r, y - h], [x, y - h + d], [x, y + d], [x + r, y]], mau(o, 4), mau(o, 5), y - h, y + d); mat([[x, y - h - d], [x + r, y - h], [x, y - h + d], [x - r, y - h]], mau(o, 0), mau(o, 1), y - h - d, y - h + d);
      c.save(); c.lineWidth = 1.5; c.strokeStyle = "#ffffff"; c.globalAlpha *= .35; c.beginPath(); c.moveTo(x - r, y - h); c.lineTo(x, y - h + d); c.lineTo(x + r, y - h); c.stroke(); c.restore(); };
    /* điểm nối dây */
    const rong = o => (o.rongPill || 80) / 2;
    const cong = (ref, kia) => { if (Array.isArray(ref)) return { p: ref, n: null }; let [k, s] = ref.split(":"); const o = M.get(k); if (!o) throw new Error("Dây nối tới vật không có: " + k); const dK = (o.r || 0) * K;
      const B = o.kind === "slab" ? { t: [o.x + o.w / 2, o.y - o.dd], b: [o.x + o.w / 2, o.y + o.h], l: [o.x, o.y + o.h / 2], r: [o.x + o.w + o.dd, o.y + o.h / 2] }
        : o.kind === "cells" ? (() => { const w = o.cols * o.size, h = o.rows * o.size; return { t: [o.x + w / 2, o.y], b: [o.x + w / 2, o.y + h], l: [o.x, o.y + h / 2], r: [o.x + w, o.y + h / 2] }; })()
        : o.kind === "pill" ? { t: [o.x, o.y - 18], b: [o.x, o.y + 18], l: [o.x - rong(o), o.y], r: [o.x + rong(o), o.y] }
        : o.kind === "orb" || o.kind === "clock" ? { t: [o.x, o.y - o.r - 6], b: [o.x, o.y + o.r + 6], l: [o.x - o.r - 6, o.y], r: [o.x + o.r + 6, o.y] }
        : o.kind === "text" ? { t: [o.x, o.y - 14], b: [o.x, o.y + 14], l: [o.x, o.y], r: [o.x, o.y] }
        : { t: [o.x, o.y - o.h - dK + 4], b: [o.x, o.y + dK], l: [o.x - o.r, o.y - o.h / 2], r: [o.x + o.r, o.y - o.h / 2] };
      if (!s) { const q = Array.isArray(kia) ? { x: kia[0], y: kia[1] } : M.get(kia.split(":")[0]) || o, dx = (q.x + (q.w || 0) / 2) - (o.x + (o.w || 0) / 2), dy = q.y - o.y; s = Math.abs(dy) >= Math.abs(dx) * .6 ? (dy > 0 ? "b" : "t") : dx > 0 ? "r" : "l"; }
      return { p: B[s], n: s }; };
    const HU = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] };
    const duong = o => { const X = (r, r0, k, k0) => { const e = cong(r, k); if (o.wu < 1 && r0 !== undefined && String(r0) !== String(r)) { let f; try { f = cong(r0, k0); } catch (x) { return e; } return { p: [lerp(f.p[0], e.p[0], o.wu), lerp(f.p[1], e.p[1], o.wu)], n: e.n }; } return e; };
      const a = X(o.a, o.a0, o.b, o.b0 ?? o.b), b = X(o.b, o.b0, o.a, o.a0 ?? o.a), D = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]), m = o.thang ? 0 : Math.min(D * .42, 130), v = (e, q) => { const n = e.n ? HU[e.n] : [Math.sign(q[0] - e.p[0]) * .7, 0]; return [e.p[0] + n[0] * m, e.p[1] + n[1] * m]; }, c1 = v(a, b.p), c2 = v(b, a.p);
      return Array.from({ length: 41 }, (_, i) => { const u = i / 40, w = 1 - u; return [0, 1].map(k => w * w * w * a.p[k] + 3 * w * w * u * c1[k] + 3 * w * u * u * c2[k] + u * u * u * b.p[k]); }); };
    const dai = ps => { const l = [0]; for (let i = 1; i < ps.length; i++) l.push(l[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1])); return l; };
    const tai = (ps, u) => { const l = dai(ps), d = clamp(u) * l[l.length - 1]; let i = 1; while (i < l.length - 1 && l[i] < d) i++; const v = (d - l[i - 1]) / ((l[i] - l[i - 1]) || 1); return [lerp(ps[i - 1][0], ps[i][0], v), lerp(ps[i - 1][1], ps[i][1], v)]; };
    const net2 = (ps, u) => { const l = dai(ps), d = clamp(u) * l[l.length - 1]; c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < ps.length && l[i] <= d; i++) c.lineTo(...ps[i]); c.lineTo(...tai(ps, u)); c.stroke(); };

    /* nền */
    const bg = c.createRadialGradient(W / 2, H * .55, 60, W / 2, H * .55, W * .66); bg.addColorStop(0, S0 ? "#fffdf2" : "#422a1e"); bg.addColorStop(1, S0 ? "#fdeeb9" : "#1f120c"); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = S0 ? "rgba(150,105,40,.11)" : "rgba(255,225,160,.045)"; c.lineWidth = 1; for (let i = -14; i < 34; i++) { c.beginPath(); c.moveTo(i * 60 - 200, 0); c.lineTo(i * 60 - 200 + H * 1.733, H); c.moveTo(i * 60 + 200, 0); c.lineTo(i * 60 + 200 - H * 1.733, H); c.stroke(); }
    const loai = k => L.filter(o => o.kind === k && o.al > .004), voi = (o, f) => { owner = o.key; c.save(); c.globalAlpha = clamp(o.al); f(o); c.restore(); };
    L.forEach(o => { if (o.kind === "pill") { c.font = FT(fs(16), 600); o.rongPill = c.measureText(o.text).width + (o.icon ? 58 : 34); } });

    loai("plate").forEach(o => voi(o, () => { quang(o.x, o.y + 18, o.r * 1.6, "#000000", S0 ? .16 : .5); hop(o); if (o.label) chu(o.label, o.x, o.y - o.h - o.r * K - 20, o.size || 19, o.mau ? net(o.mau) : muc(), { w: 800 }); }));
    const DAY = new Map();
    loai("wire").forEach(o => voi(o, () => { const ps = duong(o), col = sac(o); DAY.set(o.key, ps); c.lineCap = "round"; c.strokeStyle = col; if (o.dash) c.setLineDash([5, 8]); if (!S0) { c.shadowColor = col; c.shadowBlur = 12; } c.lineWidth = o.width || 3; net2(ps, o.moi ?? 1); c.shadowBlur = 0; c.setLineDash([]);
      if (o.flow && (o.moi ?? 1) >= 1 && !o.di) for (let k = 0; k < 3; k++) { const q = tai(ps, (t * .2 + k / 3) % 1); c.fillStyle = S0 ? "#fffdf2" : "#ffffff"; c.beginPath(); c.arc(q[0], q[1], 2.4, 0, 7); c.fill(); }
      if (o.muiten) { const q = tai(ps, 1), r = tai(ps, .97), a = Math.atan2(q[1] - r[1], q[0] - r[0]); c.fillStyle = col; c.save(); c.globalAlpha *= clamp((o.moi ?? 1) * 4 - 3); c.translate(q[0], q[1]); c.rotate(a); poly([[2, 0], [-12, -7], [-12, 7]]); c.fill(); c.restore(); }
      if (log && o.al > .5) log.push({ t: "day", key: o.key, ps, i: lop++ }); }));

    const TEN = [];
    L.filter(o => ["block", "slab", "cells", "disk", "orb", "clock"].includes(o.kind) && o.al > .004).sort((a, b) => (a.y + (a.kind === "slab" ? a.h : 0)) - (b.y + (b.kind === "slab" ? b.h : 0))).forEach(o => voi(o, () => {
      const kh = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      if (o.kind === "block") { quang(o.x, o.y + 6, o.r * 1.8, o.ghost ? "#000000" : S0 ? "#6b4020" : sac(o), o.ghost ? .1 : S0 ? .22 : .22 + .25 * (o.nay || 0)); hop(o); o.ghost || hinh(lang(o), "block"); chu(o.text, o.x, o.y - o.h, o.ts || Math.min(26, o.r * .52), o.ghost ? mo() : mau(o, 6), { w: 800, mono: o.mono, max: o.r * 1.45 }); TEN.push([o, o.x, o.y + o.r * K + (o.xa || 0)]); }
      if (o.kind === "disk") { const e = o.r * .42; quang(o.x, o.y + 8, o.r * 1.8, "#000000", S0 ? .2 : .5); const g = c.createLinearGradient(o.x - o.r, 0, o.x + o.r, 0); g.addColorStop(0, mau(o, 3)); g.addColorStop(.35, mau(o, 0)); g.addColorStop(1, mau(o, 5)); c.fillStyle = g; c.beginPath(); c.ellipse(o.x, o.y, o.r, e, 0, 0, Math.PI); c.lineTo(o.x - o.r, o.y - o.h); c.ellipse(o.x, o.y - o.h, o.r, e, 0, Math.PI, 0, true); c.fill(); c.strokeStyle = mau(o, 5); c.lineWidth = 2; [.33, .66].forEach(k => { c.beginPath(); c.ellipse(o.x, o.y - o.h * k, o.r, e, 0, 0, Math.PI); c.stroke(); }); c.fillStyle = mau(o, 0); c.beginPath(); c.ellipse(o.x, o.y - o.h, o.r, e, 0, 0, 7); c.fill(); hinh(kh(o.x - o.r, o.y - o.h - e, 2 * o.r, o.h + 2 * e), "disk"); TEN.push([o, o.x, o.y + e]); }
      if (o.kind === "slab") { const { x, y, w, h, dd } = o; if (w < 1) return; if (o.ghost) { c.save(); c.setLineDash([7, 7]); c.lineWidth = 2; c.strokeStyle = sac(o); c.globalAlpha *= .8; rr(x, y, w, h, 7); c.stroke(); c.restore(); } else { c.save(); c.shadowColor = S0 ? "rgba(90,55,20,.3)" : "rgba(0,0,0,.5)"; c.shadowBlur = 14; c.shadowOffsetY = 7; c.fillStyle = mau(o, 3); rr(x, y, w, h, 7); c.fill(); c.restore(); c.lineJoin = "round"; c.lineWidth = 3;
          c.fillStyle = c.strokeStyle = mau(o, 0); poly([[x + 2, y + 1], [x + dd, y - dd + 2], [x + w + dd - 2, y - dd + 2], [x + w - 2, y + 1]]); c.fill(); c.stroke(); c.fillStyle = c.strokeStyle = mau(o, 5); poly([[x + w - 1, y + 2], [x + w + dd - 2, y - dd + 3], [x + w + dd - 2, y + h - dd - 2], [x + w - 1, y + h - 3]]); c.fill(); c.stroke();
          const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mau(o, 1)); g.addColorStop(1, mau(o, 2)); c.fillStyle = g; rr(x, y, w, h, 6); c.fill(); if (o.nay || o.vien) { c.strokeStyle = o.vien ? net(o.vien) : sac(o); c.lineWidth = 3; c.stroke(); } hinh(kh(x, y - dd, w + dd, h + dd), "slab"); }
        const col = o.ghost ? mo() : mau(o, 6), ic = o.icon ? 26 : 0, al = o.left ? "left" : "center", tx = o.left ? x + 14 + ic : x + w / 2 + ic / 2, n = o.ts || 18; if (o.icon) khoa(o.left ? x + 20 : x + 20, y + h / 2 - 2, 1.05, col, o.icon === "mo");
        if (o.sub) { const a = fs(n), b = fs(o.ss || 15); chu(o.text, tx, y + h / 2 - b * .62, n, col, { w: 700, mono: o.mono, al, max: w - 12 - ic }); chu(o.sub, tx, y + h / 2 + a * .62, o.ss || 15, col, { w: 500, al, max: w - 12 - ic, mono: o.monos }); } else chu(o.text, tx, y + h / 2, n, col, { w: 700, mono: o.mono, al, max: w - 12 - ic }); }
      if (o.kind === "cells") { const n = o.cols * o.rows, z = o.size; for (let i = 0; i < n; i++) { const tn = o.tones[i] ?? o.nen ?? "mo", x = o.x + (i % o.cols) * z, y = o.y + Math.floor(i / o.cols) * z; if (!tn) continue; const T = tone(tn), g = c.createLinearGradient(0, y, 0, y + z); g.addColorStop(0, T[1]); g.addColorStop(1, T[2]); c.fillStyle = T[4]; rr(x + 1, y + 3, z - 3, z - 3, 3); c.fill(); c.fillStyle = g; rr(x + 1, y + 1, z - 3, z - 4, 3); c.fill(); } hinh(kh(o.x, o.y, o.cols * z, o.rows * z), "cells"); if (o.title) chu(o.title, o.x + o.cols * z / 2, o.y - 18, 16, muc(), { w: 700 }); }
      if (o.kind === "orb") { const on = o.onn, R = o.r; quang(o.x, o.y + R * 2, R * 3, on > .3 ? "#ffd65c" : "#000000", S0 ? .18 : .3); for (let i = 0; i < 3; i++) { c.save(); c.translate(o.x, o.y); c.rotate(t * (.2 + i * .1) * (i % 2 ? -1 : 1) * (1 + 3 * Math.round(on))); c.strokeStyle = on > .3 ? net("bo") : mo(); c.globalAlpha *= .3 + .55 * on; c.lineWidth = 3; c.setLineDash([R * .7 + i * 8, 13]); c.beginPath(); c.arc(0, 0, R * 1.3 + i * 9, 0, 7); c.stroke(); c.restore(); }
        const g = c.createRadialGradient(o.x - R * .35, o.y - R * .4, 3, o.x, o.y, R * 1.05); g.addColorStop(0, mixc(S0 ? "#fffdf2" : "#a37a5f", "#fff7d6", on)); g.addColorStop(1, mixc(S0 ? "#c9a97a" : "#4a2e20", "#e3a21f", on)); c.fillStyle = g; c.beginPath(); c.arc(o.x, o.y, R, 0, 7); c.fill(); hinh(kh(o.x - R, o.y - R, 2 * R, 2 * R), "orb"); if (o.text) chu(o.text, o.x, o.y, 16, on > .5 || S0 ? "#3b2116" : "#fff3d6", { w: 800, max: 2 * R }); if (o.label) chu(o.label, o.x, o.y - R * 1.3 - 18 - 22, 19, on > .5 ? net("bo") : muc(), { w: 800 }); }
      if (o.kind === "clock") { const R = o.r; quang(o.x, o.y + R, R * 1.6, "#000000", .3); c.fillStyle = S0 ? "#fffdf2" : "#fff3d6"; c.strokeStyle = net("coban"); c.lineWidth = 5; c.beginPath(); c.arc(o.x, o.y, R, 0, 7); c.fill(); c.stroke(); c.fillStyle = TONE.bo[1]; c.beginPath(); c.moveTo(o.x, o.y); c.arc(o.x, o.y, R - 5, -Math.PI / 2, -Math.PI / 2 + o.f * Math.PI * 2); c.closePath(); c.fill(); c.strokeStyle = "#3b2116"; c.lineCap = "round"; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(o.x + Math.cos(a) * (R - 8), o.y + Math.sin(a) * (R - 8)); c.lineTo(o.x + Math.cos(a) * (R - 4), o.y + Math.sin(a) * (R - 4)); c.stroke(); } const a = -Math.PI / 2 + o.f * Math.PI * 2; c.lineWidth = 4; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + Math.cos(a) * (R - 13), o.y + Math.sin(a) * (R - 13)); c.stroke(); hinh(kh(o.x - R, o.y - R, 2 * R, 2 * R), "clock"); TEN.push([o, o.x, o.y + R + 6]); }
    }));
    TEN.forEach(([o, x, y]) => voi(o, () => { if (o.name) chu(o.name, x, y + 8 + fs(17) * .6, 17, muc(), { w: 700 }); if (o.sub) chu(o.sub, x, y + 8 + (o.name ? fs(17) * 1.25 : 0) + fs(16) * .6, 16, o.subTone ? net(o.subTone) : mo(), { w: 600 }); }));
    L.filter(o => o.kind === "wire" && o.label && o.al > .3).forEach(o => voi(o, () => { const q = tai(DAY.get(o.key), o.lu ?? .5); chu(o.label, q[0] + (o.lx || 0), q[1] - 15 + (o.ly || 0), 16, sac(o), { w: 700, vien: 1, troi: 1 }); }));
    loai("pill").forEach(o => voi(o, () => { const w = o.rongPill, h = Math.max(34, fs(16) * 1.75), col = sac(o); c.translate((o.nay || 0) * Math.sin(t * 40) * 2, 0); c.fillStyle = S0 ? "#fffdf2" : "#1b0f09"; c.strokeStyle = col; c.lineWidth = 2.4; rr(o.x - w / 2, o.y - h / 2, w, h, h / 2); c.fill(); if (o.t1 === "loi") { c.save(); c.globalAlpha *= .3; c.fillStyle = net("loi"); c.fill(); c.restore(); } c.stroke(); hinh([[o.x - w / 2, o.y - h / 2], [o.x + w / 2, o.y - h / 2], [o.x + w / 2, o.y + h / 2], [o.x - w / 2, o.y + h / 2]], "pill"); if (o.icon) khoa(o.x - w / 2 + 20, o.y - 2, 1, col, o.icon === "mo"); chu(o.text, o.x + (o.icon ? 11 : 0), o.y, 16, muc(), { w: 600 }); }));
    loai("text").forEach(o => voi(o, () => chu(o.text, o.x, o.y, o.size, o.tone ? sac(o) : muc(), { w: o.weight || 600, al: o.align, mono: o.mono })));

    /* hiệu ứng */
    const tam = k => { const o = M.get(k); if (!o) throw new Error("Hiệu ứng trỏ tới vật không có: " + k); return o.kind === "slab" ? [o.x + o.w / 2, o.y + o.h / 2, o.w / 2] : o.kind === "cells" ? [o.x + o.cols * o.size / 2, o.y + o.rows * o.size / 2, o.cols * o.size / 2] : o.kind === "pill" ? [o.x, o.y, rong(o)] : o.kind === "block" ? [o.x, o.y - o.h / 2, o.r] : [o.x, o.y, o.r || 30]; };
    owner = "fx";
    if (p < 1 || log) for (const f of fx) { const u = clamp((p - f.at[0]) / (f.at[1] - f.at[0])); if (f.kind === "pulse" && !DAY.has(f.wire)) throw new Error("pulse: không có dây " + f.wire); if (f.kind === "bolt") { tam(f.a); tam(f.b); } if (f.kind === "shock") tam(f.key); if (u <= 0 || u >= 1) continue; const col = tone(f.tone)[1], sg = net(f.tone); c.save();
      if (f.kind === "pulse") { let v = ease(u); if (f.stop) v = u < .6 ? f.stop * ease(u / .6) : f.stop * (1 - .35 * Math.sin((u - .6) / .4 * Math.PI)); const q = tai(DAY.get(f.wire), f.rev ? 1 - v : v), s = f.text ? String(f.text) : ""; c.font = FT(fs(16), 800); const w = s ? Math.max(32, c.measureText(s).width + 18) : 18, h = s ? Math.max(32, fs(16) * 1.7) : 18; c.shadowColor = sg; c.shadowBlur = 24; c.fillStyle = col; rr(q[0] - w / 2, q[1] - h / 2, w, h, h / 2); c.fill(); c.shadowBlur = 0; if (s) { c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = tone(f.tone)[6]; c.fillText(s, q[0], q[1] + 1); } }
      if (f.kind === "shock") { const [x, y, r] = tam(f.key); for (let i = 0; i < 3; i++) { const v = clamp(u * 1.5 - i * .24); if (v > 0 && v < 1) { c.globalAlpha = 1 - v; c.strokeStyle = sg; c.lineWidth = 5 * (1 - v) + 1; c.beginPath(); c.ellipse(x, y, r + 60 * v, r * .5 + 42 * v, 0, 0, 7); c.stroke(); } } }
      if (f.kind === "bolt") { const [x0, y0] = tam(f.a), [x1, y1] = tam(f.b), n = 14, dx = x1 - x0, dy = y1 - y0, D = Math.hypot(dx, dy) || 1; c.strokeStyle = sg; c.shadowColor = sg; c.shadowBlur = 18; c.lineWidth = 3.5; c.globalAlpha = u > .8 ? (1 - u) * 5 : 1; const k = Math.floor(t * 16); net2(Array.from({ length: n + 1 }, (_, i) => { const e = i % n ? (rnd(k, i) - .5) * 26 : 0; return [x0 + dx * i / n - dy / D * e, y0 + dy * i / n + dx / D * e]; }), clamp(u * 1.8)); }
      c.restore(); }
    if (S.v) { owner = "v"; c.save(); c.globalAlpha = clamp(p * 3); chu(S.v, W / 2, H - 20, 18, S.good ? net("ok") : S.bad ? net("loi") : net("bo"), { w: 800, max: W - 40 }); c.restore(); }
  }

  /* ---------- khung điều khiển ---------- */
  HT.scene = opt => {
    const host = document.querySelector(opt.el), [W, H] = opt.vb || [960, 560], esc = TC.esc, MO = opt.modes;
    host.classList.add("demo");
    host.innerHTML = `<div class="modes" id="modes">${MO.map((m, i) => `<button class="mode${i ? "" : " on"}" data-m="${i}">${m.name}${m.sub ? `<small>${m.sub}</small>` : ""}</button>`).join("")}</div>
      <canvas class="stage3d" id="stage" role="img" aria-label="${opt.aria || ""}" style="aspect-ratio:${W}/${H}"></canvas>
      ${opt.legend ? `<div class="legend">${opt.legend.map(([k, s]) => `<span class="k ${k}">${s}</span>`).join("")}</div>` : ""}
      <div class="narr"><div class="clock"></div><div class="txt" aria-live="polite"></div></div>
      ${opt.term ? '<div class="below" style="grid-template-columns:1fr"><div class="term"></div></div>' : ""}
      <div class="stepbar" id="stepbar" style="padding-top:12px"></div>
      <div class="ctrl"><button class="cbtn prev">◀ Lùi</button><button class="cbtn play"></button><button class="cbtn next">Tiếp ▶</button><button class="cbtn restart">↺ Từ đầu</button>
        <label>Tốc độ <input type="range" class="speed" min="0.5" max="2" step="0.25" value="1"><span class="spv">1×</span></label></div>`;
    const $ = s => host.querySelector(s), cv = $("canvas"), c = cv.getContext("2d");
    const Q = { m: 0, i: 0, x: 0, chay: !matchMedia("(prefers-reduced-motion:reduce)").matches, thay: false, cuoi: 0, tocdo: 1 }, kho = {};
    const canh = (m, i) => { if (i < 0) return { L: [], fx: [] }; const k = m + "/" + i; if (!kho[k]) { const o = gom(W, H); opt.draw(o.g, MO[m].steps[i], MO[m], i, m); kho[k] = o; } return kho[k]; };
    const D = s => s.d || 2.8, nghi = s => 1.4 + (s.n || "").length * .038;
    const paint = (p, t, log) => { const w = cv.clientWidth || W, d = Math.min(devicePixelRatio || 1, 2), bw = Math.round(w * d); if (cv.width !== bw) { cv.width = bw; cv.height = Math.round(bw * H / W); } c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); const B = canh(Q.m, Q.i), A = Q.i ? canh(Q.m, Q.i - 1) : { L: [] }; ve(c, W, H, tron(A.L, B.L, p), B.fx, p, t, w / W, MO[Q.m].steps[Q.i], log); };
    const chu = () => { const M = MO[Q.m], S = M.steps[Q.i]; $(".narr .clock").textContent = `Bước ${Q.i + 1}/${M.steps.length}`; $(".narr .txt").textContent = S.n; $(".play").textContent = Q.chay ? "❚❚ Dừng" : "▶ Tự chạy"; host.querySelectorAll(".mode").forEach((b, k) => b.classList.toggle("on", k === Q.m)); $("#stepbar").innerHTML = M.steps.map((_, k) => `<button class="${k <= Q.i ? "on" : ""}" data-i="${k}" aria-label="Bước ${k + 1}"></button>`).join("");
      if (opt.term) $(".term").innerHTML = M.steps.slice(0, Q.i + 1).flatMap(s => s.term || []).map(([s, k]) => `<div class="${k || ""}">${esc(s)}</div>`).join("") || "&nbsp;"; };
    const toi = (i, chay) => { Q.i = clamp(i, 0, MO[Q.m].steps.length - 1); Q.x = 0; if (chay !== undefined) Q.chay = chay; chu(); };
    host.querySelectorAll(".mode").forEach(b => (b.onclick = () => { Q.m = +b.dataset.m; toi(0); }));
    $(".prev").onclick = () => toi(Q.i - 1, false); $(".next").onclick = () => toi(Q.i + 1, false); $(".restart").onclick = () => toi(0, true);
    $(".play").onclick = () => { if (!Q.chay && Q.i === MO[Q.m].steps.length - 1) return toi(0, true); Q.chay = !Q.chay; chu(); };
    $("#stepbar").onclick = e => e.target.dataset.i && toi(+e.target.dataset.i, false);
    $(".speed").oninput = e => { Q.tocdo = +e.target.value; $(".spv").textContent = Q.tocdo + "×"; };
    new IntersectionObserver(es => { Q.thay = es[es.length - 1].isIntersecting; }, { threshold: .1 }).observe(cv);
    const vong = now => { const dt = Math.min(.05, (now - Q.cuoi) / 1000) * Q.tocdo; Q.cuoi = now; if (Q.thay && !Q.kiem) { const S = MO[Q.m].steps[Q.i]; Q.x += dt; if (Q.chay && Q.x > D(S) + nghi(S)) { if (Q.i < MO[Q.m].steps.length - 1) toi(Q.i + 1); else { Q.chay = false; chu(); } } paint(clamp(Q.x / D(S)), now / 1000); } requestAnimationFrame(vong); };
    chu(); requestAnimationFrame(vong);
    const sc = { opt, host, cv, W, H, dat(m, i, p = 1, t = 3) { Q.m = m; Q.i = i; Q.x = p * D(MO[m].steps[i]); Q.chay = false; chu(); paint(p, t); }, soi(m, i, p) { const cu = { ...Q }, log = []; Q.m = m; Q.i = i; try { paint(p, 3, log); } finally { Object.assign(Q, cu); } return log; }, khoa(v) { Q.kiem = v; } };
    HT.scenes.push(sc); return sc;
  };

  /* ---------- tự kiểm: mọi chế độ, mọi bước ---------- */
  const trong = (ps, x, y) => { let r = false; for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) { const [a, b] = ps[i], [d, e] = ps[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) r = !r; } return r; };
  HT.kiem = () => { const E = new Set();
    for (const sc of HT.scenes) { sc.khoa(true); sc.opt.modes.forEach((M, m) => M.steps.forEach((S, i) => { const noi = `${M.name} · bước ${i + 1}`;
      for (const p of [1, .2, .35, .5, .7]) { let G; try { G = sc.soi(m, i, p); } catch (x) { E.add(`${noi}: LỖI ${x.message}`); break; } const cuoi = p === 1, tag = cuoi ? noi : `${noi} (đang chạy ${p})`, C = G.filter(o => o.t === "chu"), HH = G.filter(o => o.t === "hinh"), DD = G.filter(o => o.t === "day"); let co = 0;
        const bao = s => { co++; E.add(`${tag}: ${s}`); };
        C.forEach((a, k) => { if (a.x0 < 3 || a.x1 > sc.W - 3 || a.y0 < 2 || a.y1 > sc.H - 2) bao(`chữ ra ngoài khung "${a.s}"`); if (cuoi && a.max && a.x1 - a.x0 > a.max) bao(`chữ tràn ô "${a.s}" (${Math.round(a.x1 - a.x0)} > ${Math.round(a.max)})`);
          if (cuoi) C.slice(k + 1).forEach(b => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (w > 2 && h > 2) bao(`chữ đè chữ "${a.s}" / "${b.s}"`); });
          HH.forEach(o => { if (o.key === a.key) return; if (o.i < a.i && !(["v"].includes(a.key) || a.max === undefined)) return; let n = 0; for (let q = 0; q <= 8; q++) for (const y of [a.y0 + 2, (a.y0 + a.y1) / 2, a.y1 - 2]) if (trong(o.ps, lerp(a.x0 + 1, a.x1 - 1, q / 8), y)) n++; if (n > (cuoi ? 0 : 5) && !a.troi) bao(`"${a.s}" chạm ${o.kind} ${o.key}`); });
          if (cuoi && a.max === undefined && !a.troi) DD.forEach(d => { if (d.key === a.key || HH.some(o => o.key === a.key && o.kind === "pill")) return; if (d.ps.some(q => q[0] > a.x0 && q[0] < a.x1 && q[1] > a.y0 + 2 && q[1] < a.y1 - 2)) bao(`dây ${d.key} cắt qua chữ "${a.s}"`); }); });
        if (cuoi) HH.forEach((a, k) => { a.ps.forEach(q => { if (q[0] < 2 || q[0] > sc.W - 2 || q[1] < 0 || q[1] > sc.H - 2) bao(`vật ra ngoài khung ${a.key}`); }); HH.slice(k + 1).forEach(b => { let n = 0; for (const [P, R] of [[a.ps, b.ps], [b.ps, a.ps]]) { const cx = P.reduce((s, q) => s + q[0], 0) / P.length, cy = P.reduce((s, q) => s + q[1], 0) / P.length; P.concat([[cx, cy]]).forEach(q => { if (trong(R, lerp(cx, q[0], .93), lerp(cy, q[1], .93))) n++; }); } const O = sc.opt.chong || []; if (n && !O.some(([x, y]) => (a.key.startsWith(x) && b.key.startsWith(y)) || (a.key.startsWith(y) && b.key.startsWith(x)))) bao(`vật chồng nhau ${a.key} / ${b.key}`); }); });
        if (co && cuoi) break; } })); sc.khoa(false); }
    return [...E]; };
})();
