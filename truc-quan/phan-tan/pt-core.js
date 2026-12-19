/* pt-core.js: hình chiếu iso, khối vẽ, tính khung cảnh. Chép nguyên từ truc-quan/page-replacement.html (mục 1 và sceneBounds), không phụ thuộc DOM. */
"use strict";
/* =====================================================================
   1. Hình chiếu isometric
   Trục x đi xuống-phải, trục y đi xuống-trái, z đi thẳng lên (góc 30°).
   ===================================================================== */
const C = Math.cos(Math.PI/6), S = 0.5;
const P = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
const r2 = v => Math.round(v * 100) / 100;
const pth = a => "M" + a.map(p => r2(p[0]) + " " + r2(p[1])).join("L") + "Z";
const hexRgb = c => [1,3,5].map(i => parseInt(c.slice(i, i+2), 16));
const mix = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return "#" + A.map((v,i) => Math.round(v + (B[i]-v)*t).toString(16).padStart(2,"0")).join(""); };
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
// Chữ không bao giờ nhỏ hơn MINPX điểm ảnh: khi cảnh bị thu nhỏ (khung hẹp), nhóm chữ tự phóng lên quanh điểm neo.
// --tk = 1 / tỉ lệ thu phóng hiện tại, do fit() đặt. Xem QA-RULES R3.
const MINPX = 12.5;
const upScale = size => `style="transform:scale(max(1, calc(${r2(MINPX / size)} * var(--tk, 1))))"`;

