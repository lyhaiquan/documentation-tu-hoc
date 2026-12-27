// QA cho cảnh 3D: node qa3.js <thư mục có pt-core.js, pt-3d.js> <chNN.js> [thư mục svg] [các bước, ví dụ 3,4]
// Kiểm theo khung nhìn mặc định của cảnh (góc chuẩn) và vài góc xoay:
//  L1 nhãn chồng nhãn · L2 nhãn bị kéo vào trong khung (ra ngoài) · L3 nhãn đè tiêu đề/chú thích/nút · V1 vật thể ra ngoài khung hoặc đè chú thích
const fs = require("fs"), vm = require("vm");
const [dir, chap, svgOut, only] = process.argv.slice(2);
const ctx = {console, Math, JSON, Object, Array, String, Number, Map, Set}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir + "/pt-core.js", "utf8") + "\n" + fs.readFileSync(dir + "/pt-3d.js", "utf8") + "\n" + fs.readFileSync(dir + "/" + chap, "utf8") +
  "\n;globalThis.__ = {STEPS, G3, to3d};", ctx);
const {STEPS, G3, to3d} = ctx.__;
const VIEWS = (process.env.VIEWS || "535x520,792x460,380x440").split(",").map(v => v.split("x").map(Number));
const INS = {top: 92, bot: 96, side: 16};
const css = fs.readFileSync(dir + "/pt.css", "utf8"), pal = {};
for (const m of css.slice(css.indexOf(":root{"), css.indexOf("}", css.indexOf(":root{"))).matchAll(/--([\w-]+):\s*([^;]+);/g)) pal[m[1]] = m[2].trim();
const strip = h => (h || "").replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "x");
const inter = (a, b, pad = 0) => a[0] < b[2] - pad && b[0] < a[2] - pad && a[1] < b[3] - pad && b[1] < a[3] - pad;
let total = 0; const issues = {};
const note = (step, key, ex) => { total++; const k = step + " " + key; issues[k] = issues[k] || {n: 0, ex}; issues[k].n++; };
if (svgOut) fs.mkdirSync(svgOut, {recursive: true});
STEPS.forEach((st, si) => {
  if (!st.scene) return;
  if (only && !only.split(",").map(Number).includes(si + 1)) return;
  const make = st.scene, t = make(), L = (t.phases || 2) - 1, frames = [];
  t.reset(); frames.push({b: -1, p: L, ents: t.ents(L), cap: t.caption(L)});
  for (let n = 0; n < 200 && t.step(); n++) for (let p = 0; p <= L; p++) frames.push({b: n, p, ents: t.ents(p), cap: t.caption(p)});
  const all = to3d(frames.flatMap(f => f.ents.filter(s => !s.fx && s.kind !== "pill")), t).filter(o => !(o.k === "label" && o.style === "pill"));
  const b = G3.bounds(all), GR = new Map(), FIT = {};
  for (const f of frames){ const ob = to3d(f.ents.filter(s => !s.fx), t), c = ob.find(o => o.k === "cam"), k = (c.key || "") + ":" + c.yaw + "," + c.pitch;
    if (!GR.has(k)) GR.set(k, {cam: c, pts: []}); GR.get(k).pts.push(...G3.ptsOf(ob)); }
  const grid = {id: "grid", k: "grid", x0: Math.floor(b[0] - 1), x1: Math.ceil(b[3] + 1), z0: Math.floor(b[2] - 1), z1: Math.ceil(b[5] + 1), step: 1};
  const tag = `B${si + 1}`;
  for (const [W, H] of VIEWS) for (const f of frames){
    const objs = to3d(f.ents, t), camS = objs.find(o => o.k === "cam");
    const cams = [["chuẩn", {yaw: camS.yaw, pitch: camS.pitch}]];
    if (process.env.ROT) cams.push(["xoay-", {yaw: camS.yaw - .7, pitch: camS.pitch}], ["xoay+", {yaw: camS.yaw + .7, pitch: camS.pitch}], ["trên", {yaw: 0, pitch: 1.52}]);
    for (const [cn, cg] of cams){
      const gk = (camS.key || "") + ":" + camS.yaw + "," + camS.pitch, fk = W + "x" + H + gk, g = GR.get(gk); FIT[fk] = FIT[fk] || G3.fitCam(g.pts, {yaw: g.cam.yaw, pitch: g.cam.pitch, dist: 14}, W, H, INS);
      const cam = {...cg, dist: 14, R: FIT[fk].R, at: FIT[fk].at};
      const scene = objs.filter(o => o.k !== "cam");
      const fr = G3.frame([grid, ...scene], cam, W, H, INS), C = fr.cam;
      const where = `${cn} ${W}x${H} nhịp ${f.b}.${f.p}`;
      const capT = strip(f.cap), capW = Math.min(680, .96 * W), capLines = Math.ceil(capT.length * 7.3 / (capW - 30)) || 0;
      const capR = capLines ? [(W - capW) / 2, H - 6 - (capLines * 20 + 18), (W + capW) / 2, H - 6] : null;
      const ttl = scene.find(o => o.k === "title");
      const ttlR = ttl ? [0, 40, Math.max(...ttl.lines.map(l => G3.twid(l.text, l.size || 15))) + 6, 56 + 19 * (ttl.lines.length - 1) + 6] : null;
      const camR = [W - 250, 6, W, 42], stR = [0, 6, 190, 40];
      const LB = fr.labels.map(l => ({l, r: [l.x, l.y, l.x + l.m.w, l.y + l.m.h], text: l.m.L.map(x => x.text).join("/")}));
      for (let i = 0; i < LB.length; i++){
        const A = LB[i];
        for (let j = i + 1; j < LB.length; j++){ const B = LB[j];
          if (inter(A.r, B.r, 3)) note(tag, `L1 chồng nhãn "${A.text}" / "${B.text}"`, where); }
        if (A.l.o.style !== "tag" && A.l.o.style !== "pill" && !A.l.o.under && !A.l.o.free){
          const m = A.l.m, a = A.l.o.anchor || "middle", va = A.l.o.valign || "bottom";
          const x0 = (a === "start" ? A.l.ax - m.padX : a === "end" ? A.l.ax - m.w + m.padX : A.l.ax - m.w / 2) + (A.l.o.dx || 0);
          const y0 = (va === "center" ? A.l.ay - m.h / 2 : va === "top" ? A.l.ay : A.l.ay - m.h) + (A.l.o.dy || 0);
          if (Math.hypot(x0 - A.l.x, y0 - A.l.y) > 6) note(tag, `L2 nhãn ra ngoài "${A.text}"`, where);
        } else if (Math.hypot(A.l.x + A.l.m.w / 2 - A.l.ax, A.l.y + A.l.m.h / 2 - A.l.ay) > 90) note(tag, `L2 nhãn nổi trôi xa "${A.text}"`, where);
        for (const [nm, Rr] of [["chú thích", capR], ["tiêu đề", ttlR], ["nút máy quay", camR], ["trạng thái", stR]]) if (Rr && inter(A.r, Rr, 1)) note(tag, `L3 nhãn đè ${nm} "${A.text}"`, where);
      }
      /* vật thể: chiếu đỉnh hộp/trụ/đường/chấm */
      const P = [];
      for (const o of scene){
        if (o.k === "box"){ for (const dx of [-.5, .5]) for (const dz of [-.5, .5]) for (const dy of [0, 1]) P.push([o.id, C.proj([o.c[0] + dx * o.s[0], o.c[1] + dy * o.s[1], o.c[2] + dz * o.s[2]])]); }
        else if (o.k === "cyl") for (const dx of [-1, 1]) for (const dz of [-1, 1]) P.push([o.id, C.proj([o.c[0] + dx * o.r, o.c[1] + o.h, o.c[2] + dz * o.r])]);
        else if (o.k === "dot") P.push([o.id, C.proj(o.p)]);
        else if (o.k === "line") o.pts.forEach(p => P.push([o.id, C.proj(p)]));
      }
      const bad = new Set(), under = new Set();
      for (const [id, q] of P){ if (q[0] < -2 || q[0] > W + 2 || q[1] < 0 || q[1] > H) bad.add(id); else if (capR && q[1] > capR[1] + 4 && q[0] > capR[0] && q[0] < capR[2]) under.add(id); }
      bad.forEach(id => note(tag, `V1 vật ra ngoài khung ${id}`, where));
      under.forEach(id => note(tag, `V2 vật dưới chú thích ${id}`, where));
      if (svgOut && cn === "chuẩn" && W === VIEWS[0][0] && f.p === L){
        let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="DejaVu Sans"><rect width="${W}" height="${H}" fill="${pal.bg}"/>${fr.svg}`;
        if (capR) s += `<rect x="${capR[0]}" y="${capR[1]}" width="${capR[2] - capR[0]}" height="${capR[3] - capR[1]}" rx="12" fill="${pal.surface}" stroke="${pal["card-line"]}"/><text x="${capR[0] + 12}" y="${capR[1] + 22}" font-size="12" fill="${pal.body}">${capT.slice(0, 95).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
        s += `<rect x="${W - 250}" y="8" width="246" height="32" rx="16" fill="none" stroke="${pal["card-line"]}"/></svg>`;
        fs.writeFileSync(`${svgOut}/${tag.padStart(3, "0")}-${String(f.b + 1).padStart(2, "0")}.svg`, s.replace(/var\(--([\w-]+)\)/g, (m, k) => pal[k] || "#f0f"));
      }
    }
  }
});
const rows = Object.entries(issues).sort((a, b) => b[1].n - a[1].n);
for (const [k, v] of rows.slice(0, +(process.env.TOP || 40))) console.log(String(v.n).padStart(5), k, "@", v.ex);
console.log("Tổng lỗi 3D:", total);
