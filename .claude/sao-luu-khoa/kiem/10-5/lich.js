const fs=require("fs");const src=fs.readFileSync("../../bai/10-5.txt","utf8");
const sol=src.split("===sol\n")[1].split("===worker")[0];const simulate=new Function(sol+";return simulate")();
for(const [mode,rate,secs,N] of [["rieng",200,60,4],["rieng",320,60,4],["chung",320,60,4],["chung",360,30,4],["chung",320,30,3],["chung",320,60,3]]){
 let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;const exp=m=>-m*Math.log(rnd());const jobs=[];
 for(let at=exp(1000/rate);at<secs*1000;at+=exp(1000/rate))jobs.push({at,need:exp(10),lane:Math.floor(rnd()*N)});
 const r=simulate(jobs,N,mode,0,secs*1000);const t=jobs.map((j,i)=>j.need+r.wait[i]).sort((a,b)=>a-b);
 console.log(mode,rate,secs,N,jobs.length,"W",(t.reduce((s,x)=>s+x,0)/t.length).toFixed(1),"p99",t[Math.floor(t.length*.99)].toFixed(0),"L",r.L.toFixed(1),"util",(r.util*100).toFixed(1));}