// Đường viền hình chữ nhật bo góc trên mặt phẳng sàn (ngược chiều kim đồng hồ)
function outline(w, d, r, seg = 5){
  r = Math.max(0, Math.min(r, w/2, d/2));
  const cs = [[w-r, d-r, 0], [r, d-r, 90], [r, r, 180], [w-r, r, 270]], out = [];
  for (const [cx, cy, a0] of cs) for (let k = 0; k <= seg; k++){
    const a = (a0 + 90*k/seg) * Math.PI/180, p = [cx + r*Math.cos(a), cy + r*Math.sin(a)];
    const q = out[out.length-1]; if (!q || Math.hypot(q[0]-p[0], q[1]-p[1]) > .01) out.push(p);
  }
  if (Math.hypot(out[0][0]-out[out.length-1][0], out[0][1]-out[out.length-1][1]) < .01) out.pop();
  return out;
}
function hull(pts){
  pts = pts.slice().sort((a,b) => a[0]-b[0] || a[1]-b[1]);
  const cr = (o,a,b) => (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]);
  const lo = [], up = [];
  for (const p of pts){ while (lo.length > 1 && cr(lo[lo.length-2], lo[lo.length-1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()){ while (up.length > 1 && cr(up[up.length-2], up[up.length-1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0,-1).concat(up.slice(0,-1));
}
// Bảng màu vật thể: mặt trên (t), mặt trước-trái (l), mặt phải (r), nét viền (k)
const PAL = {
  cream:  {t:"#efe5dc", l:"#e3d6ca", r:"#cfbeb0", k:"#463830"},
  pad:    {t:"#e9ddd2", l:"#ddcec1", r:"#c8b5a5", k:"#463830"},
  gray:   {t:"#dcd8d4", l:"#c9c3bd", r:"#a9a29b", k:"#463830"},
  dark:   {t:"#4a433e", l:"#3b3632", r:"#2c2825", k:"#15110f"},
  accent: {t:"#f4c7a9", l:"#eaa985", r:"#d48b62", k:"#6d2f17"},
  amber:  {t:"#f2dcac", l:"#e6c583", r:"#cfa95e", k:"#5a4220"},
  green:  {t:"#d3e8cf", l:"#b6d6b2", r:"#94bb93", k:"#2d4a2f"},
  rose:   {t:"#f3c9c1", l:"#e7aa9f", r:"#cf897d", k:"#5c2a23"},
};
const HL = {accent:"#e8865a", green:"#5fae6e", red:"#d4553a", amber:"#d9a441"};
const mTop   = (x,y,z) => { const [X,Y] = P(x,y,z); return `matrix(${C} ${S} ${-C} ${S} ${r2(X)} ${r2(Y)})`; };
const mFront = (x,y,z) => { const [X,Y] = P(x,y,z); return `matrix(${C} ${S} 0 1 ${r2(X)} ${r2(Y)})`; };  // mặt hướng +y
const mSide  = (x,y,z) => { const [X,Y] = P(x,y,z); return `matrix(${C} ${-S} 0 1 ${r2(X)} ${r2(Y)})`; }; // mặt hướng +x

// Khối lăng trụ bo góc: bóng mờ, các mặt bên đổ bóng theo hướng, mặt trên, nét viền ngoài
function prism(w, d, h, o = {}){
  const pal = PAL[o.pal || "cream"], r = o.r ?? 4, pts = outline(w, d, r);
  let s = "";
  if (o.shadow !== false){
    const sp = outline(w + 8, d + 8, r + 4).map(([x,y]) => P(x - 1, y - 1, 0));
    s += `<path d="${pth(sp)}" fill="#7a4a2a" opacity="${o.shadowOp ?? .2}" filter="url(#blur)"/>`;
  }
  let rim = "";
  for (let i = 0; i < pts.length; i++){
    const a = pts[i], b = pts[(i+1) % pts.length], nx = b[1]-a[1], ny = -(b[0]-a[0]);
    if (nx + ny <= 1e-6) continue;
    const px = Math.max(nx, 0), py = Math.max(ny, 0), col = mix(pal.r, pal.l, py / (px + py || 1));
    s += `<path d="${pth([P(a[0],a[1],h), P(b[0],b[1],h), P(b[0],b[1],0), P(a[0],a[1],0)])}" fill="${col}" stroke="${col}" stroke-width=".6" stroke-linejoin="round"/>`;
    const A = P(a[0],a[1],h), B = P(b[0],b[1],h); rim += `M${r2(A[0])} ${r2(A[1])}L${r2(B[0])} ${r2(B[1])}`;
  }
  s += `<path d="${pth(pts.map(([x,y]) => P(x,y,h)))}" fill="${pal.t}" stroke="${pal.t}" stroke-width=".6"/>`;
  if (rim) s += `<path d="${rim}" stroke="${pal.k}" stroke-opacity=".35" stroke-width=".7" fill="none"/>`;
  const hp = hull([...pts.map(([x,y]) => P(x,y,h)), ...pts.map(([x,y]) => P(x,y,0))]);
  s += `<path class="sil" d="${pth(hp)}" fill="none" stroke="${o.hl ? HL[o.hl] : pal.k}" stroke-width="${o.hl ? 2.2 : 1.15}" stroke-linejoin="round"/>`;
  return s;
}

/* Các loại vật thể trong cảnh */
const DRAW = {
  // Khối hộp: nhãn trên mặt trước, màn hình số, chữ trên mặt trên, các bit trên mặt phải
  block(o){
    const {w, d, h} = o; let s = prism(w, d, h, o);
    if (o.top){ // chữ trên mặt trên: dựng thẳng (không xoay theo mặt) cho dễ đọc, xem QA-RULES R3
      const t = o.top, [X, Y] = P(w/2, d/2, h);
      s += `<g transform="translate(${r2(X)} ${r2(Y + .5)})"><g ${upScale(t.size || 12)}><text text-anchor="middle" dominant-baseline="central" font-size="${t.size || 12}" font-weight="800" fill="${t.color || "#2a221d"}">${esc(t.text)}</text></g></g>`;
      if (t.dot){ const [dx, dy] = P(w*.18, d*.82, h); s += `<circle cx="${r2(dx)}" cy="${r2(dy)}" r="2.1" fill="${t.dot}"/>`; }
    }
    if (o.front){
      const f = o.front; s += `<g transform="${mFront(0,d,h)}">`;
      if (f.label) s += `<text x="${f.lx ?? 5}" y="${f.ly ?? 7.5}" font-size="${f.lsize || 5.4}" font-weight="750" letter-spacing=".07em" fill="${f.lcolor || "#9c8a7e"}">${esc(f.label)}</text>`;
      if (f.panel !== undefined){
        const pw = w - 12, ph = f.ph || 21, py = f.py ?? 11;
        s += `<rect x="6" y="${py}" width="${pw}" height="${ph}" rx="3.2" fill="#2a221d"/><text x="${w/2}" y="${py + ph/2 + .5}" text-anchor="middle" dominant-baseline="central" font-size="${f.psize || 14}" font-weight="800" fill="${f.pcolor || "#f6efe8"}">${esc(f.panel)}</text>`;
      }
      if (f.sub) s += `<text x="${w/2}" y="${f.sy ?? h - 7}" text-anchor="middle" dominant-baseline="central" font-size="${f.ssize || 5.6}" font-weight="700" fill="${f.scolor || "#7a6a5e"}">${esc(f.sub)}</text>`;
      if (f.text !== undefined && f.text !== "") s += `<text x="${f.align === "start" ? (f.tx ?? 10) : w/2}" y="${f.ty ?? h/2 + .5}" text-anchor="${f.align === "start" ? "start" : "middle"}" dominant-baseline="central" font-size="${f.size || 11}" font-weight="${f.weight || 700}" fill="${f.color || "#2a221d"}" letter-spacing="${f.ls || 0}">${esc(f.text)}</text>`;
      s += `</g>`;
    }
    if (o.bits){ // các ô bit nhỏ (REF, DIRTY) trên mặt phải
      s += `<g transform="${mSide(w,d,h)}">`;
      o.bits.forEach(([name, v, on], i) => {
        const x = 5 + i*13;
        s += `<text x="${x+5}" y="7" text-anchor="middle" font-size="4.6" font-weight="800" fill="#9c8a7e">${name}</text><rect x="${x}" y="10" width="10" height="13" rx="2" fill="${on ? "#7a3b20" : "#2a221d"}"/><text x="${x+5}" y="17" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="800" fill="${on ? "#ffd2b8" : "#f6efe8"}">${v}</text>`;
      });
      s += `</g>`;
    }
    return s;
  },
  // Ổ đĩa: ba đĩa tròn xếp chồng
  drive(o){
    const R = o.R || 22; let s = "";
    for (let i = 0; i < 3; i++) s += `<g transform="translate(0 ${-i*11})">${prism(2*R, 2*R, 9, {pal:"gray", r:R, shadow: i === 0})}</g>`;
    if (o.led){ const [X, Y] = P(R*1.55, R*1.95, 4); s += `<circle cx="${r2(X)}" cy="${r2(Y)}" r="1.8" fill="${HL.accent}" class="blink"/>`; }
    return s;
  },
  // Viên nhãn (không chiếu iso, luôn quay mặt về người xem)
  pill(o){
    const w = Math.max(30, o.text.length * 6.4 + 20), h = 22;
    const tone = {accent:["#eba27f","#2a221d","#7a3b20"], dark:["#2a221d","#f6efe8","#15110f"], green:["#b9dcb7","#1f3a22","#2d4a2f"], red:["#ef9c86","#3a140c","#6d2617"], amber:["#f0cf8e","#3a2a0c","#5a4220"]}[o.tone || "accent"];
    return `<g class="fx-pill" ${upScale(11.5)}><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="11" fill="${tone[0]}" stroke="${tone[2]}" stroke-width="1"/><text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="700" fill="${tone[1]}">${esc(o.text)}</text></g>`;
  },
  // Vòng sóng toả ra quanh chân vật thể
  ring(o){
    const pts = outline(o.w + 16, o.d + 16, (o.r ?? 4) + 8).map(([x,y]) => P(x - 8, y - 8, 0));
    return `<path class="ping" d="${pth(pts)}" fill="${HL[o.tone || "accent"]}" fill-opacity=".14" stroke="${HL[o.tone || "accent"]}" stroke-width="2"/>`;
  },
  // Nhãn chữ dựng thẳng đặt trên sàn tại pos; nhiều dòng (dòng đầu đậm)
  // valign: "top" = điểm neo ở mép trên (chữ phóng xuống), "bottom" = mép dưới (chữ phóng lên), mặc định = chân dòng đầu
  label(o){
    const g = o.gap || 17, n = o.lines.length, s0 = o.lines[0].size || 12, sl = o.lines[n-1].size || 12;
    const dy = o.valign === "top" ? s0 * .78 : o.valign === "bottom" ? -(n - 1)*g - sl*.22 : 0;
    return `<g ${upScale(Math.min(...o.lines.map(l => l.size || 12)))}>` + o.lines.map((l, i) => `<text x="0" y="${r2(dy + i * g)}" text-anchor="${o.anchor || "start"}" font-size="${l.size || 12}" font-weight="${l.weight || (i ? 600 : 800)}" letter-spacing="${l.ls || 0}" style="fill:var(${l.color || (i ? "--muted" : "--ink-strong")})">${esc(l.text)}</text>`).join("") + `</g>`;
  },
  // Mũi tên vẽ trên sàn từ pos tới pos + to (toạ độ thế giới), có chữ nói luồng là gì
  arrow(o){
    const [dx, dy] = o.to, [X, Y] = P(dx, dy, 0), L = Math.hypot(X, Y), ux = X / L, uy = Y / L, hl = 11, hw = 6.5;
    const bx = X - ux*hl, by = Y - uy*hl;
    let s = `<path d="M0 0L${r2(bx)} ${r2(by)}" stroke="${HL.accent}" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round" fill="none"/>`;
    s += `<path d="M${r2(X)} ${r2(Y)}L${r2(bx - uy*hw)} ${r2(by + ux*hw)}L${r2(bx + uy*hw)} ${r2(by - ux*hw)}Z" fill="${HL.accent}"/>`;
    return s;
  },
  // Kim đồng hồ: cột + mũi tên nằm trên mặt phẳng, xoay được
  hand(o){
    const H = o.H || 30;
    let s = `<g transform="translate(${r2(-0)} 0)">${`<g transform="translate(${r2(P(-3,-3,0)[0])} ${r2(P(-3,-3,0)[1])})">` + prism(6, 6, H, {pal:"gray", r:3}) + `</g>`}</g>`;
    s += `<g transform="translate(0 ${-H})"><g transform="matrix(${C} ${S} ${-C} ${S} 0 0)"><g class="rot" style="transform:rotate(${o.angle}deg)">`;
    s += `<path d="M0 0L${o.len - 12} 0" stroke="${HL.accent}" stroke-width="4.5" stroke-linecap="round"/><path d="M${o.len} 0L${o.len - 14} -8L${o.len - 14} 8Z" fill="${HL.accent}"/>`;
    s += `</g></g><circle r="6" fill="${HL.accent}" stroke="#463830" stroke-width="1.2"/><circle r="2.2" fill="#fff" opacity=".8"/></g>`;
    return s;
  },
};
DRAW.f2 = o => o.svg;   // hình phẳng 2D: svg dựng sẵn quanh gốc tại pos (xem mục "Hình phẳng" bên dưới)
const BOX = { block: o => [o.w, o.d, o.h], drive: o => [2*(o.R||22), 2*(o.R||22), 32] };


const textW = (t, size) => String(t).length * size * .6;
function sceneBounds(specs, k = 1){
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (X, Y) => { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); };
  for (const s of specs){
    if (s.fx) continue;
    const [X, Y] = P(...s.pos);
    if (s.kind === "label"){
      const u = Math.max(1, MINPX / Math.min(...s.lines.map(l => l.size || 12)) / k);   // chữ tự phóng khi khung hẹp
      const wMax = u * Math.max(...s.lines.map(l => textW(l.text, l.size || 12))), a = s.anchor || "start";
      const xa = a === "start" ? X : a === "end" ? X - wMax : X - wMax/2;
      const hgt = (s.lines.length - 1) * (s.gap || 17) + (s.lines[0].size || 12) + 5;
      const top = s.valign === "top" ? 0 : s.valign === "bottom" ? -hgt : -(s.lines[0].size || 12);
      add(xa, Y + u*top); add(xa + wMax, Y + u*(top + hgt));
    } else if (s.kind === "arrow"){ const [Xb, Yb] = P(s.pos[0] + s.to[0], s.pos[1] + s.to[1], 0); add(X, Y); add(Xb, Yb); }
    else if (s.kind === "f2"){
      const [a, b, cc, d] = s.box; add(X + a, Y + b); add(X + cc, Y + d);
      for (const t of s.tx || []){ const u = Math.max(1, MINPX / t.size / k), w = u * textW(t.t, t.size), xa = t.anchor === "start" ? 0 : t.anchor === "end" ? -w : -w/2;
        add(X + t.x + xa, Y + t.y - u*t.size*.75); add(X + t.x + xa + w, Y + t.y + u*t.size*.75); }
    }
    else if (BOX[s.kind]){
      const [w, d, h] = BOX[s.kind](s), [x, y, z] = s.pos;
      for (const dx of [-5, w + 5]) for (const dy of [-5, d + 5]) for (const dz of [0, h]) add(...P(x+dx, y+dy, z+dz)); // +5: bóng đổ
    }
  }
  return isFinite(x0) ? [x0, y0, x1, y1] : null;
}

/* =====================================================================
   Hình phẳng (2D): sơ đồ thời gian, biểu đồ, bảng, đồ thị nút và cạnh.
   Vẽ thẳng theo toạ độ màn hình (X sang phải, Y xuống), không chiếu iso; khối hộp iso chỉ dùng khi cần hình máy chủ.
   Mọi màu lấy từ biến CSS nên chạy được cả nền sáng lẫn nền tối.
   Vật thể kind "f2": svg vẽ quanh gốc (0,0) tại pos; box = khung cục bộ; tx = chữ (để kiểm R2, R4); solid = vùng đặc.
   ===================================================================== */
const S2W = (X, Y) => [(X/C + 2*Y)/2, (2*Y - X/C)/2, 0];
const TONE2 = {
  base:  ["var(--surface)", "var(--muted)", "var(--ink-strong)"],
  soft:  ["var(--sunken)", "var(--card-line)", "var(--muted)"],
  accent:["var(--wash)", "var(--accent)", "var(--accent-ink)"],
  green: ["var(--green-bg)", "var(--green)", "var(--green)"],
  red:   ["var(--red-bg)", "var(--red)", "var(--red-ink)"],
  amber: ["var(--amber-bg)", "var(--amber)", "var(--amber-ink)"],
  violet:["var(--violet-bg)", "var(--violet)", "var(--violet)"],
  dark:  ["var(--ink-strong)", "var(--ink-strong)", "var(--bg)"],
};
const INK2 = t => ({ink:"var(--ink-strong)", muted:"var(--muted)", faint:"var(--faint)", line:"var(--card-line)"})[t] || TONE2[t || "base"][1];
const tw2 = (t, size) => String(t).length * size * .6;
/* chữ phẳng: dựng quanh điểm neo, tự phóng khi khung hẹp như nhãn iso (QA-RULES R3) */
function txt2(x, y, t, o = {}){
  const size = o.size || 13, a = o.anchor || "middle", col = o.color || "var(--ink-strong)";
  const bg = o.bg ? (() => { const w = tw2(t, size) + 10, x0 = a === "start" ? -5 : a === "end" ? -w + 5 : -w/2;
    return `<rect x="${r2(x0)}" y="${r2(-size*.72)}" width="${r2(w)}" height="${r2(size*1.44)}" rx="4" style="fill:${o.bg};opacity:.92"/>`; })() : "";
  return `<g transform="translate(${r2(x)} ${r2(y)})"><g ${upScale(size)}>${bg}<text text-anchor="${a}" dominant-baseline="central" font-size="${size}" font-weight="${o.weight || 700}" style="fill:${col}">${esc(t)}</text></g></g>`;
}
const txb2 = (x, y, t, size, a = "middle") => ({t: String(t), x, y, size, anchor: a});
function ent2(id, X, Y, svg, box, o = {}){
  return {id, kind:"f2", pos: S2W(X, Y), svg, box, tx: o.tx || [], solid: o.solid || null, depth: o.depth ?? 5,
    opacity: o.opacity, appear: o.appear || "fade", fx: o.fx, from: o.from};
}
/* hộp chữ nhật (ô bảng, trạng thái, máy) với chữ ở giữa và dòng phụ bên dưới */
function f2box(id, X, Y, w, h, o = {}){
  const [fill, stroke, ink] = TONE2[o.tone || "base"], sz = o.size || 14;
  let s = `<rect x="0" y="0" width="${w}" height="${h}" rx="${o.r ?? 7}" style="fill:${fill};stroke:${o.hl ? INK2(o.hl) : stroke};stroke-width:${o.hl ? 2.6 : 1.3}${o.dash ? ";stroke-dasharray:5 4" : ""}"/>`;
  const tx = [];
  if (o.text !== undefined && o.text !== ""){ s += txt2(w/2, h/2 + .5, o.text, {size: sz, color: ink, weight: 800}); tx.push(txb2(w/2, h/2, o.text, sz)); }
  if (o.sub){ s += txt2(w/2, h + 13, o.sub, {size: 12.5, color:"var(--muted)", weight: 650}); tx.push(txb2(w/2, h + 13, o.sub, 12.5)); }
  return ent2(id, X, Y, s, [0, 0, w, h + (o.sub ? 22 : 0)], {tx, solid: o.solid === false ? null : [0, 0, w, h], depth: o.depth ?? 6, opacity: o.opacity});
}
/* hình tròn (nút đồ thị, trạng thái) */
function f2circ(id, X, Y, R, o = {}){
  const [fill, stroke, ink] = TONE2[o.tone || "base"], sz = o.size || 14;
  let s = `<circle cx="0" cy="0" r="${R}" style="fill:${fill};stroke:${o.hl ? INK2(o.hl) : stroke};stroke-width:${o.hl ? 2.8 : 1.4}${o.dash ? ";stroke-dasharray:5 4" : ""}"/>`;
  const tx = [];
  if (o.text !== undefined && o.text !== ""){ s += txt2(0, .5, o.text, {size: sz, color: ink, weight: 800}); tx.push(txb2(0, 0, o.text, sz)); }
  if (o.sub){ const sy = o.subUp ? -R - 12 : R + 14; s += txt2(0, sy, o.sub, {size: 12.5, color:"var(--muted)", weight: 650, bg:"var(--bg)"}); tx.push(txb2(0, sy, o.sub, 12.5)); }
  const ex = o.sub ? Math.max(R, tw2(o.sub, 12.5)/2) : R;
  return ent2(id, X, Y, s, [-ex, o.sub && o.subUp ? -R - 22 : -R, ex, o.sub && !o.subUp ? R + 22 : R], {tx, solid: o.solid === false ? null : [-R*.8, -R*.8, R*.8, R*.8], depth: o.depth ?? 6, opacity: o.opacity});
}
/* đoạn thẳng, có thể có mũi tên, dấu ✕ ở cuối, chữ ở giữa */
function f2line(id, X1, Y1, X2, Y2, o = {}){
  const dx = X2 - X1, dy = Y2 - Y1, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L, col = INK2(o.tone || "muted"), wd = o.w || 2;
  const hl = o.arrow ? 10 : 0, ex = dx - ux*hl, ey = dy - uy*hl;
  let s = `<path d="M0 0L${r2(ex)} ${r2(ey)}" style="stroke:${col};stroke-width:${wd};fill:none;stroke-linecap:round${o.dash ? ";stroke-dasharray:" + (o.dash === true ? "6 5" : o.dash) : ""}"/>`;
  if (o.arrow) s += `<path d="M${r2(dx)} ${r2(dy)}L${r2(ex - uy*6)} ${r2(ey + ux*6)}L${r2(ex + uy*6)} ${r2(ey - ux*6)}Z" style="fill:${col}"/>`;
  if (o.cross) s += `<path d="M${r2(dx-7)} ${r2(dy-7)}L${r2(dx+7)} ${r2(dy+7)}M${r2(dx+7)} ${r2(dy-7)}L${r2(dx-7)} ${r2(dy+7)}" style="stroke:var(--red);stroke-width:3;stroke-linecap:round"/>`;
  const tx = [];
  if (o.text){ const t = o.at ?? .5, mx = dx*t + (o.tdx || 0), my = dy*t + (o.tdy ?? -12), sz = o.size || 12.5;
    s += txt2(mx, my, o.text, {size: sz, color: o.tcolor || col, bg:"var(--bg)", weight: 750}); tx.push(txb2(mx, my, o.text, sz)); }
  return ent2(id, X1, Y1, s, [Math.min(0, dx) - 8, Math.min(0, dy) - 8, Math.max(0, dx) + 8, Math.max(0, dy) + 8], {tx, depth: o.depth ?? 2, opacity: o.opacity});
}
/* đường gấp khúc (biểu đồ), toạ độ màn hình tuyệt đối */
function f2path(id, pts, o = {}){
  const x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), x1 = Math.max(...pts.map(p => p[0])), y1 = Math.max(...pts.map(p => p[1]));
  const col = INK2(o.tone || "accent"), d = pts.map(p => r2(p[0]) + " " + r2(p[1])).join("L");   // gốc cố định (0,0): đường mọc dần không bị trượt
  let s = o.fill ? `<path d="M${d}Z" style="fill:${TONE2[o.tone || "accent"][0]};opacity:${o.fillOp ?? .8}"/>` : "";
  s += `<path d="M${d}" style="stroke:${col};stroke-width:${o.w || 3};fill:none;stroke-linejoin:round;stroke-linecap:round${o.dash ? ";stroke-dasharray:7 5" : ""}"/>`;
  if (o.dots) pts.forEach(p => s += `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="3.6" style="fill:${col}"/>`);
  return ent2(id, 0, 0, s, [x0 - 4, y0 - 4, x1 + 4, y1 + 4], {depth: o.depth ?? 3, opacity: o.opacity});
}
/* gói tin: chấm tròn có chữ, bay ở lớp fx từ from tới (X, Y) */
function f2dot(id, X, Y, text, o = {}){
  const [fill, stroke, ink] = TONE2[o.tone || "accent"], R = o.R || (String(text).length > 2 ? Math.max(15, tw2(text, 12)/2 + 5) : 11), sz = 12;
  const s = `<circle r="${R}" style="fill:${fill};stroke:${stroke};stroke-width:1.6"/>${text ? txt2(0, .5, text, {size: sz, color: ink, weight: 800}) : ""}`;
  return ent2(id, X, Y, s, [-R, -R, R, R], {fx: true, from: o.from ? S2W(...o.from) : undefined, opacity: o.opacity, depth: 9, appear: o.from ? undefined : "fade"});
}
/* chữ phẳng nhiều dòng (dòng đầu đậm), tô theo biến CSS */
function f2text(id, X, Y, lines, o = {}){
  const a = o.anchor || "start", gap = o.gap || 19; let s = "", tx = [], w = 0;
  lines.forEach((l, i) => { const L = typeof l === "string" ? {text:l} : l, sz = L.size || (i ? 13 : 15);
    s += txt2(0, i*gap, L.text, {size: sz, anchor: a, weight: L.weight || (i ? 600 : 800), color: L.color ? `var(${L.color})` : i ? "var(--muted)" : "var(--ink-strong)"});
    tx.push(txb2(0, i*gap, L.text, sz, a)); w = Math.max(w, tw2(L.text, sz)); });
  const x0 = a === "start" ? 0 : a === "end" ? -w : -w/2;
  return ent2(id, X, Y, s, [x0, -11, x0 + w, (lines.length - 1)*gap + 10], {tx, depth: 8});
}
const f2pill = (id, X, Y, text, tone = "dark") => ({id, kind:"pill", pos: S2W(X, Y), text, tone});

/* bộ hình: các khung nhìn vẽ qua K, nên cùng một khung nhìn vẽ được phẳng (KIT2) hoặc 3D (KIT3 trong pt-3d.js) */
const KIT2 = {box: f2box, circ: f2circ, line: f2line, path: f2path, dot: f2dot, text: f2text, pill: f2pill};
/* Khung cảnh phẳng chung: nhiều màn (act), mỗi màn vài nhịp (beat). Tiêu đề màn ở góc trên trái.
   Màn lỗi (fail) tô đỏ, màn sửa (fix) tô xanh. o.draw(f, ph) trả vật thể; f = {a, b, n, ai, bi} hoặc null. */
function scene2(o){
  const F = [];
  o.acts.forEach((a, ai) => a.beats.forEach((b, bi) => F.push({a, ai, b, bi, n: F.length})));
  if (o.prep) o.prep(F);
  let k = -1;
  const title = f => {
    if (!f) return [{text: o.idleTitle, size: 15}].concat(o.idleSub ? [{text: o.idleSub, size: 13}] : []);
    const col = f.a.fail ? "--red" : f.a.fix ? "--green" : "--ink-strong", sub = f.b.sub ?? f.a.sub;
    return [{text: f.a.t, size: 15, color: col}].concat(sub ? [{text: sub, size: 13}] : []);
  };
  return {
    phases: o.phases || 3, seg: o.seg || 680, tick: o.tick || 2900,
    reset(){ k = -1; }, step(){ if (k >= F.length - 1) return false; k++; return true; },
    ents(ph){ const f = F[k] || null, out = o.draw(f, ph); out.push(f2text("ttl", o.tx ?? 0, o.ty ?? 0, title(f))); return out; },
    caption(){ const f = F[k]; return f ? f.b.cap : o.idle; },
  };
}
/* mang trạng thái qua các nhịp: mỗi nhịp chỉ ghi phần đổi; màn có thể đặt lại bằng khoá *0 */
function carry2(F, key, init){
  let cur = null, lastAct = -1;
  for (const f of F){
    if (f.ai !== lastAct){ cur = JSON.parse(JSON.stringify(f.a[key + "0"] ?? init ?? {})); lastAct = f.ai; }
    const d = f.b[key];
    if (d) for (const kk in d){ if (d[kk] === null) delete cur[kk]; else cur[kk] = typeof d[kk] === "object" && !Array.isArray(d[kk]) && cur[kk] && typeof cur[kk] === "object" ? {...cur[kk], ...d[kk]} : d[kk]; }
    f["_" + key] = JSON.parse(JSON.stringify(cur));
  }
}

/* ---------- 1. Sơ đồ thời gian (sequence): mỗi tiến trình một làn ngang, thời gian chạy sang phải ----------
   o.lanes [[tên, dòng phụ]]; o.T thời gian tối đa. Mỗi nhịp thêm (cộng dồn trong một màn):
   ev [làn, t, chữ, tông, pha]     sự kiện: chấm trên làn, chữ phía trên
   msg [từ, t1, tới, t2, chữ, tông, kiểu, pha]  tin: kiểu "lost" rơi giữa đường; gói tin bay ở pha p → p+1
   span [làn, t0, t1, chữ, tông, pha]  đoạn tô trên làn (lease, GC, đang chờ…)
   vl [t, chữ, tông, pha]          vạch dọc cắt mọi làn (timeout, hạn chót…)
   tg [làn, t, chữ, tông, pha]     viên nhãn nổi trên làn */
function seqV(o, K = KIT2){
  const X0 = o.X0 ?? 104, X1 = o.X1 ?? 470, Y0 = o.Y0 ?? 78, G = o.gap ?? 72, T = o.T;
  const tx = t => X0 + (X1 - X0) * t / T, ly = i => Y0 + i*G;
  const KEYS = ["ev", "msg", "span", "vl", "tg"];
  return ({prep(F){
      let acc = null, la = -1;
      for (const f of F){ if (f.ai !== la){ acc = {}; KEYS.forEach(k => acc[k] = (f.a[k + "0"] || []).map(x => ({x, n: -1}))); la = f.ai; }
        KEYS.forEach(k => (f.b[k] || []).forEach(x => acc[k].push({x, n: f.n})));
        if (f.b.clear) KEYS.forEach(k => acc[k] = acc[k].filter(e => e.n === f.n));
        f._acc = KEYS.reduce((m, k) => (m[k] = acc[k].slice(), m), {}); }
    },
    draw(f, ph){
      const out = [];
      const names = (f && f.a.lanes) || o.lanes;
      names.forEach(([nm, sub], i) => {
        out.push(K.text("ln" + i, 0, ly(i) - (sub ? 8 : 0), [{text: nm, size: 14}].concat(sub ? [{text: sub, size: 12.5}] : [])));
        out.push(K.line("lx" + i, X0 - 8, ly(i), X1 + 8, ly(i), {tone: "faint", w: 2, arrow: true, depth: 1}));
      });
      if (o.axis !== false) out.push(K.text("tax", X1 + 8, ly(names.length - 1) + 44, [{text: o.axis || "thời gian →", size: 12.5, color: "--muted", weight: 650}], {anchor: "end"}));
      if (!f) return out;
      const A = f._acc, now = e => e.n === f.n, P0 = (e, p) => e.n < f.n || ph >= p;
      A.span.forEach((e, j) => { const [l, t0, t1, text, tone = "amber", p = 0] = e.x; if (!P0(e, p)) return;
        out.push(K.box(`sp${e.n}_${j}`, tx(t0), ly(l) - 9, Math.max(6, tx(t1) - tx(t0)), 18, {tone, r: 5, solid: false, depth: 2}));
        if (text){ out.push(K.text(`spt${e.n}_${j}`, (tx(t0) + tx(t1))/2, ly(l) + 24, [{text, size: 12.5, color: "--muted", weight: 700}], {anchor: "middle"})); } });
      A.vl.forEach((e, j) => { const [t, text, tone = "red", p = 0] = e.x; if (!P0(e, p)) return;
        out.push(K.line(`vl${e.n}_${j}`, tx(t), Y0 - 30, tx(t), ly(names.length - 1) + 14, {tone, w: 2, dash: true, depth: 1}));
        if (text) out.push(K.text(`vlt${e.n}_${j}`, tx(t) + 6, Y0 - 34, [{text, size: 12.5, color: tone === "green" ? "--green" : tone === "accent" ? "--accent" : "--red", weight: 750}])); });
      A.msg.forEach((e, j) => { const [a, t1, b, t2, text, tone = "accent", kind = "", p = 0] = e.x;
        const xa = tx(t1), ya = ly(a), xb0 = tx(t2), yb0 = ly(b), lost = kind === "lost";
        const xb = lost ? (xa + xb0)/2 : xb0, yb = lost ? (ya + yb0)/2 : yb0, id = `m${e.n}_${j}`;
        if (now(e) && ph < p) return;
        const flying = now(e) && ph === p;
        if (!flying) out.push(K.line(id, xa, ya, xb, yb, {tone: lost ? "red" : tone, w: 2.2, arrow: !lost, cross: lost, dash: kind === "dash", text: o.msgText === false ? "" : text, at: .5, tdy: (yb > ya ? -1 : 1) * 0 - 2, tdx: 0, depth: 3}));
        if (now(e) && ph <= p + 1 && text !== null) out.push(K.dot(`d${e.n}_${j}`, flying ? xa : xb, flying ? ya : yb, o.dotText ? text : "", {tone: lost ? "red" : tone, from: flying ? null : [xa, ya], R: 7, opacity: ph === p + 1 && lost ? 1 : undefined}));
      });
      const evLast = new Map(); A.ev.forEach((e, j) => { if (P0(e, e.x[4] ?? 0)) evLast.set(e.x[0] + "," + e.x[1] + "," + (e.x[5] ?? true), j); });
      A.ev.forEach((e, j) => { const [l, t, text, tone = "accent", p = 0, up = true] = e.x; if (!P0(e, p) || evLast.get(l + "," + t + "," + up) !== j) return;
        out.push(K.circ(`e${l}_${t}_${up}`, tx(t), ly(l), 6, {tone, depth: 7, solid: false}));
        if (text) out.push(K.text(`et${l}_${t}_${up}${text}`, tx(t), ly(l) + (up ? -18 : 22), [{text, size: 13, color: tone === "red" ? "--red" : tone === "green" ? "--green" : "--ink-strong", weight: 800}], {anchor: "middle"})); });
      A.tg.forEach((e, j) => { const [l, t, text, tone = "dark", p = 1, dy = -34] = e.x; if (!now(e) || ph < p) return;
        out.push(K.pill(`tg${e.n}_${j}`, tx(t), ly(l) + dy, text, tone)); });
      return out;
    }});
}

/* ---------- 2. Biểu đồ: trục x, y theo dữ liệu ----------
   o.x [min,max], o.y [min,max], o.xl, o.yl nhãn trục, o.xt, o.yt vạch chia.
   Mỗi nhịp đặt (giữ trong màn, theo id): ln {id:[điểm, tông, chữ, nét đứt, mọc dần]}, hl {id:[y, chữ, tông]}, vl {id:[x, chữ, tông]},
   band {id:[y0, y1, tông, chữ]}, vband {id:[x0, x1, tông, chữ]}, bar {id:[x, y, tông, chữ, rộng]}, pt {id:[x, y, chữ, tông]}; null để xoá. */
function chartV(o, K = KIT2){
  const X0 = o.X0 ?? 70, X1 = o.X1 ?? 470, Y0 = o.Y0 ?? 66, Y1 = o.Y1 ?? 290;
  const sx = v => X0 + (X1 - X0) * (v - o.x[0]) / (o.x[1] - o.x[0]), sy = v => Y1 - (Y1 - Y0) * (v - o.y[0]) / (o.y[1] - o.y[0]);
  const KEYS = ["ln", "hl", "vl", "band", "vband", "bar", "pt"];
  return ({prep(F){ KEYS.forEach(k => carry2(F, k)); },
    draw(f, ph){
      const out = [K.line("ax", X0, Y1, X1 + 10, Y1, {tone: "muted", w: 2, arrow: true, depth: 1}), K.line("ay", X0, Y1, X0, Y0 - 12, {tone: "muted", w: 2, arrow: true, depth: 1})];
      out.push(K.text("txl", X1 + 8, Y1 + 50, [{text: o.xl, size: 12.5, color: "--muted", weight: 700}], {anchor: "end"}));
      out.push(K.text("tyl", X0 - 8, Y0 - 34, [{text: o.yl, size: 12.5, color: "--muted", weight: 700}], {anchor: "start"}));
      (o.xt || []).forEach((v, i) => out.push(K.text("xt" + i, sx(Array.isArray(v) ? v[0] : v), Y1 + 24, [{text: String(Array.isArray(v) ? v[1] : v), size: 12.5, color: "--faint", weight: 600}], {anchor: "middle"})));
      (o.yt || []).forEach((v, i) => out.push(K.text("yt" + i, X0 - 9, sy(Array.isArray(v) ? v[0] : v), [{text: String(Array.isArray(v) ? v[1] : v), size: 12.5, color: "--faint", weight: 600}], {anchor: "end"})));
      if (!f) return out;
      Object.entries(f._vband).forEach(([id, [a, b, tone = "amber", text]]) => { out.push(K.box("vb" + id, sx(a), Y0, sx(b) - sx(a), Y1 - Y0, {tone, solid: false, r: 0, depth: 0, opacity: .55}));
        if (text) out.push(K.text("vbt" + id + text, (sx(a) + sx(b))/2, Y0 - 2, [{text, size: 12.5, color: "--muted", weight: 700}], {anchor: "middle"})); });
      Object.entries(f._band).forEach(([id, [a, b, tone = "amber", text]]) => { out.push(K.box("bd" + id, X0, sy(b), X1 - X0, sy(a) - sy(b), {tone, solid: false, r: 0, depth: 0, opacity: .55}));
        if (text) out.push(K.text("bdt" + id + text, X1 - 4, sy(b) + 12, [{text, size: 12.5, color: "--muted", weight: 700}], {anchor: "end"})); });
      Object.entries(f._hl).forEach(([id, [y, text, tone = "red"]]) => { out.push(K.line("hl" + id, X0, sy(y), X1, sy(y), {tone, w: 2, dash: true, depth: 2}));
        if (text) out.push(K.text("hlt" + id + text, X1, sy(y) - 13, [{text, size: 12.5, color: `--${tone === "accent" ? "accent" : tone === "green" ? "green" : tone === "amber" ? "muted" : "red"}`, weight: 750}], {anchor: "end"})); });
      Object.entries(f._vl).forEach(([id, [x, text, tone = "red"]]) => { out.push(K.line("vl" + id, sx(x), Y1, sx(x), Y0, {tone, w: 2, dash: true, depth: 2}));
        if (text) out.push(K.text("vlt" + id + text, sx(x) + 6, Y0 + 4, [{text, size: 12.5, color: `--${tone === "green" ? "green" : tone === "accent" ? "accent" : "red"}`, weight: 750}])); });
      Object.entries(f._bar).forEach(([id, [x, y, tone = "accent", text, w = 22]]) => { const top = sy(y);
        out.push(K.box("br" + id, sx(x) - w/2, top, w, Math.max(2, Y1 - top), {tone, r: 3, solid: false, depth: 3}));
        if (text) out.push(K.text("brt" + id + text, sx(x), top - 12, [{text, size: 12.5, weight: 750}], {anchor: "middle"})); });
      Object.entries(f._ln).forEach(([id, [pts, tone = "accent", text, dash, grow, lw]]) => {
        let P = pts.map(([x, y]) => [sx(x), sy(y)]);
        const isNew = f.b.ln && f.b.ln[id] && grow;
        if (isNew && ph < 2){ const n = Math.max(2, Math.ceil(P.length * (ph + 1) / 3)); P = P.slice(0, n); }
        out.push(K.path("ln" + id, P, {tone, dash, w: lw || 3}));
        if (text && (!isNew || ph >= 2)){ const [lx, ly] = P[P.length - 1]; out.push(K.text("lnt" + id + text, lx + 8, ly, [{text, size: 12.5, color: `--${tone === "green" ? "green" : tone === "red" ? "red" : tone === "muted" ? "muted" : tone === "violet" ? "violet" : "accent"}`, weight: 800}])); }
      });
      Object.entries(f._pt).forEach(([id, [x, y, text, tone = "accent", dy = -16]]) => { out.push(K.circ("pt" + id, sx(x), sy(y), 6, {tone, depth: 7}));
        if (text) out.push(K.text("ptt" + id + text, sx(x), sy(y) + dy, [{text, size: 12.5, weight: 800}], {anchor: "middle"})); });
      return out;
    }});
}

/* ---------- 3. Bảng: các hàng (tiến trình, bản sao) × các cột; ô đổi giá trị thì sáng lên trong nhịp đó ----------
   o.rows [tên], o.cols [tiêu đề]; màn đặt c0 {"r,c": [giá trị, tông]}; nhịp đặt c {"r,c": [giá trị, tông]} (tông giữ lại nếu bắt đầu bằng "!").
   rn {r: [chữ, tông]} ghi chú cuối hàng; pk [[r1, c1, r2, c2, chữ, tông, pha]] gói tin bay giữa hai ô. */
function gridV(o, K = KIT2){
  const X0 = o.X0 ?? 110, Y0 = o.Y0 ?? 92, CW = o.cw ?? 64, CH = o.ch ?? 40, GX = o.gx ?? 6, GY = o.gy ?? 14;
  const cx = c => X0 + c*(CW + GX), cy = r => Y0 + r*(CH + GY);
  return ({prep(F){ carry2(F, "c", o.c0); carry2(F, "rn", {});
      F.forEach((f, i) => f._prev = i > 0 && F[i-1].ai === f.ai ? F[i-1]._c : JSON.parse(JSON.stringify(f.a.c0 ?? o.c0 ?? {}))); },
    draw(f, ph){
      const out = [], rows = (f && f.a.rows) || o.rows, cols = (f && f.a.cols) || o.cols;
      cols.forEach((h, c) => out.push(K.text("ch" + c, cx(c) + CW/2, Y0 - 20, [{text: h, size: 12.5, color: "--muted", weight: 700}], {anchor: "middle"})));
      rows.forEach((nm, r) => {
        const [n0, n1] = Array.isArray(nm) ? nm : [nm];
        out.push(K.text("rh" + r, 0, cy(r) + CH/2 - (n1 ? 8 : 0), [{text: n0, size: 14}].concat(n1 ? [{text: n1, size: 12.5}] : [])));
        cols.forEach((_, c) => {
          const v = f ? f._c[`${r},${c}`] : (o.c0 || {})[`${r},${c}`];
          const val = v ? v[0] : "", tone0 = v && v[1] ? v[1] : "base", hot = f && f.b.c && f.b.c[`${r},${c}`] && ph >= (f.b.cp ?? 1);
          const keep = tone0.startsWith("!"), tone = keep ? tone0.slice(1) : hot ? (tone0 === "base" ? "accent" : tone0) : "base";
          const shown = f && f.b.c && f.b.c[`${r},${c}`] && ph < (f.b.cp ?? 1) ? prevVal(f, r, c) : val;
          out.push(K.box(`c${r}_${c}`, cx(c), cy(r), CW, CH, {tone: shown === "" && !hot && !keep ? "soft" : tone, text: shown, size: o.size || 14, hl: hot ? (tone === "red" ? "red" : tone === "green" ? "green" : "accent") : null, r: 6}));
        });
        const rn = f && f._rn[r];
        if (rn) out.push(K.text("rn" + r, cx(cols.length - 1) + CW + 14, cy(r) + CH/2, [{text: rn[0], size: 13, color: rn[1] === "red" ? "--red" : rn[1] === "green" ? "--green" : "--muted", weight: 750}]));
      });
      if (!f) return out;
      (f.b.pk || []).forEach(([r1, c1, r2, c2, text, tone = "accent", p = 0], j) => {
        const A = [cx(c1) + CW/2, cy(r1) + CH/2], B = [cx(c2) + CW/2, cy(r2) + CH/2];
        if (ph === p) out.push(K.dot(`gp${f.n}_${j}`, ...A, text, {tone}));
        else if (ph === p + 1) out.push(K.dot(`gp${f.n}_${j}`, ...B, text, {tone, from: A}));
      });
      (f.b.tg || []).forEach(([r, c, text, tone = "dark", p = 1], j) => { if (ph >= p) out.push(K.pill(`gt${f.n}_${j}`, cx(c) + CW/2, cy(r) - 16, text, tone)); });
      return out;
    }});
  function prevVal(f, r, c){ const v = f._prev && f._prev[`${r},${c}`]; return v ? v[0] : ""; }
}

/* ---------- 4. Đồ thị nút và cạnh (mạng, gossip, máy trạng thái) ----------
   o.nodes {id: [X, Y, tên, bán kính]}, o.edges [[a, b, cong]]; trạng thái mang qua nhịp:
   n {id: {t, tone, sub, hl}}, e {"a-b": {tone, cut, dash, text, arrow}}; pk [[a, b, chữ, tông, pha, dừng]] gói tin chạy trên cạnh;
   tg [[nút, chữ, tông, pha]] viên nhãn trên nút. */
function graphV(o, K = KIT2){
  return ({prep(F){ carry2(F, "n", o.n0); carry2(F, "e", o.e0); },
    draw(f, ph){
      const out = [], N = o.nodes, nst = f ? f._n : (o.n0 || {}), est = f ? f._e : (o.e0 || {});
      const R = id => N[id][3] || 26;
      const edgePts = (a, b) => { const [xa, ya] = N[a], [xb, yb] = N[b], d = Math.hypot(xb - xa, yb - ya), ux = (xb - xa)/d, uy = (yb - ya)/d;
        return [xa + ux*R(a), ya + uy*R(a), xb - ux*R(b), yb - uy*R(b)]; };
      (o.edges || []).forEach(([a, b, bend = 0]) => { const st = est[`${a}-${b}`] || {}, [x1, y1, x2, y2] = edgePts(a, b);
        const ox = bend ? -(y2 - y1) / Math.hypot(x2 - x1, y2 - y1) * bend : 0, oy = bend ? (x2 - x1) / Math.hypot(x2 - x1, y2 - y1) * bend : 0;
        if (st.hide) return;
        const L0 = Math.hypot(x2 - x1, y2 - y1) || 1, px = -(y2 - y1)/L0, py = (x2 - x1)/L0, sg = bend < 0 ? -1 : 1;   // chữ đặt lệch ra phía cạnh cong
        out.push(K.line(`ed${a}_${b}`, x1 + ox, y1 + oy, x2 + ox, y2 + oy, {tone: st.cut ? "red" : st.tone || "faint", w: st.tone ? 3 : 2, dash: st.cut || st.dash, arrow: st.arrow ?? !!o.directed, text: st.text, depth: 1,
          tcolor: st.tone || st.cut ? undefined : "var(--muted)", tdx: bend ? px*sg*14 : 0, tdy: st.tdy ?? (bend ? py*sg*14 : -12)}));
        if (st.cut) out.push(K.text(`edx${a}_${b}`, (x1 + x2)/2, (y1 + y2)/2, [{text: "✕", size: 18, color: "--red"}], {anchor: "middle"}));
      });
      Object.entries(N).forEach(([id, [X, Y, name, r]]) => { const st = nst[id] || {};
        out.push(K.circ("nd" + id, X, Y, r || 26, {tone: st.tone || "base", text: st.t ?? name, sub: st.sub ?? (N[id][4] || ""), subUp: N[id][5], hl: st.hl, size: st.size || 14, dash: st.dash})); });
      if (!f) return out;
      (f.b.pk || []).forEach(([a, b, text, tone = "accent", p = 0, stop = 1], j) => {
        const [x1, y1, x2, y2] = edgePts(a, b), B = [x1 + (x2 - x1)*stop, y1 + (y2 - y1)*stop];
        if (ph === p) out.push(K.dot(`gk${f.n}_${j}`, x1, y1, text, {tone}));
        else if (ph === p + 1 || (stop < 1 && ph > p + 1)) out.push(K.dot(`gk${f.n}_${j}`, ...B, text, {tone, from: [x1, y1]}));
      });
      (f.b.tg || []).forEach(([id, text, tone = "dark", p = 1, dy], j) => { if (ph >= p) out.push(K.pill(`nt${f.n}_${j}`, N[id][0], N[id][1] + (dy ?? -(R(id) + 18)), text, tone)); });
      return out;
    }});
}

/* Mỗi kiểu hình là một "khung nhìn" (view) {prep, draw}. Cảnh một kiểu: seq2/chart2/grid2/graph2.
   Cảnh trộn mix2: mỗi màn chọn khung nhìn riêng (a.view), ví dụ màn 1 là biểu đồ, màn 2 là sơ đồ thời gian. */
const seq2 = o => scene2({...o, ...seqV(o)});
const chart2 = o => scene2({...o, ...chartV(o)});
const grid2 = o => scene2({...o, ...gridV(o)});
const graph2 = o => scene2({...o, ...graphV(o)});
function mix2(o){
  const views = [];
  o.acts.forEach(a => { if (!views.includes(a.view)) views.push(a.view); });
  return scene2({...o,
    prep(F){ views.forEach(v => v.prep && v.prep(F.filter(f => f.a.view === v))); },
    draw(f, ph){
      const v = f ? f.a.view : (o.idleView || views[0]), vi = views.indexOf(v);
      return v.draw(f, ph).map(e => ({...e, id: `v${vi}_${e.id}`}));
    }});
}

/* =====================================================================
   Tiện ích dùng chung cho mọi chương
   ===================================================================== */
function mulberry(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ICO = {
  insight:`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/></svg>`,
  tip:`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>`,
  deep:`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>`,
  fail:`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/></svg>`,
  lab:`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/></svg>`,
};
const note = (kind, html) => `<div class="note ${kind === "insight" ? "" : kind}"><div class="ico">${ICO[kind]}</div><div>${html}</div></div>`;

/* Sách nguồn. Mỗi sách có bản gốc, bản Việt (mono) và bản song ngữ (dual).
   same: true = bản Việt và song ngữ trùng số trang với bản gốc.
   Sách mà bản Việt là ấn bản khác (DDIA) thì mỗi trích dẫn ghi riêng trang bản Việt. */
const SACH = "../../sach/";
const BOOKS = {
  DS:   {name:"Distributed Systems (Tanenbaum, van Steen)", file:"Distributed Systems Principles and Paradigms 2nd Ed (Tanenbaum, van Steen).pdf",
         mono:"Distributed Systems Principles and Paradigms 2nd Ed (Tanenbaum, van Steen).vi.mono.pdf",
         dual:"Distributed Systems Principles and Paradigms 2nd Ed (Tanenbaum, van Steen).vi.dual.pdf", same:true},
  DBI:  {name:"Database Internals (Petrov)", file:"Database Internals - A Deep Dive (Alex Petrov).pdf",
         mono:"Database Internals - A Deep Dive (Alex Petrov).vi.mono.pdf", dual:"Database Internals - A Deep Dive (Alex Petrov).vi.dual.pdf", same:true},
  DDIA: {name:"Designing Data-Intensive Applications (Kleppmann)", file:"Designing Data-Intensive Applications (Kleppmann).pdf",
         mono:"Designing Data-Intensive Applications - ban tieng Viet.pdf", dual:null, same:false,
         viEd:"ấn bản 2"},
  DSGO: {name:"Distributed Services with Go (Jeffery)", file:"Distributed Services with Go (Travis Jeffery).pdf",
         mono:"Distributed Services with Go (Travis Jeffery).vi.mono.pdf", dual:"Distributed Services with Go (Travis Jeffery).vi.dual.pdf", same:true},
  SDI1: {name:"System Design Interview Vol 1 (Alex Xu)", file:"System Design Interview Vol 1 2nd Ed (Alex Xu).pdf",
         mono:"System Design Interview Vol 1 2nd Ed (Alex Xu).vi.mono.pdf", dual:"System Design Interview Vol 1 2nd Ed (Alex Xu).vi.dual.pdf", same:true},
  MSP:  {name:"Microservices Patterns (Richardson)", file:"Microservices Patterns (Chris Richardson).pdf",
         mono:"Microservices Patterns (Chris Richardson).vi.mono.pdf", dual:"Microservices Patterns (Chris Richardson).vi.dual.pdf", same:true},
  KAFKA:{name:"Kafka: The Definitive Guide (Shapira và cộng sự)", file:"Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).pdf",
         mono:"Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).vi.mono.pdf",
         dual:"Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).vi.dual.pdf", same:false},
  DEDS: {name:"Designing Event-Driven Systems (Stopford)", file:"Designing Event-Driven Systems (Ben Stopford).pdf",
         mono:"Designing Event-Driven Systems - ban tieng Viet.pdf", dual:"Designing Event-Driven Systems - song ngu VI-EN.pdf", same:true},
  EIP:  {name:"Enterprise Integration Patterns (Hohpe, Woolf)", file:"Enterprise Integration Patterns (Hohpe, Woolf).pdf",
         mono:"Enterprise Integration Patterns (Hohpe, Woolf).vi.mono.pdf", dual:"Enterprise Integration Patterns (Hohpe, Woolf).vi.dual.pdf", same:true},
};
const href = (file, page) => SACH + encodeURIComponent(file) + (page ? "#page=" + page : "");
/* src(sách, trang gốc, nhãn, {vi: trang bản Việt nếu khác, viLabel: chương ở bản Việt}) */
function src(b, page, label, o = {}){
  const B = BOOKS[b], vp = o.vi ?? (B.same ? page : null);
  const vlab = B.viEd ? `Bản Việt (${B.viEd}${o.viLabel ? ", " + o.viLabel : ""})` : "Bản Việt";
  const mono = B.mono && vp ? `<a class="vi-link" target="_blank" rel="noopener" href="${href(B.mono, vp)}">${vlab} tr.${vp}</a>` : `<span class="vi-link off">Bản Việt: chưa có</span>`;
  const dual = B.dual && vp ? `<a class="vi-link" target="_blank" rel="noopener" href="${href(B.dual, vp)}">Song ngữ tr.${vp}</a>` : `<span class="vi-link off">Song ngữ: chưa có</span>`;
  return `<div class="srcrow"><a class="src" target="_blank" rel="noopener" href="${href(B.file, page)}">📖 ${B.name} · ${label} <span>tr.${page}</span></a><div class="vi-row">${mono}${dual}</div></div>`;
}
