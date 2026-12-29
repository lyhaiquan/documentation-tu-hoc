/* Khóa Container và Kubernetes: sơ đồ theo tầng, dùng chung cho mọi bài. Nạp sau tc-core.js.

   CT.scene({ el, cao, tang, khoi, pod, duong, modes })
     tang : [{ ten, d (chiều sâu), o: [[x0, x1], …] các tấm, con: [tên từng tấm], nhan: [x, y] tính từ mép trái tấm, can: "left"|"center" }]
     khoi : [[id, tầng, x, y, w, h, tên, mô tả, loại hình]]      loại hình: khóa của HINH
     pod  : [[id, tầng, x, y, tên, ip, mô tả]]                   vẽ hộp container trong khung nét đứt; ip là dòng chữ nhỏ tùy ý, tối đa 11 ký tự
     duong: { "a>b": { cx, kieu, xa, xb, l } }  cx: hành lang dọc khi vượt tầng; kieu "mang": chạy qua tầng `qua`; xa, xb: lệch hai đầu; l: lệch độ cao đoạn ngang
     hopPhu: [tên các hộp tô màu thứ hai], mặc định ["web"]
     modes: [{ ten, phu, mau, hinh: "thu"|"thoi"|"tron", giau: ["tầng.tấm" không vẽ ở cảnh này], tenTam: { "tầng.tấm": tên khác }, co: [pod có mặt], steps: [bước] }]
     bước : { t: tựa, n: lời dẫn, d: [["a>b", nhãn, { ve: 1 đi ngược, mau, loi: 1 rơi giữa đường, o: 0..1 vị trí nhãn }]], co, sang: [khối sáng thêm], an: [khối chưa tồn tại, vẽ mờ],
              tenK: { khối: tên mới ở bước này }, mauK: { khối: "xanh"|"do"… }, mat: [khối vắng hẳn, không vẽ],
              nhan: { pod hoặc khối: chữ thứ hai (khối cao từ 44 trở lên) }, bang: { ten, h: [[nhãn, giá trị | [cũ, mới], "loi"|"duoc"]] } }
     Hạt chạy nối tiếp qua các đường theo thứ tự trong d; đường nào có { ss: 1 } thì chạy song song từ đầu.
   Bước có thể khai bo: ["a>b"]: từ bước này, không vẽ lại đường cũ a>b nữa (quan hệ đã bị cắt).
   Tọa độ: x 0..1000, y 0..d của tầng. CT.kiem() soi mọi bước ở cả hai kiểu nhìn, trả về danh sách lỗi (rỗng là đạt). */
