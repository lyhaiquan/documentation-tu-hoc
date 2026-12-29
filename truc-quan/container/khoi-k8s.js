/* Bộ khối 3D dùng chung cho khóa Container và Kubernetes.
   Hình bám theo quy ước quen thuộc, tự dựng lại chứ không chép file logo:
   - Kubernetes: huy hiệu bảy cạnh, bánh lái bảy nan; node lục giác, pod đĩa tròn, volume trụ tím
     (theo sơ đồ "Kubernetes Basics" và bộ biểu tượng của kubernetes/community).
   - Docker: cá voi chở thùng hàng; container là thùng hàng vách tôn có cửa và thanh khóa. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const XANH = "#326ce5", TIM = "#5b4a8f", NGOC = "#1f4483";
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = h => new THREE.Color(h);

/* ---------- vật liệu ---------- */
export const chat = (m, o = {}) => new THREE.MeshStandardMaterial({ color: m, roughness: .42, metalness: .25, transparent: true, ...o });
export const sang = (m, k = 1.6, o = {}) => new THREE.MeshBasicMaterial({ color: C(m).multiplyScalar(k), transparent: true, ...o });
/* thép sơn cũ: loang màu, vệt bẩn dọc, độ bóng không đều */
export const thep = (m, o = {}) => { const v = chat(m, { roughness: .58, metalness: .45, ...o }); v.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vO;float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace("#include <color_fragment>", "#include <color_fragment>\nfloat bn=ns(vO*vec3(4.,.7,4.))*.6+ns(vO*2.1)*.4;diffuseColor.rgb*=mix(.58,1.12,bn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.055,.03),smoothstep(.7,.86,ns(vO*vec3(5.,1.1,5.)+9.))*.5);")
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(bn-.5)*.4,.2,1.);"); }; return v; };
/* vỏ kính: viền sáng, giữa trong */
export const kinh = (mau, manh = 1, mu = 2.2) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  uniforms: { m: { value: C(mau) }, k: { value: manh }, opacity: { value: 1 }, mu: { value: mu } },
  vertexShader: "varying vec3 n,e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
  fragmentShader: "varying vec3 n,e;uniform vec3 m;uniform float k,opacity,mu;void main(){float f=pow(clamp(1.-abs(dot(normalize(n),normalize(e))),0.001,1.),mu);gl_FragColor=vec4(m*(f*k+.03),1.)*opacity;}"
});

