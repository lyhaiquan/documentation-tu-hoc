/* QA cho animation dạng từng bước (có #modes .mode và #stepbar button).
   Nạp trong console:  const s=document.createElement('script'); s.src='../qa/qa-buoc.js?'+Date.now(); document.body.append(s)
   Rồi chạy:           await qaBuoc()        → { w, minpx, issues: [...] }   (issues rỗng = đạt)
   Kiểm ở MỌI chế độ, MỌI bước:
     - chữ đè chữ (R2)                      - chữ tràn khỏi khung SVG (R4)
     - chữ tràn khỏi ô chứa nó (R2/R3)       - chữ nhỏ hơn 12 px trên màn hình (R3)
     - màu chữ bị CSS đè, chữ nhạt (R3)     - nhãn mũi tên đè lên ô (R2)                                                    */
window.qaBuoc = async function (svgSel = "#stage", wait = 650) {
  const svg = document.querySelector(svgSel);
  const vb = svg.viewBox.baseVal.width;
  const ov = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 1 && b.top < a.bottom - 1;   // dọc nới 1 px: Linux làm tròn khung chữ theo px nên chờm 0,8 px mà nét không chạm
  const inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
  const rgb = c => { const o = document.createElement("i"); o.style.color = c; document.body.append(o); const v = getComputedStyle(o).color.match(/[\d.]+/g).map(Number); o.remove(); return v; };
  const nho = {}, mau = c => nho[c] || (nho[c] = rgb(c));
  const lum = c => { const v = mau(c).slice(0, 3).map(x => x / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const tuongPhan = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const panel = getComputedStyle(document.body).getPropertyValue("--panel").trim();
  const issues = []; let minpx = 99;
  const modes = [...document.querySelectorAll("#modes .mode")];
  for (let m = 0; m < Math.max(1, modes.length); m++) {
    if (modes[m]) modes[m].click();
    const n = document.querySelectorAll("#stepbar button").length;
    for (let s = 0; s < n; s++) {
      document.querySelectorAll("#stepbar button")[s].click();
      await new Promise(r => setTimeout(r, wait));
      const sr = svg.getBoundingClientRect();
      const texts = [...svg.querySelectorAll("text")].filter(t => t.textContent.trim());
      const tb = texts.map(t => t.getBoundingClientRect());
      const rects = [...svg.querySelectorAll("rect")].map(r => r.getBoundingClientRect());
      const found = [];
      texts.forEach((t, i) => {
        const px = +t.getAttribute("font-size") * sr.width / vb;
        minpx = Math.min(minpx, px);
        if (px < 12) found.push("chữ nhỏ " + px.toFixed(1) + "px: " + t.textContent);
        const b = tb[i];
        if (!inside(b, sr)) found.push("tràn khung SVG: " + t.textContent);
        const cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
        const host = rects.filter(r => cx > r.left && cx < r.right && cy > r.top && cy < r.bottom)
                          .sort((a, c) => a.width * a.height - c.width * c.height)[0];
        const f = t.getAttribute("fill"), that = getComputedStyle(t).fill;
        if (f && mau(f).join() !== mau(that).join()) found.push("màu chữ bị CSS đè: " + t.textContent);
        const o = [...svg.querySelectorAll("rect")].filter(r => { const q = r.getBoundingClientRect(), k = r.getAttribute("fill"); return k && k !== "none" && k !== "transparent" && cx > q.left && cx < q.right && cy > q.top && cy < q.bottom; }).pop();
        const tp = tuongPhan(that, o ? getComputedStyle(o).fill : panel);
        if (tp < 4 && !t.parentNode.querySelector("circle") && !t.closest("[opacity]")) found.push("chữ nhạt " + tp.toFixed(1) + ": " + t.textContent);
        if (host && !inside(b, host)) found.push("tràn khỏi ô: " + t.textContent);
        if (!host) rects.forEach(r => { if (ov(b, r) && !inside(r, b)) found.push("nhãn đè ô: " + t.textContent); });
      });
      for (let a = 0; a < tb.length; a++) for (let b = a + 1; b < tb.length; b++)
        if (ov(tb[a], tb[b])) found.push("chữ đè chữ: " + texts[a].textContent + " / " + texts[b].textContent);
      const k = sr.width / vb;
      if (rects.some(r => r.width > 2 && r.width < sr.width * 0.98 && (r.left < sr.left + 3 * k || r.right > sr.right - 3 * k))) found.push("ô dính mép khung");
      if (found.length) issues.push({ mode: m, step: s + 1, found: [...new Set(found)] });
    }
  }
  const below = document.querySelector(".below");
  if (below && below.children.length === 1 && below.children[0].getBoundingClientRect().width < below.getBoundingClientRect().width - 4)
    issues.push("ô terminal/bảng đứng một mình mà không kín hàng");
  const tran = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (tran > 1) issues.push("TRANG rộng hơn khung " + tran + "px (R4)");
  return { w: innerWidth, minpx: +minpx.toFixed(1), issues };
};
