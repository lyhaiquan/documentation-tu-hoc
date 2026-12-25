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
  document.querySelectorAll("a.book[data-file]").forEach(a => {
    a.href = TC.sach(a.dataset.file, a.dataset.page);
    a.target = "_blank";
    if (a.dataset.vi) {
      const v = document.createElement("a");
      v.href = TC.sach(a.dataset.vi, a.dataset.page); v.target = "_blank";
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
