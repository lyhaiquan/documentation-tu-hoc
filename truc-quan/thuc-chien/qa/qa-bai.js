/* Kiểm trọn MỘT bài: animation ở 2 chế độ × 2 khổ (618, 1024) và lab.
   Mở bài, rồi: const s=document.createElement('script'); s.src='../qa/qa-bai.js?'+Date.now(); document.body.append(s)
   await qaBai({ bad: [["đoạn trong lời giải", "đoạn sai thay vào"], …] })
   → { giay618, toi618, giay1024, toi1024: "ok" | [lỗi], lab: { start, sol, bad, errors } }                  */
var QA_DIR = document.currentScript.src.replace(/[^/]*$/, "");      // khóa khác nạp chung bộ kiểm này
window.qaBai = async function (opt = {}) {
  const nap = (doc, f) => new Promise(r => { const s = doc.createElement("script"); s.src = QA_DIR + "" + f + "?" + Date.now(); s.onload = r; doc.body.append(s); });
  const cu = localStorage.getItem("thuc-chien-theme"), res = {}, chay = [];
  for (const theme of ["giay", "toi"]) for (const [w, h] of [[618, 800], [1024, 768]]) {
    localStorage.setItem("thuc-chien-theme", theme);
    const f = document.createElement("iframe");
    f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0.01;z-index:-1`;
    f.src = location.pathname + "?" + Date.now() + theme + w;
    document.body.append(f);
    await new Promise(r => (f.onload = r));
    await new Promise(r => setTimeout(r, 300));
    chay.push((async () => {
      await new Promise(r => setTimeout(r, 700));
      await nap(f.contentDocument, "qa-buoc.js");
      const q = await f.contentWindow.qaBuoc("#stage", 560);
      res[theme + w] = q.issues.length ? q.issues : "ok"; f.remove();
    })());
  }
  if (cu) localStorage.setItem("thuc-chien-theme", cu); else localStorage.removeItem("thuc-chien-theme");
  await Promise.all(chay);
  await nap(document, "qa-lab.js");
  const lac = [], bad = (opt.bad || []).map(([a, b]) => s => { if (!s.includes(a)) lac.push(a); return s.replace(a, b); });
  const L = await qaLab({ bad });
  res.lab = { start: L.start.slice(0, 22), sol: L.errors.length ? L.sol : L.sol.slice(0, 26), bad: L.bad.map(x => x.slice(0, 22)), errors: L.errors };
  if (lac.length) res.lab.khongThay = lac;
  return res;
};