/* ---------- hình học ---------- */
const gon = g => { const k = g.index ? g.toNonIndexed() : g; k.deleteAttribute("uv"); return k; };
export const gop = ds => mergeGeometries(ds.map(gon));
export const hop = (a, b, c, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(a, b, c).translate(x, y, z);
export const lucGiac = (r, h) => new THREE.CylinderGeometry(r, r, h, 6);
/* viền lục giác: sáu thanh */
export function vienLucGiac(r, day = .1, cao = day) {
  const ds = []; for (let i = 0; i < 6; i++) ds.push(hop(r + day * .5, cao, day, 0, 0, r * .866).rotateY(Math.PI / 6 + i * Math.PI / 3)); return gop(ds);
}
/* vách tôn sóng, mặt hướng +z, dài theo x */
function vachTon(l, h, n, d) {
  const x = [], b = l / n; for (let i = 0; i < n; i++) for (const [u, z] of [[0, 0], [.32, 0], [.5, -d], [.82, -d]]) x.push([-l / 2 + (i + u) * b, z]); x.push([l / 2, 0]);
  const p = []; for (let i = 0; i + 1 < x.length; i++) { const [a, s] = x[i], [c, t] = x[i + 1]; p.push(a, 0, s, c, 0, t, c, h, t, a, 0, s, c, h, t, a, h, s); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
/* Thùng hàng. Đáy ở y = 0, cửa ở đầu +x. Trả về từng phần để có thể mở vách. */
export function thungHang(l = 8.4, h = 4.6, w = 4.2, nan = 15) {
  const t = h * .045, k = h * .085, kh = [], kd = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    kh.push(hop(k, h, k, x * (l - k) / 2, h / 2, z * (w - k) / 2));
    for (const y of [k * .6, h - k * .6]) kh.push(hop(k * 1.5, k * 1.2, k * 1.5, x * (l - k) / 2, y, z * (w - k) / 2));
  }
  for (const y of [t, h - t]) { for (const z of [-1, 1]) kh.push(hop(l, t * 1.6, t * 1.6, 0, y, z * (w - t * 1.6) / 2)); for (const x of [-1, 1]) kh.push(hop(t * 1.6, t * 1.6, w, x * (l - t * 1.6) / 2, y, 0)); }
  kh.push(hop(l - t, t, w - t, 0, t, 0));
  const ben = vachTon(l - k * 2, h - k, nan, h * .045).translate(0, k / 2, w / 2 - t * .4);
  const cua = [], khoa = [];
  for (const z of [-1, 1]) {
    cua.push(hop(t * .7, h - k * 1.6, w / 2 - k * .8, l / 2 - t, h / 2, z * (w / 4 - k * .2)));
    for (const u of [.13, .35]) {
      khoa.push(new THREE.CylinderGeometry(t * .28, t * .28, h * .9, 8).translate(l / 2 + t * .15, h / 2, z * w * u));
      for (const y of [.12, .88]) khoa.push(hop(t * .5, t * .9, t * 1.3, l / 2 + t * .1, h * y, z * w * u));
      khoa.push(hop(t * .35, t * .45, w * .13, l / 2 + t * .35, h * .42, z * w * (u - .05)));
    }
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [k * .6, h - k * .6]) khoa.push(hop(k * .55, k * .5, k * .08, x * (l - k) / 2, y, z * (w / 2 + k * .26)), hop(k * .08, k * .5, k * .55, x * (l / 2 + k * .26), y, z * (w - k) / 2));
  return {
    khung: gop(kh), truoc: gop([ben.clone().rotateY(Math.PI)]), sau: gop([ben.clone()]),
    dau: gop([vachTon(w - k * 2, h - k, Math.round(nan * w / l), h * .045).translate(0, k / 2, l / 2 - t * .4).rotateY(-Math.PI / 2)]),
    noc: gop([vachTon(l - k * 2, w - k, nan, h * .02).rotateX(-Math.PI / 2).translate(0, h - t * .7, (w - k) / 2)]),
    cua: gop(cua), khoa: gop(khoa)
  };
}
export const thungLien = t => gop([t.khung, t.truoc, t.sau, t.dau, t.noc, t.cua].map(g => g.clone()));

/* ---------- chữ và biểu tượng trên canvas ---------- */
export function anh(w, h, ve) { const c = document.createElement("canvas"); c.width = w; c.height = h; ve(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function bangChu(chu, w, h, { mau = "#e9e6df", nen = null, co = .62, dam = 500, k = 1 } = {}) {
  const H = 128, W = Math.round(H * w / h);
  const t = anh(W, H, g => { if (nen) { g.fillStyle = nen; g.fillRect(0, 0, W, H); } let s = H * co; g.font = `${dam} ${s}px Archivo,sans-serif`; const r = g.measureText(chu).width; if (r > W * .92) { s *= W * .92 / r; g.font = `${dam} ${s}px Archivo,sans-serif`; } g.fillStyle = mau; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(chu, W / 2, H * .53); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: C("#fff").multiplyScalar(k) }));
}
const bay = (r, q = 0) => Array.from({ length: 7 }, (_, i) => { const a = Math.PI / 2 + q + i * 2 * Math.PI / 7; return [Math.cos(a) * r, Math.sin(a) * r]; });
function duongBay(g, x, y, r) { g.beginPath(); bay(r).forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](x + a, y - b)); g.closePath(); }
function veHop(g, x, y, r, mau, ke) { /* khối lập phương nhìn chéo */
  const c = .866 * r, m = [[[0, -r], [c, -r / 2], [0, 0], [-c, -r / 2]], [[-c, -r / 2], [0, 0], [0, r], [-c, r / 2]], [[c, -r / 2], [0, 0], [0, r], [c, r / 2]]];
  g.fillStyle = mau; g.strokeStyle = ke; g.lineWidth = r * .13; g.lineJoin = "round"; for (const f of m) { g.beginPath(); f.forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](x + a, y + b)); g.closePath(); g.fill(); g.stroke(); }
}
function veRang(g, x, y, r, mau, lo) { g.fillStyle = mau; g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, q = i % 4 < 2 ? r : r * .74; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.fillStyle = lo; g.beginPath(); g.arc(x, y, r * .36, 0, 7); g.fill(); }
/* mặt huy hiệu: ten = chữ, kieu = pod | rang | node | tru */
function matHuyHieu(ten, kieu) {
  return anh(256, 256, g => {
    g.translate(128, 128); const tr = "#dfe4ee", x = "#1c3f8f";
    if (kieu === "pod") veHop(g, 0, -22, 54, tr, x);
    else if (kieu === "tru") { g.fillStyle = tr; g.beginPath(); g.ellipse(0, -48, 52, 18, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-52, -40); g.ellipse(0, -40, 52, 18, 0, Math.PI, 0, true); g.lineTo(52, 0); g.ellipse(0, 0, 52, 18, 0, 0, Math.PI); g.closePath(); g.fill(); }
    else { duongBay(g, 0, -20, 74); g.fillStyle = tr; g.fill(); if (kieu === "node") { veHop(g, 0, -62, 15, x, tr); veHop(g, -17, -33, 15, x, tr); veHop(g, 17, -33, 15, x, tr); veRang(g, 14, 10, 22, x, tr); veRang(g, -22, 2, 14, x, tr); } else { veRang(g, 0, -56, 18, x, tr); veRang(g, -32, -24, 18, x, tr); veRang(g, 14, -8, 30, x, tr); } }
    let s = 44; g.font = `600 ${s}px Archivo,sans-serif`; const r = g.measureText(ten).width; if (r > 150) g.font = `600 ${s * 150 / r}px Archivo,sans-serif`;
    g.fillStyle = tr; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ten, 0, 74);
  });
}
function phoiBay(r, day) { const s = new THREE.Shape(), d = bay(r), n = 7, e = .14; /* góc bo */
  for (let i = 0; i < n; i++) { const a = d[i], t = d[(i + n - 1) % n], u = d[(i + 1) % n], v = (b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], m = v(t, e), q = v(u, e); s[i ? "lineTo" : "moveTo"](...m); s.quadraticCurveTo(a[0], a[1], ...q); } s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: true, bevelSize: r * .03, bevelThickness: r * .03, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -day / 2); }
