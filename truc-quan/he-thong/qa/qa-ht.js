/* Kiểm trọn một bài khóa he-thong: animation khối 3D ở 2 nền × 3 khổ (375, 618, 1024), trang không cuộn ngang, và lab.
   Mở bài rồi nạp ../qa/qa-ht.js, chạy: await qaHT()  → { toi618: "ok" | [lỗi], …, lab: {…} }
   Khổ 375 (điện thoại) chỉ kiểm lỗi chạy và cuộn ngang, vì chữ phóng to ở đó được phép chật. */
var QA_HT = document.currentScript.src.replace(/[^/]*$/, "");
window.qaHT = async function () {
  const cu = localStorage.getItem("thuc-chien-theme"), res = {}, nap = (d, u) => new Promise(r => { const s = d.createElement("script"); s.src = u + "?" + Date.now(); s.onload = r; d.body.append(s); });
  for (const theme of ["giay", "toi"]) for (const [w, h] of [[375, 800], [618, 800], [1024, 768]]) {
    localStorage.setItem("thuc-chien-theme", theme);
    const f = document.createElement("iframe"); f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:.01;z-index:-1`; f.src = location.pathname + "?" + Date.now(); document.body.append(f);
    await new Promise(r => (f.onload = r)); await f.contentDocument.fonts.ready; await new Promise(r => setTimeout(r, 250));
    let E = f.contentWindow.HT.scenes.length ? f.contentWindow.HT.kiem() : ["trang không có animation"];
    if (w === 375) E = E.filter(e => /LỖI/.test(e));
    if (f.contentDocument.documentElement.scrollWidth > f.contentWindow.innerWidth) E.push("trang cuộn ngang");
    res[theme + w] = E.length ? E.slice(0, 25) : "ok"; f.remove();
  }
  if (cu) localStorage.setItem("thuc-chien-theme", cu); else localStorage.removeItem("thuc-chien-theme");
  await nap(document, QA_HT + "../../thuc-chien/qa/qa-lab.js"); const L = await qaLab({}); res.lab = { start: L.start.slice(0, 24), sol: L.sol.slice(0, 28), errors: L.errors };
  return res;
};
