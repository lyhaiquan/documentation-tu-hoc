const fs=require("fs");const s=fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/11-5.txt","utf8");
const code=s.split("===anim\n")[1].split("\n===start")[0];
let n=0,bad=0;
const chk=(...a)=>{for(const v of a.flat()) if(typeof v==="number"&&!isFinite(v)) bad++;};
let tx=[];const g0={box:(x,y,w,h,o={})=>{chk(x,y,w,h);if(x<3||x+w>897) {console.log("mép",o.title,x,w);bad++;}const t=Math.max((o.title||"").length*11.3+4,(o.sub||"").length*10.7+4);if(t>w){console.log("chữ tràn",o.title,o.sub,w);bad++;}},text:(x,y,t,o={})=>{chk(x,y);if(t===undefined){bad++;return;}const sz=Math.max(o.size||16,19.5),w=String(t).length*sz*0.55,l=o.anchor==="middle"?x-w/2:o.anchor==="end"?x-w:x;if(l<0||l+w>900){console.log("tràn khung",t,l,l+w);bad++;}const r={l,r:l+w,t:y-sz*0.75,b:y+sz*0.25,s:t};for(const q of tx)if(r.l<q.r&&q.l<r.r&&r.t<q.b&&q.t<r.b){console.log("đè",t,"|",q.s);bad++;}tx.push(r);},line:(a,b)=>chk(a,b),arrow:(a,b)=>chk(a,b),dot:(x,y)=>chk(x,y)};
const T=(t,c)=>[t,c];
const g=g0;new Function("TC","T",code)({stepper:o=>{o.modes.forEach((M,m)=>M.steps.forEach((S,i)=>{tx=[],o.draw(g,S,M,i,m);n++;}))}},T);
console.log("bước",n,"lỗi",bad);
