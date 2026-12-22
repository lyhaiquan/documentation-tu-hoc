/* QA cho lab trên web: chạy code ban đầu, lời giải, và các bản sai do người kiểm đưa vào.
   await qaLab({ bad: ["code sai 1", ...] })  → { start: "Qua 0/5 …", sol: "Qua 5/5 …", bad: [...] , errors: [...] }
   Lời giải phải qua hết; code ban đầu và các bản sai phải trượt ít nhất một bài. */
window.qaLab = async function (opt = {}) {
  const host = document.querySelector(opt.el || "#ide");
  const ta = host.querySelector("textarea"), out = host.querySelector(".ide-out");
  const run = async code => {
    ta.value = code; ta.dispatchEvent(new Event("input"));
    host.querySelector(".run").click();
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 200)); if (!/Đang chạy/.test(out.textContent)) break; }
    return out.innerText.replace(/\n+/g, " | ");
  };
  const old = window.confirm; window.confirm = () => true;
  host.querySelector(".reset").click(); const start = ta.value;
  host.querySelector(".sol").click(); const sol = ta.value;
  window.confirm = old;
  const res = { start: (await run(start)).slice(0, 160), sol: (await run(sol)).slice(0, 400), bad: [] };
  for (const b of opt.bad || []) res.bad.push((await run(typeof b === "function" ? b(sol) : b)).slice(0, 300));
  const errors = [];
  if (!/^🎉/.test(res.sol)) errors.push("lời giải không qua hết");
  if (/^🎉/.test(res.start)) errors.push("code ban đầu lại qua hết");
  res.bad.forEach((b, i) => { if (/^🎉/.test(b)) errors.push("bản sai " + i + " lại qua hết"); });
  try { sessionStorage.clear(); } catch (e) {}
  host.querySelector(".ide-out").innerHTML = "";
  ta.value = start; ta.dispatchEvent(new Event("input"));
  try { sessionStorage.clear(); } catch (e) {}
  res.errors = errors;
  return res;
};