(function () {
  const CT = (window.CT = { scenes: [] }), FONT = '"Be Vietnam Pro",sans-serif';
  const THEME = CT.THEME = [
    { ten: "Đêm xanh", nen: "#0e1526", tam: "#17213a", mat: "#17213a", day: "#111a2f", khoi: "#2a3960", chu: "#e9effc", phu: "#a3b1d0", ke: "#2f3f66", duong: "#4a5b87", toi: "#050915", bong: "#0006", hop: "#ffcb6b", chuHop: "#2b1f05", db: "#8f9dff", chuDb: "#10153a", vang: "#ffcb6b", coban: "#74b9ff", cam: "#ffa27f", do: "#ff7d8c", xanh: "#74e0b8", code: "#0a101e" },
    { ten: "Hoàng hôn", nen: "#211831", tam: "#2e2245", mat: "#2e2245", day: "#261b3a", khoi: "#4a386b", chu: "#f8effb", phu: "#c3b0d6", ke: "#4b3a6b", duong: "#6d5894", toi: "#0f0819", bong: "#0006", hop: "#ffb088", chuHop: "#3a1608", db: "#c3a2ff", chuDb: "#26124d", vang: "#ffc48a", coban: "#c0a6ff", cam: "#ff9fb8", do: "#ff7f86", xanh: "#7fe0d0", code: "#170f24" },
    { ten: "Rừng đêm", nen: "#0d1f1c", tam: "#142d28", mat: "#142d28", day: "#102621", khoi: "#22483f", chu: "#e8f6ee", phu: "#a0c2b4", ke: "#295247", duong: "#447567", toi: "#04100d", bong: "#0006", hop: "#f4dc7c", chuHop: "#2c2606", db: "#7fc7e8", chuDb: "#07293a", vang: "#f4dc7c", coban: "#86d0f2", cam: "#f5b183", do: "#f58d7c", xanh: "#8ce8a5", code: "#081613" },
    { ten: "Mây sáng", nen: "#eaeffa", tam: "#ffffff", mat: "#ffffff", day: "#cfd9ee", khoi: "#dfe7f8", chu: "#1b2745", phu: "#56648a", ke: "#cdd7ec", duong: "#a9b7d6", toi: "#5a6da0", bong: "#3b559426", hop: "#ffc44d", chuHop: "#332200", db: "#4d6bf0", chuDb: "#ffffff", vang: "#a05e00", coban: "#2458e0", cam: "#b8401b", do: "#c42a42", xanh: "#0a7353", code: "#1b2745", nhat: 1 },
    { ten: "Bơ và coban", nen: "#fbeec6", tam: "#fffaea", mat: "#fffaea", day: "#ecd9a2", khoi: "#f6e4ac", chu: "#40261a", phu: "#73553f", ke: "#ead9a8", duong: "#cdb482", toi: "#8a6236", bong: "#7a521f2b", hop: "#5b3827", chuHop: "#fff3cf", db: "#1f4fc9", chuDb: "#ffffff", vang: "#8a5000", coban: "#1f4fc9", cam: "#a34416", do: "#b02c20", xanh: "#28693d", code: "#2f1b11", nhat: 1 }
  ];
  let T = THEME[0], iT = 0;
  const pha = (a, b, u) => { const h = x => x[0] === "r" ? x.match(/\d+/g).map(Number) : [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = h(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * u)).join() + ")"; };

  /* ---------- 5 bộ màu cho cả trang, nút chọn nằm ở thanh trên ---------- */
  const nut = document.createElement("div"); nut.className = "ct-mau"; nut.setAttribute("role", "group"); nut.setAttribute("aria-label", "Chọn bộ màu");
  THEME.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.title = t.ten; b.setAttribute("aria-label", t.ten); for (const m of [t.nhat ? t.nen : t.khoi, t.hop, t.db]) { const e = document.createElement("i"); e.style.background = m; b.append(e); } b.onclick = () => CT.datMau(i); nut.append(b); });
  CT.datMau = i => {
    iT = i; T = THEME[i]; const B = document.body; B.dataset.theme = T.nhat ? "giay" : "toi"; document.documentElement.style.colorScheme = T.nhat ? "light" : "dark";
    const nhan = T.nhat ? T.coban : T.vang, V = { bg: T.nen, panel: T.tam, panel2: pha(T.tam, T.khoi, T.nhat ? .55 : .45), line: T.ke, text: T.chu, muted: T.phu, accent: nhan, "accent-t": nhan, code: T.code, hit: T.xanh, "hit-t": T.xanh, miss: T.cam, "miss-t": T.cam, fail: T.do, "fail-t": T.do, refresh: T.db, "refresh-t": T.db, wait: T.coban, "wait-t": T.coban, ent: T.khoi, entline: T.duong, link: T.coban, nut: nhan, "chu-nut": T.nhat ? "#ffffff" : T.nen };
    for (const n in V) B.style.setProperty("--" + n, V[n]);
    [...nut.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); try { localStorage.setItem("luong-tang-mau", i); } catch (e) {} CT.scenes.forEach(s => s.mauMoi());
  };
  (document.querySelector(".top .in") || document.body).append(nut);
  { let i = 0; try { i = +localStorage.getItem("luong-tang-mau") || 0; } catch (e) {} CT.datMau(THEME[i] ? i : 0); }

  /* ---------- mỗi loại ô một hình; điểm tính theo nửa rộng, nửa cao (-1..1) ---------- */
  const cung = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const HINH = CT.HINH = {
    vien: b => { const e = b.h / b.w, q = []; for (const d of [1, -1]) q.push(...cung(14, i => { const a = -Math.PI / 2 + i * Math.PI; return [d * (1 - e + Math.cos(a) * e), d * Math.sin(a)]; })); return q; },
    lenh: b => { const e = 26 / b.w; return [[-1, -1], [1 - e, -1], [1, -.32], [1, 1], [-1, 1]]; },
    muiten: b => { const e = 34 / b.w; return [[-1, -1], [1 - e, -1], [1, 0], [1 - e, 1], [-1, 1]]; },
    nha: () => [[0, -1.32], [1, -.55], [1, 1], [-1, 1], [-1, -.55]],
    tru: (b, k) => [...cung(18, i => Math.PI + i * Math.PI), ...cung(18, i => i * Math.PI)].map((a, i) => { const c = Math.cos(a), s = Math.sin(a), y = i < 19 ? -.7 + s * .3 : .7 + s * .3; return [c, y + (s - y) * k]; }),
    luc: b => { const e = 34 / b.w; return [[-1 + e, -1], [1 - e, -1], [1, 0], [1 - e, 1], [-1 + e, 1], [-1, 0]]; },
    rang: b => { const n = 5, q = [], v = 1.2, l = .84; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, c = 2 / n; q.push([a + c * .16, -l], [a + c * .28, -v], [a + c * .72, -v], [a + c * .84, -l]); } q.push([1, -l], [1, l]); for (let i = n - 1; i >= 0; i--) { const a = -1 + 2 * i / n, c = 2 / n; q.push([a + c * .84, l], [a + c * .72, v], [a + c * .28, v], [a + c * .16, l]); } q.push([-1, l], [-1, -l]); return q; },
    thoi: () => [[0, -1], [1, 0], [0, 1], [-1, 0]],
    pheu: b => { const e = 32 / b.w; return [[-1, -1], [1, -1], [1 - e, 1], [-1 + e, 1]]; },
    ve: b => { const q = [[-1, -1], [1, -1]], e = 15 / b.w; for (const d of [1, -1]) { q.push(...cung(8, i => { const a = -Math.PI / 2 + i * Math.PI; return [d * (1 - Math.cos(a) * e), d * Math.sin(a) * .46]; })); if (d > 0) q.push([1, 1], [-1, 1]); } return q; },
    khien: () => [[-1, -1], [1, -1], [1, .3], [0, 1.3], [-1, .3]],
    vat: b => { const e = 24 / b.w; return [[-1 + e, -1], [1 - e, -1], [1, -.36], [1, .36], [1 - e, 1], [-1 + e, 1], [-1, .36], [-1, -.36]]; },
    xien: b => { const e = 30 / b.w; return [[-1 + e, -1], [1, -1], [1 - e, 1], [-1, 1]]; },
    khuyet: b => { const e = 16 / b.w, u = .58; return [[-1 + e, -1], [1 - e, -1], [1 - e, -u], [1, -u], [1, u], [1 - e, u], [1 - e, 1], [-1 + e, 1], [-1 + e, u], [-1, u], [-1, -u], [-1 + e, -u]]; },
    bien: b => { const e = 30 / b.w; return [[-1, -1], [1 - e, -1], [1, 0], [1 - e, 1], [-1, 1], [-1 + e, 0]]; },              /* kube-proxy: biển chỉ đường */
    so: b => { const e = 22 / b.w; return [[-1, -1], [-e, -1], [0, -.66], [e, -1], [1, -1], [1, 1], [e, 1], [0, 1.28], [-e, 1], [-1, 1]]; },  /* conntrack: cuốn sổ mở */
    bac: b => { const e = 34 / b.w; return [[-1, -1], [1 - 2 * e, -1], [1 - 2 * e, -.34], [1 - e, -.34], [1 - e, .34], [1, .34], [1, 1], [-1, 1]]; },  /* EndpointSlice: danh sách xếp bậc */
    hop: () => [[-1, -1], [1, -1], [1, 1], [-1, 1]],
    lop: b => { const e = 14 / b.w, m = 22 / b.w, u = 9 / b.h; return [[-1, -1], [-1 + m, -1], [-1 + m + e, -1 + u], [-1 + 3 * m, -1 + u], [-1 + 3 * m + e, -1], [1, -1], [1, 1], [-1 + 3 * m + e, 1], [-1 + 3 * m, 1 + u], [-1 + m + e, 1 + u], [-1 + m, 1], [-1, 1]]; },  /* lớp image: tấm có ngàm để xếp chồng */
    tep: b => { const e = 30 / b.w; return [[-1, -1], [1 - e, -1], [1, -1 + 30 / b.h], [1, 1], [-1, 1]]; },                /* file, manifest, cấu hình: tờ giấy gập góc */
    kinh: b => { const e = b.h / b.w; return cung(40, i => { const a = i * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a); return [Math.sign(c) * (Math.abs(c) ** .55), n]; }).slice(0, 40); },  /* góc nhìn gộp: mắt kính */
    nhan: b => { const e = 26 / b.w; return [[-1 + e, -1], [1, -1], [1, 1], [-1 + e, 1], [-1, 0]]; }                        /* tag: nhãn dán */
  };
  const BO = { vien: 0, tru: 0, ve: 3, rang: 3, khuyet: 4, hop: 11, thoi: 9, so: 4, bac: 4, lop: 3, tep: 5, kinh: 0, nhan: 5 }, HEP = { thoi: .72, pheu: .8, muiten: .82, luc: .82, xien: .86, khuyet: .9, bien: .74, bac: .74, kinh: .86, nhan: .82, tep: .84 };

  const mem = (ps, r = 18) => { /* bo góc, trả về dãy điểm dày để hạt chạy đều */
    const q = ps.filter((p, i) => !i || Math.hypot(p[0] - ps[i - 1][0], p[1] - ps[i - 1][1]) > 1), kq = [q[0]];
    for (let i = 1; i < q.length - 1; i++) { const a = q[i - 1], b = q[i], e = q[i + 1], da = Math.hypot(a[0] - b[0], a[1] - b[1]), de = Math.hypot(e[0] - b[0], e[1] - b[1]), u = Math.min(r, da / 2, de / 2), A = [b[0] + (a[0] - b[0]) * u / da, b[1] + (a[1] - b[1]) * u / da], E = [b[0] + (e[0] - b[0]) * u / de, b[1] + (e[1] - b[1]) * u / de]; for (let j = 0; j <= 5; j++) { const t = j / 5; kq.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * b[0] + t * t * E[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * b[1] + t * t * E[1]]); } }
    if (q.length > 1) kq.push(q[q.length - 1]); const L = [0]; for (let i = 1; i < kq.length; i++) L.push(L[i - 1] + Math.hypot(kq[i][0] - kq[i - 1][0], kq[i][1] - kq[i - 1][1])); return { p: kq, L, dai: L[L.length - 1], goc: q };
  };
  const taiDo = (m, d) => { d = Math.max(0, Math.min(m.dai, d)); let i = 1; while (i < m.L.length - 1 && m.L[i] < d) i++; const u = (d - m.L[i - 1]) / (m.L[i] - m.L[i - 1] || 1), a = m.p[i - 1], b = m.p[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const the = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
  const NHO = matchMedia("(prefers-reduced-motion: reduce)").matches;

  CT.scene = opt => {
    const HOP2 = opt.hopPhu || ["web"], TANG = opt.tang, D = opt.duong, M = opt.modes, K = {}, MIN = opt.rong || 920, CAO0 = opt.cao || 560;
    opt.khoi.forEach(([id, t, x, y, w, h, ten, ta, loai]) => { if (!HINH[loai]) throw new Error("không có hình " + loai); K[id] = { id, t, x, y, w, h, ten, ta, loai }; });
    (opt.pod || []).forEach(([id, t, x, y, ten, ip, ta]) => (K[id] = { id, t, x, y, w: 134, h: 66, ten, ip, ta, pod: true, loai: "hop" }));
    M.forEach(m => m.steps.forEach(b => { for (const i of [...(b.co || []), ...(b.sang || []), ...(b.an || []), ...(b.mat || []), ...[b.tenK, b.mauK, b.nhan].flatMap(o => Object.keys(o || {}))]) if (!K[i]) throw new Error("khối chưa khai: " + i); }));
    M.forEach(m => m.steps.forEach(b => b.d.forEach(([d]) => { if (!D[d] || d.split(">").some(i => !K[i])) throw new Error("đường chưa khai: " + d); })));

    /* ---- khung trang ---- */
    const host = document.querySelector(opt.el); host.classList.add("demo"); host.replaceChildren();
    const tab = the("div", "modes"), san = the("div", "ct-san"), c = the("canvas"), g = c.getContext("2d"), than = the("div", "ct-than"), ben = the("div", "ct-ben"), dk = the("div", "ct-dk"), doc = the("div", "ct-doc"), ke = the("div", "ct-ke"), bang = the("div", "ct-bang"), thanh = the("div", "stepbar"), ctrl = the("div", "ctrl"), tt = the("p", "ct-tt", "Bấm vào một khối để xem nó làm gì.");
    ke.setAttribute("aria-live", "polite"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Sơ đồ theo tầng; lời dẫn của từng bước nằm trong bảng đi kèm"); san.append(c); dk.append(ctrl, thanh); doc.append(ke, bang, tt); ben.append(dk, doc); than.append(san, ben); host.append(tab, than);
    const nutTab = M.map((m, i) => { const b = the("button", "mode", m.ten); b.type = "button"; if (m.phu) b.append(the("small", "", m.phu)); b.onclick = () => { iL = i; iB = 0; ghi(); }; tab.append(b); return b; });
    const nutC = (t, f, cl) => { const b = the("button", "cbtn" + (cl ? " " + cl : ""), t); b.type = "button"; b.onclick = f; return b; };
    const lui = nutC("Lùi", () => { chay(false); if (iB) buoc(-1); }), choi = nutC("Tự chạy", () => chay(!tu), "play"), toi = nutC("Tiếp", () => { chay(false); buoc(1); }), cach = the("span", "cach"), kieu = [nutC("Phẳng 2D", () => datK(0)), nutC("Nghiêng 3D", () => datK(1))]; cach.append(...kieu); ctrl.append(lui, choi, toi); ben.append(cach);

    /* ---- phép chiếu: k = 0 phẳng, k = 1 nghiêng ---- */
    let iL = 0, iB = 0, tB = 0, gio = 0, tu = false, chon = null, k = 0, kd = 0, W = 0, H = 0, z = 1, caoCu = 0, s = 1, ox = 0, cd = 1, tren = [], soi = null; const hien = {};
    const NGANG = matchMedia("(min-width: 1160px)"), thanhTren = document.querySelector(".top"); /* đủ rộng: bảng điều khiển nằm bên phải, cả khối vừa một màn hình */
    const boTri = () => {
      const rong = san.clientWidth; H = CAO0; z = NGANG.matches ? Math.min(1, Math.max(.85, Math.min(rong / MIN, (innerHeight - (thanhTren ? thanhTren.offsetHeight : 0) - tab.offsetHeight - 14) / H))) : 1; /* z: thu cả hình, không dưới 0,85 để chữ còn đọc được */
      W = Math.max(rong / z, MIN); const r = Math.min(devicePixelRatio || 1, 2) * z; if (caoCu !== H * z) { caoCu = H * z; host.style.setProperty("--cao", caoCu + "px"); }
      if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); c.style.width = W * z + "px"; c.style.height = H * z + "px"; } g.setTransform(r, 0, 0, r, 0, 0);
      s = Math.min(1.3, (W - 16) / (1000 + 90 * k)); ox = (W - (1000 + 84 * k) * s) / 2; const tong = TANG.reduce((a, t) => a + t.d, 0), n = TANG.length - 1; cd = Math.min(1.25, (H - 58 - n * 42) / tong) * (1 - .36 * k);
      const ho = (H - 40 - 18 * k - tong * cd) / n; let y = 14 + 16 * k; tren = TANG.map(t => { const a = y; y += t.d * cd + ho; return a; });
    };
    const P = (t, x, y, z = 0) => [ox + (x + k * .55 * (TANG[t].d - y)) * s, tren[t] + y * cd - z * k], duoiT = t => tren[t] + TANG[t].d * cd, khe = (t, l = 0) => (duoiT(t) + tren[t + 1]) / 2 + l, CAO = b => b.pod ? 24 : 11;
    const duong = ten => {
      const [a, b] = ten.split(">").map(i => K[i]), o = D[ten], l = o.l || 0, p = (q, dy, dx = 0) => P(q.t, q.x + dx, q.y + dy * (q.h / 2 - (q.pod ? 0 : 5)));
      if (o.kieu === "mang") { const A = p(a, 1, o.xa), B = p(b, 1, o.xb), y = P(o.qua, 0, TANG[o.qua].d / 2)[1] + l; return [A, [A[0], y], [B[0], y], B]; }
      if (o.kieu === "tren") { const A = p(a, -1, o.xa), B = p(b, -1, o.xb), y = tren[a.t] - 7 - 5 * k + l; return [A, [A[0], y], [B[0], y], B]; }
      if (a.t === b.t) { const r = b.x > a.x ? 1 : -1; return [P(a.t, a.x + r * (a.w / 2 - 10), a.y), P(b.t, b.x - r * (b.w / 2 - 10), b.y)]; }
      if (a.t > b.t) { const A = p(a, -1, o.xa), B = p(b, 1, o.xb), y = khe(b.t, l); return [A, [A[0], y], [B[0], y], B]; }
      const A = p(a, 1, o.xa), B = p(b, -1, o.xb); if (o.cx == null) { const y = khe(a.t, l); return [A, [A[0], y], [B[0], y], B]; }
      const m = Math.floor((a.t + b.t) / 2), x = P(m, o.cx, TANG[m].d / 2)[0], y1 = khe(a.t, l), y2 = khe(b.t - 1, o.l2 || 0); return [A, [A[0], y1], [x, y1], [x, y2], [B[0], y2], B];
    };

    /* ---- nét vẽ ---- */
    const da = (ps, to, vien, day = 1, bo = 0) => { g.beginPath(); if (bo) { const n = ps.length; g.moveTo((ps[0][0] + ps[n - 1][0]) / 2, (ps[0][1] + ps[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = ps[i], b = ps[(i + 1) % n], z = ps[(i + n - 1) % n]; g.arcTo(a[0], a[1], b[0], b[1], Math.min(bo, Math.hypot(a[0] - b[0], a[1] - b[1]) / 2, Math.hypot(a[0] - z[0], a[1] - z[1]) / 2)); } } else ps.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.closePath(); if (to) { g.fillStyle = to; g.fill(); } if (vien) { g.strokeStyle = vien; g.lineWidth = day; g.stroke(); } };
    const o4 = (t, x0, x1, y0, y1, z = 0) => [P(t, x0, y0, z), P(t, x1, y0, z), P(t, x1, y1, z), P(t, x0, y1, z)];
    const bong = (m, y) => { g.shadowColor = T.bong; g.shadowBlur = m * 2; g.shadowOffsetY = y * 2; }, hetBong = () => { g.shadowColor = "#0000"; g.shadowBlur = g.shadowOffsetY = 0; };
    const rongChu = (t, co, dam = 500) => { g.font = `${dam} ${co}px ${FONT}`; return g.measureText(t).width; };
    const chu = (t, x, y, co, mau, can = "center", dam = 500, loai = "chu") => { const w = rongChu(t, co, dam); g.textAlign = can; g.textBaseline = "middle"; g.fillStyle = mau; g.fillText(t, x, y); if (soi) { const x0 = can === "center" ? x - w / 2 : x; soi.chu.push({ t, loai, x0, x1: x0 + w, y0: y - co * .5, y1: y + co * .5 }); } };
    const lat = (b, z, no = 0) => HINH[b.loai](b, k).map(([u, v]) => P(b.t, b.x + u * (b.w / 2 + no), b.y + v * (b.h / 2 + no), z));
    const hopKhoi = (b, mau, vien, z) => { const l = b.loai, bo = (BO[l] ?? 7) * (1 - .25 * k), cao = z * k;
      bong(7, 3); da(lat(b, 0), pha(mau, T.toi, .4), null, 1, bo); hetBong(); for (let h = 1; h < cao; h++) da(lat(b, h / k), pha(mau, T.toi, .42 - .14 * h / cao), null, 1, bo); da(lat(b, z), mau, vien, 1.8, bo);
      if (l === "tru" && k < .98) { const ga = g.globalAlpha; g.globalAlpha = ga * (1 - k); da(cung(40, i => { const a = i * 6.2832; return P(b.t, b.x + Math.cos(a) * b.w / 2, b.y + (-.7 + Math.sin(a) * .3) * b.h / 2, z); }), pha(mau, T.nhat ? "#ffffff" : T.chu, .25), vien, 1.4); g.globalAlpha = ga; } };
    const net = (m, md, dd) => { g.beginPath(); m.p.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.strokeStyle = md; g.lineWidth = dd; g.stroke(); };
    const hat = (q, md, h) => { g.fillStyle = md; if (h === "thoi") { g.beginPath(); g.moveTo(q[0], q[1] - 5); g.lineTo(q[0] + 5, q[1]); g.lineTo(q[0], q[1] + 5); g.lineTo(q[0] - 5, q[1]); g.fill(); } else if (h === "thu") { g.beginPath(); g.roundRect(q[0] - 9, q[1] - 6, 18, 12, 2.5); g.fill(); g.strokeStyle = T.nen; g.lineWidth = 1.3; g.beginPath(); g.moveTo(q[0] - 8, q[1] - 5); g.lineTo(q[0], q[1] + 1); g.lineTo(q[0] + 8, q[1] - 5); g.stroke(); } else { g.beginPath(); g.arc(q[0], q[1], 4.4, 0, 7); g.fill(); } };

    const ve = () => {
      boTri(); g.clearRect(0, 0, W, H); const L = M[iL], st = L.steps[iB], mauC = st.mau || L.mau, cham = new Set(st.sang || []); st.d.forEach(([d]) => d.split(">").forEach(i => cham.add(i)));
      const ten = [], bo = 18 * (1 - .2 * k);
      TANG.forEach((t, i) => t.o.forEach(([a, b], j) => { if ((L.giau || []).includes(i + "." + j)) return; bong(12, 4); da(o4(i, a, b, 0, t.d, -8), T.day, null, 1, bo); hetBong(); if (k > .02) for (let h = -7; h < 0; h++) da(o4(i, a, b, 0, t.d, h), T.day, null, 1, bo); da(o4(i, a, b, 0, t.d), T.mat, null, 1, bo);
        const tx = (L.tenTam || {})[i + "." + j] ?? (t.con ? t.con[j] : t.ten); if (tx) { const v = Array.isArray(t.nhan[0]) ? t.nhan[j] : t.nhan, q = P(i, a + v[0], v[1]), can = t.can || "left", dai = rongChu(tx, 13) / (can === "center" ? 2 : 1); q[0] = Math.min(q[0], P(i, b, v[1])[0] - dai - 8); /* hình hẹp: kéo tên tầng vào trong mép tấm */ ten.push([tx, q[0], q[1], 13, T.phu, can, 500, "tầng"]); } }));
      g.lineJoin = "round"; const cu = new Set(); for (let i = 0; i < iB; i++) { L.steps[i].d.forEach(([d]) => cu.add(d)); (L.steps[i + 1].bo || []).forEach(d => cu.delete(d)); } st.d.forEach(([d]) => cu.delete(d)); const vang = new Set([...(st.an || []), ...(st.mat || [])]); cu.forEach(d => { if (d.split(">").every(i => !vang.has(i)) && d.split(">").every(i => !K[i].pod || (st.co || L.co || []).includes(i))) net(mem(duong(d)), T.duong, 1.5); });
      let cong = 0; const ds = st.d.map(([d, t, o = {}]) => { const m = mem(duong(d)), x = { d, m, t, ...o, md: T[o.loi ? "do" : o.mau || mauC], tu: o.ss ? 0 : cong }; if (o.ss) cong = Math.max(cong, m.dai); else cong += m.dai; return x; });
      ds.forEach(x => net(x.m, pha(T.mat, x.md, T.nhat ? .34 : .42), 5)); ten.forEach(a => chu(...a));
      const nh = L.hinh === "thu" ? 78 : 46, vt = 120; ds.forEach(x => { for (let e = (gio * vt) % nh - nh; e < x.tu + x.m.dai; e += nh) { const f0 = e - x.tu; if (f0 < 0) continue; if (x.loi && f0 > x.m.dai * (x.loi === 1 ? .82 : x.loi)) continue; const q = taiDo(x.m, x.ve ? x.m.dai - f0 : f0), u = taiDo(x.m, x.ve ? x.m.dai - f0 + 16 : f0 - 16), gr = g.createLinearGradient(u[0], u[1], q[0], q[1] + .01); gr.addColorStop(0, x.md + "00"); gr.addColorStop(1, x.md); g.strokeStyle = gr; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(...u); g.lineTo(...q); g.stroke(); g.lineCap = "butt"; hat(q, x.md, L.hinh); }
        if (x.loi) { const f = x.m.dai * (x.loi === 1 ? .86 : x.loi + .04), q = taiDo(x.m, x.ve ? x.m.dai - f : f), r = 7; g.strokeStyle = x.md; g.lineWidth = 3.4; g.lineCap = "round"; g.beginPath(); g.moveTo(q[0] - r, q[1] - r); g.lineTo(q[0] + r, q[1] + r); g.moveTo(q[0] + r, q[1] - r); g.lineTo(q[0] - r, q[1] + r); g.stroke(); g.lineCap = "butt"; } });
      Object.values(K).sort((a, b) => a.t - b.t || a.y - b.y).forEach(b => { const sg = cham.has(b.id);
        if (b.pod) { const co = (st.co || L.co || []).includes(b.id); hien[b.id] = (hien[b.id] ?? (co ? 1 : 0)) + ((co ? 1 : 0) - (hien[b.id] ?? (co ? 1 : 0))) * (soi ? 1 : .12); const h = hien[b.id]; if (h < .02 && !sg) return;
          const mx = T[(st.mauPod || {})[b.id] || mauC]; g.setLineDash([2, 5]); g.lineCap = "round"; da(o4(b.t, b.x - 67, b.x + 67, b.y - 33, b.y + 33), null, sg ? mx : T.duong, 1.6, 14); g.setLineDash([]); g.lineCap = "butt"; if (h < .02) return; g.globalAlpha = h;
          const v = { ...b, x: b.x - 38, w: 50, h: 42 }; hopKhoi(v, HOP2.includes(b.ten) ? T.db : T.hop, sg ? T.chu : null, CAO(b) * h); const q = P(b.t, v.x, b.y, CAO(b) * h); let co2 = 14; while (rongChu(b.ten, co2, 600) > 50 * s - 5 && co2 > 11.5) co2 -= .5; chu(b.ten, q[0], q[1], co2, HOP2.includes(b.ten) ? T.chuDb : T.chuHop, "center", 600);
          const nx = (st.nhan || {})[b.id], z = P(b.t, b.x + 27, b.y), dy = nx ? 9 : 0; chu(b.ip, z[0], z[1] - dy, 11.5, T.phu); if (nx) chu(nx, z[0], z[1] + 9, 14, T.chu, "center", 600); g.globalAlpha = 1; return; }
        if ((st.mat || []).includes(b.id)) return; const mk = (st.mauK || {})[b.id], tb = (st.tenK || {})[b.id] ?? b.ten, nk = (st.nhan || {})[b.id];
        if ((st.an || []).includes(b.id)) { g.setLineDash([3, 5]); da(lat(b, 0), null, T.duong, 1.4, BO[b.loai] ?? 7); g.setLineDash([]); return; }
        hopKhoi(b, mk ? pha(T.khoi, T[mk], .26) : sg ? pha(T.khoi, T[mauC], .2) : T.khoi, mk ? T[mk] : sg ? T[mauC] : null, CAO(b)); if (chon === b.id) da(lat(b, CAO(b), 5), null, T.chu, 1.6, 8);
        const q = P(b.t, b.x, b.y, CAO(b)), m = b.w * s * (HEP[b.loai] || .92) - 6; let co = nk ? 14 - 1.5 * k : 14; const c0 = co; if (b.loai === "tru") q[1] += 7 * (1 - k) * cd; if (b.loai === "nha") q[1] += 3; const r = rongChu(tb, c0); if (r > m) co = Math.max(11.5, c0 * m / r); if (soi && rongChu(tb, co) > m + 6) soi.loi.push("chữ chật ô: " + tb); chu(tb, q[0], q[1] - (nk ? 8.5 - 2 * k : 0), co, T.chu); if (nk) { let c2 = 12.5 - k; while (rongChu(nk, c2, 600) > m && c2 > 11.5) c2 -= .5; if (soi && rongChu(nk, c2, 600) > m + 6) soi.loi.push("chữ chật ô: " + nk); chu(nk, q[0], q[1] + 9 - 2.5 * k, c2, mk ? T[mk] : T.phu, "center", 600); } });
      ds.forEach(x => { if (!x.t) return; const q = x.m.goc; let best = -1, v; if (x.o != null) v = taiDo(x.m, x.m.dai * x.o); else for (let i = 1; i < q.length; i++) { const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (l > best) { best = l; v = [(q[i][0] + q[i - 1][0]) / 2, (q[i][1] + q[i - 1][1]) / 2]; } }
        const w = rongChu(x.t, 13, 600) + 18, X = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, v[0])); g.fillStyle = x.md; bong(5, 2); g.beginPath(); g.roundRect(X - w / 2, v[1] - 12, w, 24, 12); g.fill(); hetBong(); chu(x.t, X, v[1] + .5, 13, T.nhat ? "#ffffff" : T.nen, "center", 600, "nhãn"); });
      if (soi) soi.duong = ds;
    };

    /* ---- điều khiển ---- */
    const ghi = () => { tB = 0; doc.scrollTop = 0; const L = M[iL], b = L.steps[iB]; nutTab.forEach((x, i) => { x.classList.toggle("on", i === iL); x.setAttribute("aria-pressed", i === iL); }); host.style.setProperty("--mau", T[b.mau || L.mau]);
      ke.replaceChildren(the("span", "", `Bước ${iB + 1} / ${L.steps.length}`), the("h4", "", b.t), the("p", "", b.n));
      bang.replaceChildren(); if (b.bang) { const dl = the("dl"); b.bang.h.forEach(([n, v, c]) => { const e = the("dd", c || ""); if (Array.isArray(v)) e.append(the("del", "", v[0]), the("ins", "", v[1])); else e.textContent = v; dl.append(the("dt", "", n), e); }); bang.append(the("h5", "", b.bang.ten), dl); }
      thanh.replaceChildren(...L.steps.map((x, i) => { const e = the("button", i <= iB ? "on" : ""); e.type = "button"; e.setAttribute("aria-label", `Bước ${i + 1}: ${x.t}`); e.onclick = () => { chay(false); iB = i; ghi(); }; return e; })); lui.disabled = !iB; toi.textContent = iB === L.steps.length - 1 ? "Xem lại" : "Tiếp";
      boTri(); if (san.clientWidth < W * z - 1) { const xs = b.d.flatMap(([d]) => d.split(">")).concat(b.sang || []).map(i => P(K[i].t, K[i].x, K[i].y)[0]); if (xs.length) san.scrollTo({ left: (Math.min(...xs) + Math.max(...xs)) / 2 * z - san.clientWidth / 2, behavior: NHO ? "auto" : "smooth" }); } if (NHO) ve(); };
    const buoc = d => { const n = M[iL].steps.length; iB = (iB + d + n) % n; ghi(); }, chay = v => { tu = v; choi.textContent = v ? "Dừng" : "Tự chạy"; }, datK = v => { kd = v; kieu.forEach((b, i) => b.setAttribute("aria-pressed", i === v)); try { localStorage.setItem("ct-kieu", v); } catch (e) {} if (NHO) { k = v; ve(); } };
    c.onclick = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, b = Object.values(K).find(b => { if ((b.pod && hien[b.id] < .5) || (M[iL].steps[iB].mat || []).includes(b.id)) return; const q = P(b.t, b.x, b.y, CAO(b) / 2); return Math.abs(q[0] - x) < b.w * s / 2 + 4 && Math.abs(q[1] - y) < b.h * cd / 2 + 6 + CAO(b) * k / 2; }); chon = b && !b.pod ? b.id : null; tt.replaceChildren(); if (b) tt.append(the("b", "", b.ten + (b.ip ? " " + b.ip : "") + ". "), b.ta); else tt.textContent = "Bấm vào một khối để xem nó làm gì."; if (b && doc.scrollHeight > doc.clientHeight) doc.scrollTop = doc.scrollHeight; if (NHO) ve(); };
    let thay = true, truoc = 0; if (window.IntersectionObserver) new IntersectionObserver(e => (thay = e[0].isIntersecting)).observe(c);
    const vong = t => { const dt = Math.min(.05, (t - truoc) / 1000); truoc = t; if (thay) { k += (kd - k) * (1 - Math.exp(-dt * 6)); if (Math.abs(kd - k) < .001) k = kd; tB += dt; gio += dt; if (tu && tB > 4 + M[iL].steps[iB].n.length * .045) { if (iB === M[iL].steps.length - 1) chay(false); else buoc(1); } ve(); } requestAnimationFrame(vong); };
    { let v = 0; try { v = +localStorage.getItem("ct-kieu") ? 1 : 0; } catch (e) {} datK(v); k = v; } ghi(); chay(false);
    document.fonts.ready.then(() => { addEventListener("resize", ve); if (NHO) { gio = 1.3; ve(); } else requestAnimationFrame(vong); });

    const S = { opt, c, host, mauMoi() { host.style.setProperty("--mau", T[M[iL].steps[iB].mau || M[iL].mau]); if (NHO) ve(); },
      dat(l, b, kk = kd, giay = 1.3) { iL = l; iB = b; datK(kk); k = kk; ghi(); gio = giay; soi = { chu: [], loi: [], duong: [] }; ve(); const r = soi; soi = null; return r; },
      kiem() { const E = new Set(), L0 = iL, B0 = iB, K0 = kd; M.forEach((m, l) => m.steps.forEach((b, i) => [0, 1].forEach(kk => { const r = S.dat(l, i, kk), n = `${l + 1}.${i + 1}${kk ? " nghiêng" : ""}: `; r.loi.forEach(e => E.add(n + e));
        r.chu.forEach((a, x) => { if (a.x0 < 0 || a.x1 > W || a.y0 < 0 || a.y1 > H) E.add(n + "chữ ra ngoài khung: " + a.t); r.chu.slice(x + 1).forEach(b => { if (a.loai === "nhãn" && b.loai === "nhãn" && a.x0 < b.x1 + 16 && b.x0 < a.x1 + 16 && a.y0 < b.y1 + 9 && b.y0 < a.y1 + 9) E.add(n + `hai nhãn chạm nhau: "${a.t}" và "${b.t}"`); else if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) E.add(n + `chữ đè nhau: "${a.t}" và "${b.t}"`); });
          if (a.loai === "tầng") r.duong.forEach(q => { if (q.m.p.some((p, j) => { const z = q.m.p[j - 1] || p; for (let u = 0; u <= 1; u += .05) { const X = z[0] + (p[0] - z[0]) * u, Y = z[1] + (p[1] - z[1]) * u; if (X > a.x0 - 4 && X < a.x1 + 4 && Y > a.y0 - 3 && Y < a.y1 + 3) return true; } })) E.add(n + `đường ${q.d} cắt chữ "${a.t}"`); }); }); }))); S.dat(L0, B0, K0); return [...E]; } };
    CT.scenes.push(S); return S;
  };
  CT.kiem = () => CT.scenes.flatMap(s => s.kiem());
})();
