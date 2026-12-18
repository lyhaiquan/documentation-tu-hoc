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
    else if (BOX[s.kind]){
      const [w, d, h] = BOX[s.kind](s), [x, y, z] = s.pos;
      for (const dx of [-5, w + 5]) for (const dy of [-5, d + 5]) for (const dz of [0, h]) add(...P(x+dx, y+dy, z+dz)); // +5: bóng đổ
    }
  }
  return isFinite(x0) ? [x0, y0, x1, y1] : null;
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
