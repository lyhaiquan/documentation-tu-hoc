/* Kiểm animation của MỌI bài đã viết (theo khoa.js), mỗi bài trong một iframe có kích thước cho trước.
   Mở một trang bất kỳ trong bai/, rồi trong console:
     const s=document.createElement('script'); s.src='../qa/qa-tat-ca.js?'+Date.now(); document.body.append(s)
     await qaTatCa(1024, 768)      → { "1-1-static-binary.html": "ok" | [lỗi…], … }
   Bài dùng mô phỏng liên tục (không có #stepbar, ví dụ 8.3) được bỏ qua: kiểm riêng bằng tay. */
var QA_DIR = document.currentScript.src.replace(/[^/]*$/, "");      // khóa khác nạp chung bộ kiểm này
window.qaTatCa = async function (w = 1024, h = 768, wait = 450, song = 8) {
  const slugs = (window.KHOA || []).flatMap(p => p.lessons).filter(l => l.slug).map(l => l.slug);
  const res = {}, hang = [...slugs];
  const tho = async () => { for (let slug; (slug = hang.shift()); ) {
    const f = document.createElement("iframe");
    f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0.01;z-index:-1`;
    f.src = slug + "?" + Date.now();
    document.body.append(f);
    await new Promise(r => (f.onload = r));
    await new Promise(r => setTimeout(r, 800));
    const win = f.contentWindow;
    if (!win.document.querySelector("#stepbar")) { res[slug] = "bỏ qua (không phải dạng từng bước)"; f.remove(); continue; }
    await new Promise(r => { const s = win.document.createElement("script"); s.src = QA_DIR + "qa-buoc.js?" + Date.now(); s.onload = r; win.document.body.append(s); });
    const q = await win.qaBuoc("#stage", wait);
    res[slug] = q.issues.length ? q.issues : "ok";
    f.remove();
  } };
  await Promise.all(Array.from({ length: song }, tho));      // quét `song` bài cùng lúc
  return res;
};
