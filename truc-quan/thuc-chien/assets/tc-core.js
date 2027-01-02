/* Bên dưới lớp vỏ: phần dùng chung (chế độ sáng/tối, thanh trên, điều hướng bài, link sách, bộ vẽ SVG).
   Mỗi trang đặt trên <body>: data-root (đường dẫn tới thư mục khóa, ví dụ "../") và data-lesson (ví dụ "1.1").
   Khóa khác dùng chung bộ này đặt thêm data-course (tên khóa) và data-seen (khóa localStorage lưu bài đã đọc). */
(function () {
  const body = document.body, KEY = "thuc-chien-theme", SEEN = body.dataset.seen || "thuc-chien-da-doc";
  const root = body.dataset.root || "";
  const TC = (window.TC = { root, themeHooks: [] });

  TC.css = v => getComputedStyle(body).getPropertyValue(v).trim();
  TC.esc = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- chế độ Phòng tối / Sổ tay ---------- */
  try { const t = localStorage.getItem(KEY); if (t === "toi" || t === "giay") body.dataset.theme = t; } catch (e) {}
  if (!body.dataset.theme) body.dataset.theme = "toi";
  TC.toggleTheme = () => {
    const t = body.dataset.theme === "toi" ? "giay" : "toi";
    body.dataset.theme = t;
    try { localStorage.setItem(KEY, t); } catch (e) {}
    TC.themeHooks.forEach(f => f(t));
  };

  /* ---------- thanh trên ---------- */
  const top = document.createElement("div");
  top.className = "top";
  top.innerHTML = `<div class="in">
    <a class="brand" href="${root}index.html">${body.dataset.course ? `<b>${TC.esc(body.dataset.course)}</b>` : "<b>Bên dưới lớp vỏ</b> · Backend thực chiến"}</a>
    ${body.dataset.lesson ? `<a class="nav" href="${root}index.html">☰ Mục lục</a>` : ""}
    <button class="tbtn" id="themeBtn" aria-label="Đổi chế độ sáng/tối"></button></div>`;
  body.prepend(top);
  const btn = top.querySelector("#themeBtn");
  const label = () => (btn.textContent = body.dataset.theme === "toi" ? "☀ " + (body.dataset.tenSang || "Chế độ Sổ tay") : "☾ " + (body.dataset.tenToi || "Chế độ Phòng tối"));
  btn.onclick = () => { TC.toggleTheme(); label(); };
  label();

  /* ---------- link sách mở thẳng từ ổ ---------- */
  TC.sach = (file, page) => root + "../../sach/" + encodeURIComponent(file) + (page ? "#page=" + page : "");
  /* Đa số bản Việt trùng số trang với bản gốc. Ba loại không trùng:
     den: bản dịch chỉ tới trang đó · khuc: [gốc đầu, gốc cuối, trang Việt đầu] (bản dịch chỉ gồm vài chương, như vi-links.js)
     trang: bản Việt là ấn bản 2, tra từng trang được trích (bài mới trích trang khác thì thêm vào đây, thiếu thì không hiện link bản Việt). */
  const LECH_TRANG = {
    "Continuous Delivery (Humble, Farley).pdf": { den: 308 },
    "Linux Kernel Programming Part 2 (Kaiwan Billimoria).pdf": { den: 313 },
    "Stevens W.R. - TCP IP Illustrated, Vol.1, The Protocols.pdf": { den: 526 },
    "Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).pdf": { khuc: [[1, 6, 1], [22, 47, 7], [91, 188, 33], [221, 326, 131]] },
    "Designing Data-Intensive Applications (Kleppmann).pdf": { trang: { 31: 64, 33: 49, 35: 52, 36: 54, 37: 56, 38: 57, 39: 66, 62: 100, 94: 141, 98: 142, 102: 148, 105: 152, 110: 172, 119: 163, 133: 185, 134: 187, 139: 194, 144: 196, 151: 204, 153: 205, 156: 209, 182: 235, 183: 238, 184: 238, 186: 240, 187: 241, 227: 296, 228: 301, 229: 302, 232: 291, 236: 298, 245: 312, 261: 330, 264: 334, 268: 339, 279: 350, 283: 355, 296: 385, 303: 392, 308: 397, 310: 399, 311: 401, 313: 403, 317: 408, 325: 418, 352: 453, 436: 528, 463: 540, 468: 545, 474: 552, 475: 553, 476: 554, 483: 564, 526: 610, 538: 620, 539: 621, 540: 623 } }
  };
  const trangViet = (file, page) => {
    const L = LECH_TRANG[file], p = +page; if (!L || !p) return page;
    if (L.den) return p <= L.den ? page : null;
    if (L.trang) return L.trang[p] ?? null;
    const k = L.khuc.find(([a, b]) => p >= a && p <= b); return k ? k[2] + p - k[0] : null;
  };
  document.querySelectorAll("a.book[data-file]").forEach(a => {
    a.href = TC.sach(a.dataset.file, a.dataset.page);
    a.target = "_blank";
    if (a.dataset.vi) {
      const v = document.createElement("a");
      const trang = trangViet(a.dataset.file, a.dataset.page); if (trang === null) return; /* bản Việt không có trang này */
      v.href = TC.sach(a.dataset.vi, trang); v.target = "_blank";
      v.textContent = "bản Việt"; v.className = "vi";
      a.after(" · ", v);
    }
  });

  /* ---------- điều hướng bài trước / sau, đánh dấu đã đọc ---------- */
  TC.lessons = () => (window.KHOA || []).flatMap(p => p.lessons.map(l => ({ ...l, part: p })));
  TC.seen = () => { try { return JSON.parse(localStorage.getItem(SEEN) || "[]"); } catch (e) { return []; } };
  const id = body.dataset.lesson;
  if (id && window.KHOA) {
    try { const s = new Set(TC.seen()); s.add(id); localStorage.setItem(SEEN, JSON.stringify([...s])); } catch (e) {}
    const done = TC.lessons().filter(l => l.slug);
    const i = done.findIndex(l => l.id === id);
    const cell = (l, cls, tag) => l
      ? `<a class="${cls}" href="${root}bai/${l.slug}"><small>${tag} · Bài ${l.id}</small>${TC.esc(l.title).replace(/`([^`]+)`/g, "<code>$1</code>")}</a>`
      : `<span class="${cls}"><small>${tag}</small>${cls === "next" ? "Bài tiếp theo đang được viết" : "Đây là bài đầu tiên"}</span>`;
    const pager = document.createElement("nav");
    pager.className = "pager";
    pager.innerHTML = cell(done[i - 1], "prev", "← Bài trước") + cell(done[i + 1], "next", "Bài sau →");
    (document.querySelector("main") || body).append(pager);
  }

  /* ---------- bộ vẽ SVG: chữ trên màn hình không nhỏ hơn MINPX ---------- */
  TC.svgKit = (svg, vbWidth, minPx = 12.5) => {
    const NS = "http://www.w3.org/2000/svg";
    let k = 1;
    const fsOf = base => Math.max(base, minPx / k);
    const kit = {
      el(t, a = {}, p = svg) {
        const e = document.createElementNS(NS, t);
        for (const n in a) e.setAttribute(n, a[n]);
        if (t === "text") { const b = +(a["font-size"] || 16); e.dataset.fs = b; e.setAttribute("font-size", fsOf(b)); }
        p.append(e); return e;
      },
      fit() {
        k = (svg.getBoundingClientRect().width / vbWidth) || 1;
        svg.querySelectorAll("text[data-fs]").forEach(e => e.setAttribute("font-size", fsOf(+e.dataset.fs)));
      },
      get scale() { return k; },
    };
    addEventListener("resize", kit.fit);
    kit.fit();
    return kit;
  };
})();
