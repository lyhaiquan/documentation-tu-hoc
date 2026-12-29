/* Kiểm một bài khóa container. Mở bài, nạp ../qa/qa-ct.js, chạy: await qaCT()  → mọi mục phải là "ok".
   Soi: chữ đè chữ, đường cắt tên tầng, chữ ra ngoài khung (mọi bước, hai kiểu nhìn), tương phản chữ trên trang ở 5 bộ màu, trang cuộn ngang, lab. */
window.qaCT = async function () {
  const kq = {}, cu = localStorage.getItem("luong-tang-mau"), doc = c => { const v = (c.replace("srgb", "").match(/[\d.]+/g) || []).map(Number); return /^color\(/.test(c) ? v.map((x, i) => i < 3 ? x * 255 : x) : v; }, sang = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const e = CT.kiem(); kq.hinh = e.length ? e : "ok"; kq.cuonNgang = document.documentElement.scrollWidth > innerWidth ? "trang rộng hơn khung" : "ok";
  const be = [...document.querySelectorAll("main td:first-child code")].filter(c => c.getClientRects().length > 1).map(c => c.textContent); kq.bang = be.length ? "tên bị bẻ dòng: " + be.join(", ") : "ok";
  for (let i = 0; i < CT.THEME.length; i++) { CT.datMau(i); const xau = new Map(); document.querySelectorAll("body *").forEach(n => { if (![...n.childNodes].some(t => t.nodeType === 3 && t.data.trim()) || !n.offsetParent || n.closest("script,style") || n.disabled || +getComputedStyle(n).opacity < 1) return; let b = n, nen = [0, 0, 0, 0]; while (b) { nen = doc(getComputedStyle(b).backgroundColor); if (nen.length === 3 || nen[3] > .8) break; b = b.parentElement; } if (!b) return; const a = sang(doc(getComputedStyle(n).color)), z = sang(nen), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (r < 4.5) xau.set((n.className || n.tagName) + " " + n.textContent.trim().slice(0, 24), r.toFixed(2)); }); kq["mau" + i] = xau.size ? [...xau].slice(0, 12).map(x => x.join(": ")) : "ok"; }
  CT.datMau(+cu || 0); return kq;
};
/* Khung cảnh: màn hình rộng thì hình và bảng điều khiển vừa một màn hình, nút đứng yên ở mọi bước, lời dẫn không phải cuộn trong bảng. */
window.qaKhung = async function () {
  const E = new Set(), top = document.querySelector(".top"), cho = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), ngang = innerWidth >= 1160, duRong = innerWidth >= 1280 && innerHeight >= 700; /* màn nhỏ hơn: được cuộn lời dẫn trong bảng, nút vẫn đứng yên */
  for (const S of CT.scenes) { const h = S.host, q = x => h.querySelector(x), nut = q(".ctrl"), doc = q(".ct-doc"), san = q(".ct-san"); let y0; await cho();
    if (ngang) { const cao = h.offsetHeight, co = innerHeight - top.offsetHeight; if (cao > co && innerHeight >= 700) E.add(`khung cao ${cao}px, màn hình chỉ còn ${co}px`); if (q(".ct-ben").getBoundingClientRect().left < san.getBoundingClientRect().right - 1) E.add("bảng điều khiển không nằm bên phải hình"); if (san.scrollWidth > san.clientWidth + 1) E.add("hình phải cuộn ngang"); }
    S.opt.modes.forEach((m, i) => m.steps.forEach((b, j) => { S.dat(i, j); const n = `${i + 1}.${j + 1}: `, y = nut.getBoundingClientRect().top - h.getBoundingClientRect().top; if (y0 == null) y0 = y; if (Math.abs(y - y0) > 1) E.add(n + "nút bị nhảy chỗ"); if (duRong && doc.scrollHeight > doc.clientHeight + 1) E.add(n + `lời dẫn dài hơn bảng ${doc.scrollHeight - doc.clientHeight}px`);
      h.querySelectorAll(".ct-ben *").forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) E.add(n + "chữ tràn ô: " + e.textContent.slice(0, 30)); }); })); S.dat(0, 0); }
  return E.size ? [...E] : "ok";
};
