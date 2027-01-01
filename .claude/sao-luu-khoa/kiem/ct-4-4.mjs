import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-4-4.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
const H = `let NOW=0,SEQ=0,timers=[];const now=()=>NOW;const sleep=ms=>new Promise(r=>timers.push({t:NOW+Math.max(0,+ms||0),s:SEQ++,r}));const ok=(c,m)=>{if(!c)throw{fail:m}};
const load=(code,names)=>new Function('"use strict";\\n'+code+"\\n;return {"+names.map(n=>n+": typeof "+n+' === "function" ? '+n+" : null").join(",")+"};")();
async function mot(code,i){NOW=0;SEQ=0;timers=[];const e=makeEnv(code);let done=false,err;TESTS[i].run(e).then(()=>done=true,x=>{done=true;err=x});for(let k=0,idle=0;k<400000;k++){await new Promise(r=>setImmediate(r));if(done)return err?(err.fail||err.message):null;if(!timers.length){if(++idle>3)return"treo";continue}idle=0;timers.sort((a,b)=>a.t-b.t||a.s-b.s);const x=timers.shift();NOW=x.t;x.r()}return"quá lâu"}`;
const ctx = vm.createContext({ setImmediate }); vm.runInContext(H + "\n" + sec.worker + ";globalThis.mot=mot;globalThis.N=TESTS.length", ctx);
const run = async code => { const out = []; for (let i = 0; i < ctx.N; i++) { let r; try { r = await ctx.mot(code, i); } catch (x) { r = x.message; } if (r) out.push(i + 1 + ". " + r); } return out; };
const t0 = Date.now(), L = await run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết", Date.now() - t0 + " ms"); console.log("ban đầu trượt:", (await run(sec.start)).length, "/", ctx.N);
const bad = {
"nối lại từ RV của list": ["rv = e.object.rv;                   // kể cả BOOKMARK", ""],
"bỏ qua RV của bookmark": ["rv = e.object.rv;                   // kể cả BOOKMARK", 'if (e.type !== "BOOKMARK") rv = e.object.rv;'],
"lưu bookmark như object": ['else if (e.type !== "BOOKMARK") ghi', "else ghi"],
"410 vẫn dùng RV cũ": ["{ rv = null; break; }", "{ await api.sleep(800); break; }"],
"list lại không phát xóa": ["if (!con.has(ten)) xoa(", "if (false) xoa("],
"list lại xóa sạch rồi báo trùng": ["  const con = new Set", "  kho.clear();\n  const con = new Set"],
"đứt là list lại": ["      await api.sleep(cho);", "      rv = null;\n      await api.sleep(cho);"],
"không chờ": ["      await api.sleep(cho);\n", ""],
"không có trần": ["Math.min(cho * 2, 30000)", "cho * 2"],
"chờ cố định": ["Math.min(cho * 2, 30000)", "800"],
"không đặt lại backoff": ["        cho = 800;\n        if (e.type", "        if (e.type"],
"báo trùng cùng RV": ["if (cu && cu.rv === o.rv) return;", ""],
"xóa thứ không có vẫn báo": ["if (!cu) return;\n  kho.delete", "kho.delete"],
"lỗi 500 thì list lại": ["throw new Error(e.object.message);", "rv = null; break;"],
"lỗi 500 nối lại ngay": ["throw new Error(e.object.message);", "break;"],
};
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = await run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 120)); } console.log("bỏ sót:", sot);
