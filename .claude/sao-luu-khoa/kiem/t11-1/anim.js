const fs=require("fs");const h=fs.readFileSync(process.argv[2],"utf8").replace(/\r/g,"");
const code=h.split("<script>")[1].split("</script>")[0];
const out=[];let n=0;
const w=(s,size,o)=>String(s).length*(o.mono?0.6:(o.weight>=700?0.58:0.55))*Math.max(19.5,size);
const TC={stepper:o=>{for(const [m,M] of o.modes.entries())M.steps.forEach((S,i)=>{n++;const T=[],B=[];
 const g={text(x,y,s,q={}){const W=w(s,q.size||16,q),a=q.anchor==="middle"?x-W/2:q.anchor==="end"?x-W:x;T.push([a,y,a+W,s])},
 box(x,y,W,H,q={}){B.push([x,y,x+W,y+H]);for(const s of [q.title,q.sub])if(s&&w(s,15,{weight:s===q.title?700:400,mono:q.mono})>W-4)out.push([m,i,"ô hẹp",s,W]);if(x<3||x+W>897)out.push([m,i,"ô sát mép",x,W])},
 line(){},arrow(a,b,l){},dot(){}};
 o.draw(g,S,M,i,m);
 for(const t of T){if(t[0]<0||t[2]>900||t[1]>o.vb[1])out.push([m,i,"chữ tràn",t[3],t[0]|0,t[2]|0]);
  for(const b of B)if(t[0]<b[2]&&t[2]>b[0]&&t[1]>b[1]&&t[1]-15<b[3])out.push([m,i,"chữ đè ô",t[3]]);
  for(const u of T)if(u!==t&&t[0]<u[2]&&t[2]>u[0]&&Math.abs(t[1]-u[1])<19&&t[3]<u[3])out.push([m,i,"đè chữ",t[3],u[3]]);}
});}};
new Function("TC",code)(TC);console.log(n,"bước",JSON.stringify(out));