/* huy hiệu bảy cạnh dựng đứng, mặt trước hướng +z */
export function huyHieu(ten, kieu, r = 1) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(phoiBay(r, r * .16), chat("#1c3f8f", { roughness: .38, metalness: .55 })));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.8, r * 1.8), new THREE.MeshBasicMaterial({ map: matHuyHieu(ten, kieu), transparent: true, depthWrite: false })); m.position.z = r * .125; g.add(m); return g;
}
/* biểu tượng Kubernetes: bảy cạnh và bánh lái bảy nan */
export function banhLai(r = 1) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(phoiBay(r, r * .18), chat("#1c3f8f", { roughness: .34, metalness: .6 })));
  const ds = [new THREE.TorusGeometry(r * .46, r * .05, 10, 56), new THREE.TorusGeometry(r * .12, r * .045, 8, 28)];
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + i * 2 * Math.PI / 7; ds.push(new THREE.CapsuleGeometry(r * .032, r * .56, 4, 8).translate(0, r * .42, 0).rotateZ(a - Math.PI / 2)); }
  const m = new THREE.Mesh(gop(ds), chat("#d8dce4", { roughness: .25, metalness: .8, emissive: "#8fa4cc", emissiveIntensity: .18 })); m.position.z = r * .15; g.add(m); g.userData.lai = m; return g;
}

/* ---------- cá voi ---------- */
export function caVoi() {
  const g = new THREE.Group(), N = 150, M = 72, p = [], mau = [], ix = [], xanh = C("#16365f"), dam = C("#0e2442"), bung = C("#2b4a70");
  const tr = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i <= N; i++) {
    const s = i / N, x = -2.5 + s * 4.7, dau = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (s - .5) / .5), 2.5))), th = tr(0, .42, s);
    const day = -.9 * th * (.2 + .8 * dau) + (1 - th) * .72, dinh = .5 * th * (.1 + .9 * Math.pow(dau, .55)) + (1 - th) * 1.0, r = (.1 + 1.0 * tr(.02, .5, s)) * Math.max(.02, dau);
    for (let j = 0; j <= M; j++) { const a = j / M * 6.2832, c = Math.cos(a), n = Math.sin(a), e = n > 0 ? .55 : .86; /* lưng phẳng để chở thùng */
      const y = (day + dinh) / 2 + (dinh - day) / 2 * Math.sign(n) * Math.pow(Math.abs(n), e), z = r * Math.sign(c) * Math.pow(Math.abs(c), .8); p.push(x, y, z);
      const k = xanh.clone().lerp(dam, tr(.2, .55, y)); k.lerp(bung, tr(.02, -.02, y + .4 - .3 * tr(.42, .1, s)) * tr(.12, .3, s)); mau.push(k.r, k.g, k.b); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); b.setAttribute("color", new THREE.Float32BufferAttribute(mau, 3)); b.setIndex(ix); b.computeVertexNormals();
  const da = { roughness: .32, metalness: .35, side: THREE.DoubleSide }; g.add(new THREE.Mesh(b, chat("#fff", { ...da, vertexColors: true, })));
  const la = new THREE.SphereGeometry(1, 24, 14), xm = chat("#13304f", da), duoi = new THREE.Group();
  for (const z of [-1, 1]) { const f = new THREE.Mesh(la, xm); f.scale.set(.3, .05, .74); f.position.set(-.2, .14, z * .42); f.rotation.set(z * -.35, z * .55, 0); duoi.add(f); }
  duoi.position.set(-2.45, .92, 0); g.add(duoi); g.userData.duoi = duoi;
  for (const z of [-1, 1]) { const f = new THREE.Mesh(la, xm); f.scale.set(.42, .07, .24); f.position.set(.75, -.62, z * 1.05); f.rotation.set(z * .5, z * .5, 0); g.add(f); }
  return g;
}
