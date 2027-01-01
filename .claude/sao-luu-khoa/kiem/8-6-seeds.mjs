import fs from "fs";
const D="D:/Temp/claude/s/808512082245/scratchpad/kiem/8-6-src/";
const w=fs.readFileSync(D+"worker.js","utf8").replace("const TESTS = [","return {makeEnv, zipfRun};\nconst TESTS = [");
const load=(code,n)=>new Function(code+";return {makeCache}")();
const ok=(c,m)=>{if(!c)throw new Error(m)};
const {makeEnv,zipfRun}=new Function("load","ok",w)(load,ok);
const e=makeEnv(fs.readFileSync(D+"sol.js","utf8"));
for(const s of [1,5,10]){let d=[];for(let seed=1;seed<=300;seed++){e.calls=0;const r=zipfRun(e,s,seed);d.push(r.best-r.got);}d.sort((a,b)=>a-b);console.log(s,"gap min",d[0].toFixed(4),"med",d[150].toFixed(4),"max",d[299].toFixed(4));}
