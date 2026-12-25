// Gắn link bản dịch tiếng Việt cạnh mọi link tới sách gốc đã được dịch.
// Bản mono (chỉ tiếng Việt) và dual (Anh | Việt) trùng số trang với bản gốc,
// nên giữ nguyên #page=N của link gốc.
// Thêm sách mới: thêm một dòng vào VI, khoá là tên file gốc.
// Bản dịch chỉ một phần: "max" (bỏ nút sau trang đó) hoặc "map" (đổi số trang).
(function () {
  "use strict";
  var VI = {
    "Distributed Services with Go (Travis Jeffery).pdf": {
      mono: "sach/Distributed Services with Go (Travis Jeffery).vi.mono.pdf",
      dual: "sach/Distributed Services with Go (Travis Jeffery).vi.dual.pdf" },
    // Chỉ dịch tới hết ch.5 (tr.313); các chương sau không có bản dịch.
    "Linux Kernel Programming Part 2 (Kaiwan Billimoria).pdf": {
      mono: "sach/Linux Kernel Programming Part 2 (Kaiwan Billimoria).vi.mono.pdf",
      dual: "sach/Linux Kernel Programming Part 2 (Kaiwan Billimoria).vi.dual.pdf",
      max: 313 },
    "Systems Performance 2nd Ed (Brendan Gregg).pdf": {
      mono: "sach/Systems Performance 2nd Ed (Brendan Gregg).vi.mono.pdf",
      dual: "sach/Systems Performance 2nd Ed (Brendan Gregg).vi.dual.pdf" },
    "CSAPP_2016.pdf": { mono: "sach/CSAPP_2016.vi.mono.pdf", dual: "sach/CSAPP_2016.vi.dual.pdf" },
    "Distributed Systems Principles and Paradigms 2nd Ed (Tanenbaum, van Steen).pdf": {
      mono: "sach/Distributed Systems Principles and Paradigms 2nd Ed (Tanenbaum, van Steen).vi.mono.pdf",
      dual: "sach/Distributed Systems Principles and Paradigms 2nd Ed (Tanenbaum, van Steen).vi.dual.pdf" },
    "Database Internals - A Deep Dive (Alex Petrov).pdf": {
      mono: "sach/Database Internals - A Deep Dive (Alex Petrov).vi.mono.pdf",
      dual: "sach/Database Internals - A Deep Dive (Alex Petrov).vi.dual.pdf" },
    "PostgreSQL 14 Internals (Egor Rogov).pdf": {
      mono: "sach/PostgreSQL 14 Internals (Egor Rogov).vi.mono.pdf",
      dual: "sach/PostgreSQL 14 Internals (Egor Rogov).vi.dual.pdf" },
    "High Performance Browser Networking (Ilya Grigorik).pdf": {
      mono: "sach/High Performance Browser Networking (Ilya Grigorik).vi.mono.pdf",
      dual: "sach/High Performance Browser Networking (Ilya Grigorik).vi.dual.pdf" },
    // Chỉ dịch trang 1-526 (chương 1-24); giáo án không link quá trang 499
    "Stevens W.R. - TCP IP Illustrated, Vol.1, The Protocols.pdf": {
      mono: "sach/Stevens W.R. - TCP IP Illustrated, Vol.1, The Protocols.vi.mono.pdf",
      dual: "sach/Stevens W.R. - TCP IP Illustrated, Vol.1, The Protocols.vi.dual.pdf" },
    "Linux Kernel Development 3rd Ed (Robert Love).pdf": {
      mono: "sach/Linux Kernel Development 3rd Ed (Robert Love).vi.mono.pdf",
      dual: "sach/Linux Kernel Development 3rd Ed (Robert Love).vi.dual.pdf" },
    "The Linux Programming Interface (Kerrisk).pdf": {
      mono: "sach/The Linux Programming Interface (Kerrisk).vi.mono.pdf",
      dual: "sach/The Linux Programming Interface (Kerrisk).vi.dual.pdf" },
    "Container Security 2nd Ed (Liz Rice).pdf": {
      mono: "sach/Container Security 2nd Ed (Liz Rice).vi.mono.pdf",
      dual: "sach/Container Security 2nd Ed (Liz Rice).vi.dual.pdf" },
    "Operating Systems - Three Easy Pieces.pdf": {
      mono: "sach/Operating Systems - Three Easy Pieces.vi.mono.pdf",
      dual: "sach/Operating Systems - Three Easy Pieces.vi.dual.pdf" },
    "Understanding AI Infra v1.0 EN (Bojie Li).pdf": {
      mono: "sach/Understanding AI Infra v1.0 EN (Bojie Li).vi.mono.pdf",
      dual: "sach/Understanding AI Infra v1.0 EN (Bojie Li).vi.dual.pdf" },
    "Docker Deep Dive 2020 Ed (Nigel Poulton).pdf": {
      mono: "sach/Docker Deep Dive 2020 Ed (Nigel Poulton).vi.mono.pdf",
      dual: "sach/Docker Deep Dive 2020 Ed (Nigel Poulton).vi.dual.pdf" },
    "Kubernetes Up and Running - 3rd Ed 2022 (Early Release).pdf": {
      mono: "sach/Kubernetes Up and Running - 3rd Ed 2022 (Early Release).vi.mono.pdf",
      dual: "sach/Kubernetes Up and Running - 3rd Ed 2022 (Early Release).vi.dual.pdf" },
    "Learning Go 2nd Ed (Jon Bodner).pdf": {
      mono: "sach/Learning Go 2nd Ed (Jon Bodner).vi.mono.pdf",
      dual: "sach/Learning Go 2nd Ed (Jon Bodner).vi.dual.pdf" },
    "Linkers and Loaders (John Levine).pdf": {
      mono: "sach/Linkers and Loaders (John Levine).vi.mono.pdf",
      dual: "sach/Linkers and Loaders (John Levine).vi.dual.pdf" },
    "HTTP The Definitive Guide (Gourley, Totty).pdf": {
      mono: "sach/HTTP The Definitive Guide (Gourley, Totty).vi.mono.pdf",
      dual: "sach/HTTP The Definitive Guide (Gourley, Totty).vi.dual.pdf" },
    "Network Security 3rd Ed (Kaufman, Perlman, Speciner, Perlner).pdf": {
      mono: "sach/Network Security 3rd Ed (Kaufman, Perlman, Speciner, Perlner).vi.mono.pdf",
      dual: "sach/Network Security 3rd Ed (Kaufman, Perlman, Speciner, Perlner).vi.dual.pdf" },
    "Enterprise Integration Patterns (Hohpe, Woolf).pdf": {
      mono: "sach/Enterprise Integration Patterns (Hohpe, Woolf).vi.mono.pdf",
      dual: "sach/Enterprise Integration Patterns (Hohpe, Woolf).vi.dual.pdf" },
    "Microservices Patterns (Chris Richardson).pdf": {
      mono: "sach/Microservices Patterns (Chris Richardson).vi.mono.pdf",
      dual: "sach/Microservices Patterns (Chris Richardson).vi.dual.pdf" },
    "Observability Engineering 2nd Ed (Majors, Fong-Jones, Miranda).pdf": {
      mono: "sach/Observability Engineering 2nd Ed (Majors, Fong-Jones, Miranda).vi.mono.pdf",
      dual: "sach/Observability Engineering 2nd Ed (Majors, Fong-Jones, Miranda).vi.dual.pdf" },
    // Chỉ dịch phần I–II (tr.1–308): trang sau đó không gắn nút
    "Continuous Delivery (Humble, Farley).pdf": {
      mono: "sach/Continuous Delivery (Humble, Farley).vi.mono.pdf",
      dual: "sach/Continuous Delivery (Humble, Farley).vi.dual.pdf",
      max: 308 },
    // Bản dịch chỉ gồm tr.1–6 và ch.1, 3, 4, 6, 7, 8 ghép liền (236 trang): đổi số trang theo map
    "Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).pdf": {
      mono: "sach/Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).vi.mono.pdf",
      dual: "sach/Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).vi.dual.pdf",
      // [trang gốc đầu, trang gốc cuối, trang bản dịch tương ứng với trang gốc đầu]
      map: [[1, 6, 1], [22, 47, 7], [91, 188, 33], [221, 326, 131]] }
  };

  var css = document.createElement("style");
  css.textContent =
    "a.vi-link{display:inline-block!important;width:auto!important;margin:0 0 0 4px!important;padding:0 5px!important;" +
    "border:1px solid currentColor!important;border-radius:3px;font-size:.75em;line-height:1.5;" +
    "text-decoration:none;opacity:.8;vertical-align:baseline;background:none}" +
    "a.vi-link:hover{opacity:1}a.vi-link::before,a.vi-link::after{content:none!important}" +
    ".vi-row{display:block;margin:2px 0 4px 4px}";
  document.head.appendChild(css);

  function target(href) {
    var file = decodeURIComponent(href.split("#")[0].split("?")[0]).split("/").pop();
    return VI[file];
  }

  // Đổi #page=N của bản gốc sang trang của bản dịch; null nếu bản dịch không có trang đó
  function viHash(t, hash) {
    var m = /^#page=(\d+)/.exec(hash);
    if (!m) return hash;
    var p = +m[1];
    if (t.max && p > t.max) return null;
    if (!t.map) return hash;
    for (var i = 0; i < t.map.length; i++) {
      var r = t.map[i];
      if (p >= r[0] && p <= r[1]) return "#page=" + (r[2] + p - r[0]) + hash.slice(m[0].length);
    }
    return null;
  }

  function make(base, path, label, title, page) {
    var a = document.createElement("a");
    a.className = "vi-link";
    a.href = base + path.split("/").map(encodeURIComponent).join("/") + page;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label;
    a.title = title;
    return a;
  }

  function scan(root) {
    var links = (root.querySelectorAll ? root : document).querySelectorAll("a[href]:not(.vi-link):not([data-vi])");
    for (var i = 0; i < links.length; i++) {
      var a = links[i], raw = a.getAttribute("href"), t;
      try { t = target(raw); } catch (e) { continue; }
      if (!t) continue;
      a.setAttribute("data-vi", "1");
      var hash = raw.indexOf("#") >= 0 ? raw.slice(raw.indexOf("#")) : "";
      hash = viHash(t, hash);
      if (hash === null) continue;  // trang này không có trong bản dịch
      // Giữ phần thư mục gốc (ROOT/PDFBASE) mà trang đang dùng trước "sach/..."
      var dir = raw.split("#")[0];
      var base = dir.slice(0, Math.max(0, dir.lastIndexOf("sach/")));
      var dual = make(base, t.dual, "Song ngữ", "Bản dịch song ngữ Anh | Việt", hash);
      var mono = make(base, t.mono, "VI", "Bản dịch tiếng Việt", hash);
      var disp = getComputedStyle(a).display;
      if (disp === "block" || disp === "flex" || disp === "grid") {
        // Link gốc chiếm cả dòng: đặt hai nút thành một dòng nhỏ ngay bên dưới
        var row = document.createElement("span");
        row.className = "vi-row";
        row.appendChild(mono); row.appendChild(dual);
        a.parentNode.insertBefore(row, a.nextSibling);
      } else {
        a.parentNode.insertBefore(dual, a.nextSibling);
        a.parentNode.insertBefore(mono, a.nextSibling);
      }
    }
  }

  function start() {
    scan(document);
    // Nhiều trang sinh link bằng JavaScript sau khi tải: theo dõi để gắn tiếp
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        if (ms[i].type === "attributes") { scan(document); return; }
        for (var j = 0; j < ms[i].addedNodes.length; j++)
          if (ms[i].addedNodes[j].nodeType === 1) { scan(document); return; }
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
