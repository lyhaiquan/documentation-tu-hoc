/* Engine bài "dựng dần". Dữ liệu từng bài nằm trong BAI (nguon/<bài>/ban-ve.js). Mô tả các trường: BAN-GIAO.md */
const $=q=>document.querySelector(q),NS="http://www.w3.org/2000/svg",S=$("#s");
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const kep=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),tron=x=>{x=kep(x);return x*x*(3-2*x)},noi=(a,b,t)=>a+(b-a)*t;
/* ---- ký hiệu: mỗi loại một hình, tâm (0,0), nằm trong khung 124 x 116 ---- */
const R=(g,x,y,w,h,r,c="k")=>el("rect",{x,y,width:w,height:h,rx:r,class:c},g),C=(g,x,y,r,c="k")=>el("circle",{cx:x,cy:y,r,class:c},g),D=(g,d,c="k")=>el("path",{d,class:c},g);
const tru=(g,x,y,w,h,e=12)=>{D(g,`M${x-w/2} ${y-h/2+e}V${y+h/2-e}A${w/2} ${e} 0 0 0 ${x+w/2} ${y+h/2-e}V${y-h/2+e}`);el("ellipse",{cx:x,cy:y-h/2+e,rx:w/2,ry:e,class:"k"},g)};
const luc=g=>D(g,"M-34 -54H34Q40 -54 43 -49L62 -5Q64 0 62 5L43 49Q40 54 34 54H-34Q-40 54 -43 49L-62 5Q-64 0 -62 -5L-43 -49Q-40 -54 -34 -54Z");
const rack=(g,x,y,w=92)=>{for(let i=0;i<3;i++){R(g,x-w/2,y-50+i*35,w,30,7);C(g,x-w/2+15,y-35+i*35,4.5,"d");D(g,`M${x} ${y-35+i*35}H${x+w/2-14}`,"n")}};
const HINH={
 nguoi:g=>{D(g,"M-42 50C-42 12 -24 4 0 4S42 12 42 50Z");C(g,0,-26,24)},
 maychu:g=>rack(g,0,0), cum:g=>{R(g,-26,-56,84,96,8,"k mo2");R(g,-38,-50,84,96,8,"k mo2");rack(g,-10,6,88)},
 cong:g=>{R(g,-56,-44,112,88,10);D(g,"M-56 -20H56","n");D(g,"M-30 14H24M8 -2L26 14L8 30","n")},
 lb:g=>{C(g,0,0,56);D(g,"M-38 0H-8M-8 0L26 -28M-8 0H32M-8 0L26 28M14 -30L28 -30L24 -16M22 -9L34 0L22 9M24 16L28 30L14 30","n")},
 khien:g=>{D(g,"M0 -56L48 -38V-4C48 28 26 46 0 57C-26 46 -48 28 -48 -4V-38Z");D(g,"M-20 -16H20L15 20H-15ZM-24 -16H24","n");C(g,0,-32,5,"d")},
 tokenizer:g=>{luc(g);R(g,-38,-18,38,26,4,"k n2");D(g,"M-38 -8H0","n");D(g,"M8 0H20M14 -6L20 0L14 6","n");C(g,36,0,10,"d")},
 thanhtoan:g=>{luc(g);[[-32,0],[0,0],[32,0]].forEach(([x],i)=>C(g,x,0,10,i==2?"d":"k n2"));D(g,"M-21 0H-11M11 0H21","n")},
 bonoi:g=>{luc(g);D(g,"M-46 0H-22M-22 -18V18H-4C10 18 16 8 16 0S10 -18 -4 -18ZM16 -9H32M16 9H32","n")},
 version:g=>{luc(g);R(g,-26,-26,40,26,4,"k n2");R(g,-18,-12,40,26,4,"k n2");R(g,-10,2,40,26,4,"k n2")},
 proxy:g=>{luc(g);D(g,"M-40 0H-12M-12 0L16 -20H34M-12 0H34M-12 0L16 20H34","n");C(g,-12,0,6,"d")},
 db:g=>{tru(g,0,0,84,108,15);D(g,"M-42 -14A42 15 0 0 0 42 -14M-42 14A42 15 0 0 0 42 14","n")},
 shard:g=>{tru(g,-38,0,42,84,9);tru(g,38,0,42,84,9);tru(g,0,10,46,92,10)},
 khothe:g=>{tru(g,0,0,92,110,15);D(g,"M-12 4V-6A12 12 0 0 1 12 -6V4","n");R(g,-18,4,36,28,5,"d")},
 bangkhoa:g=>{tru(g,0,0,84,104,14);C(g,-14,10,11,"k n2");D(g,"M-3 10H26M16 10V20M25 10V18","n")},
 redis:g=>{tru(g,0,0,88,104,14);D(g,"M6 -22L-16 12H0L-6 38L18 2H2Z","d")},
 hangdoi:g=>{D(g,"M-52 -32H50A13 32 0 0 1 50 32H-52A13 32 0 0 1 -52 -32Z");el("ellipse",{cx:-51,cy:0,rx:12,ry:32,class:"k"},g);[-22,4,30].forEach((x,i)=>R(g,x-9,-16,18,32,4,i==2?"d":"k n2"))},
 worker:g=>{let d="";for(let i=0;i<8;i++){const a=i*Math.PI/4,p=(r,b)=>`${(r*Math.cos(a+b)).toFixed(1)} ${(r*Math.sin(a+b)).toFixed(1)}`;d+=(i?"L":"M")+p(40,-.26)+"L"+p(55,-.17)+"L"+p(55,.17)+"L"+p(40,.26)}D(g,d+"Z");C(g,0,0,17,"k n2")},
 dongho:g=>{C(g,0,0,54);D(g,"M0 -32V0L22 14M0 -54V-44M0 44V54M-54 0H-44M44 0H54","n")},
 ml:g=>{[-26,0,26].forEach(v=>D(g,`M${v} -56V-42M${v} 42V56M-56 ${v}H-42M42 ${v}H56`,"n"));R(g,-42,-42,84,84,10);[[-22,-16],[-22,16]].forEach(a=>[[4,-22],[4,0],[4,22]].forEach(b=>{D(g,`M${a}L${b}`,"n3");D(g,`M${b}L26 0`,"n3")}));[[-22,-16],[-22,16],[4,-22],[4,0],[4,22]].forEach(([x,y])=>C(g,x,y,6,"k n2"));C(g,26,0,8,"d")},
 nganhang:g=>{D(g,"M-56 -18L0 -54L56 -18Z");[-36,-12,12,36].forEach(x=>R(g,x-7,-10,14,42,2));R(g,-54,36,108,16,4)},
 the:g=>{R(g,-58,-38,116,76,12);R(g,-58,-22,116,16,0,"d");D(g,"M-42 18H-8M22 18H42","n")},
 chuyen:g=>{C(g,0,0,54);D(g,"M-28 -12H26M12 -26L28 -12L12 2M28 16H-26M-12 2L-28 16L-12 30","n")},
 xo:g=>{D(g,"M-48 -36L-34 46Q-32 54 -22 54H22Q32 54 34 46L48 -36");el("ellipse",{cx:0,cy:-36,rx:48,ry:14,class:"k"},g);R(g,-16,-2,14,14,3,"d");C(g,12,22,8,"k n2")},
 so:g=>{R(g,-50,-50,100,100,8);D(g,"M0 -50V50M-40 -28H-10M10 -28H40M-40 -8H-10M10 -8H40M-40 12H-10M10 12H40","n");D(g,"M-40 34H-10M10 34H40","n vg")},
 bang:g=>{R(g,-54,-44,108,88,8);R(g,-54,-44,108,24,8,"d");D(g,"M-54 2H54M-54 24H54M-10 -20V44","n")}};
const {N,E,LOI,CHAY,VUNG,TOAN,KH,HEP={},KYHIEU,CHON,hinh}=BAI,ART=[...document.querySelectorAll(".nhip")];if(hinh)Object.assign(HINH,hinh({el,C,D,R,tru,luc,rack}));
const mui=svg=>{const d=el("defs",{},svg);for(const[k,c]of[["d","chu2"],["b","xanh"],["t","do"],["x","do"],["c","coban"]]){const m=el("marker",{id:svg.id+"-"+k,viewBox:"0 0 10 10",refX:8,refY:5,markerWidth:5,markerHeight:5,orient:"auto"},d);el("path",{d:"M0 0L10 5L0 10Z",style:`fill:var(--${c})`},m)}};
const dung=svg=>{mui(svg);const gv=el("g",{},svg),gd=el("g",{},svg),gn=el("g",{},svg),B={n:{},e:[],v:[]};
 VUNG.forEach(([d,s,x,y,a,c,giua])=>{const g=el("g",{},gv);el("path",{d,class:"vung",style:`stroke:var(--${c})`},g);const e=el("text",{x,y,class:"vt","text-anchor":giua?"middle":"start",style:`--c:28;fill:var(--${c})`},g);e.textContent=s;B.v.push([g,a])});
 E.forEach(([d,a,b,k])=>{const e=el("path",{d,class:"day "+k,"marker-end":`url(#${svg.id}-${k})`},gd);B.e.push([e,a,b])});
 for(const i in N){const[h,t,a,b,p]=N[i],g=el("g",{class:"nut","data-i":i},gn);C(g,0,0,76,"hao");HINH[h](g);const e=el("text",{x:0,y:90,"text-anchor":"middle",class:"ten",style:"--c:28"},g);e.textContent=t;B.n[i]=g}return B};
const B=dung(S);const gl=el("g",{},S);C(gl,0,0,24,"loi");D(gl,"M-9 -9L9 9M9 -9L-9 9","loi2");const gc=el("g",{},S);
const vt=(i,T)=>{const p=N[i][4];let j=0;while(j<p.length-1&&p[j+1][0]<=T)j++;if(j==p.length-1)return[p[j][1],p[j][2]];const f=tron((T-p[j][0])/(p[j+1][0]-p[j][0]));return[noi(p[j][1],p[j+1][1],f),noi(p[j][2],p[j+1][2],f)]};
const song=(T,a,b)=>Math.min(a<=0?1:kep((T-a+.3)/.28),b>=99?1:kep(1-(T-b-.05)/.25));
const CAM=[KH[0]||TOAN];for(let i=1,k=CAM[0];i<ART.length;i++){k=KH[i]||k;CAM.push(k)}if(!KH[ART.length-1])CAM[ART.length-1]=TOAN;window.CAM=CAM;const SO=CAM.length;
const hepm=()=>innerWidth<=1000;const may=T=>{const i=Math.min(SO-2,Math.floor(T)),f=T-i,h=hepm(),a=h&&HEP[i]||CAM[i],b=h&&HEP[i+1]||CAM[i+1];if(a===b)return a;const s=tron((f-.1)/.75),g=j=>noi(a[j],b[j],s);return[g(0),g(1),g(2),g(3)]};
let T=0,hop=[1,1];const co=()=>{const b=S.getBoundingClientRect();hop=[b.width,b.height]};
const ve=x=>{T=x;const v=may(x),sc=Math.min(hop[0]/v[2],hop[1]/v[3]);S.setAttribute("viewBox",v.map(q=>q.toFixed(1)).join(" "));const fs=kep(12.3/sc,24,x<1?42:33),an=sc<.36&&x>1||sc<.27,mo=kep(1-(x-.1)/.5),lx=(hop[0]/sc-v[2])/2,ly=(hop[1]/sc-v[3])/2,X0=v[0]-lx,X1=v[0]+v[2]+lx,Y0=v[1]-ly,Y1=v[1]+v[3]+ly;S.style.setProperty("--k",(fs/28).toFixed(3));
 for(const i in N){const g=B.n[i],n=N[i],o=song(x,n[2],n[3]),p=vt(i,x<.5&&n[2]>0?99:x),ma=mo*.16;const tr=x<.5?1:tron((Math.min(p[0]-X0,X1-p[0],p[1]-Y0+36,Y1-p[1])-88)/12),k=Math.max(o,n[3]<99||n[2]==0?0:ma)*(.3+.7*tr);g.lastChild.setAttribute("y",(64+fs*.95).toFixed(1));g.style.opacity=k;g.style.display=k<=.01?"none":"";g.setAttribute("transform",`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);g.lastChild.style.opacity=an||o<.5?0:tr;g.firstChild.style.opacity=x>.5&&n[2]==Math.round(x)&&x<SO-1.4?o:0}
 B.e.forEach(([e,a,b])=>{const o=Math.max(song(x,a,b),b>=99&&a>0?mo*.14:0);e.style.opacity=o;e.style.display=o<=.01?"none":""});
 B.v.forEach(([g,a])=>{const o=song(x,a,99);g.style.opacity=o;g.style.display=o<=.01?"none":"";const e=g.lastChild,ex=+e.getAttribute("x"),ey=+e.getAttribute("y"),gi=e.getAttribute("text-anchor")=="middle";e.style.opacity=an||ex-(gi?70:0)<X0+6||ex+(gi?70:150)>X1||ey-34<Y0?0:1});
 const l=LOI[Math.round(x)],ol=l?kep(1-(Math.abs(x-Math.round(x))-.1)/.2):0;gl.style.opacity=ol;gl.style.display=ol?"":"none";if(l)gl.setAttribute("transform",`translate(${l[0]+56} ${l[1]-54})`)};
/* chấm chạy */
let dangChay=-1,CH=[],vong=4;const nap=i=>{dangChay=i;gc.replaceChildren();CH=(CHAY[i]||[]).map(([d,k,t,h=1])=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const L=p.getTotalLength(),g=el("g",{class:"cham "+k},gc);if(k=="t"&&BAI.the){R(g,-17,-12,34,24,5,"");R(g,-17,-6,34,6,0,"v")}else if(k=="g")R(g,-12,-12,24,24,6,"");else C(g,0,0,12,"");return{p,L,t,h,g,dai:Math.max(.35,L/480)}});vong=Math.max(...CH.map(c=>c.t+c.dai*c.h),1)+1};
window.cham=s=>CH.forEach(c=>{const f=(s-c.t)/c.dai,o=f>=0&&f<=c.h;c.g.style.display=o?"":"none";if(o){const q=c.p.getPointAtLength(tron(f)*c.L);c.g.setAttribute("transform",`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`)}});window.VONG=()=>vong;window.nap=nap;
/* ---- cuộn ---- */
const it=matchMedia("(prefers-reduced-motion:reduce)").matches;let dich=0,tu=0,bd=0,dai=1,mocCham=0;
const nhipVe=n=>{const f=kep((n-bd)/dai);if(T!=dich)ve(f>=1?dich:noi(tu,dich,Math.abs(dich-tu)>1.01?tron(f):f));if(T==dich){if(dangChay!=dich){nap(dich);mocCham=n}cham(it?CH[0]?CH[0].t+CH[0].dai*.5:0:((n-mocCham)/1000)%vong)}else if(dangChay!=-1){gc.replaceChildren();CH=[];dangChay=-1}if(!window.DUNG)requestAnimationFrame(nhipVe)};
const toi=i=>{ART.forEach((a,j)=>a.classList.toggle("on",j==i));$("#o").textContent=ART[i].dataset.o;$("#dem").textContent=`${i+1} / ${SO}`;$(".lai i").style.setProperty("--p",100*i/(SO-1)+"%");dich=i;tu=T;bd=performance.now();dai=it?1:CAM[i]===CAM[Math.round(T)]?950:1500};
let nay=-1;const cuon=()=>{const y=innerHeight*(hepm()?.77:.5);let m=0,g=1e9;ART.forEach((a,i)=>{const b=a.getBoundingClientRect(),d=y<b.top?b.top-y:y>b.bottom?y-b.bottom:0;if(d<g){g=d;m=i}});if(m!=nay){nay=m;toi(m)}};
const den=i=>{i=kep(i,0,SO-1);const b=ART[i].getBoundingClientRect(),tr=hepm()?innerHeight*.54:0;scrollTo({top:scrollY+b.top-tr-Math.max(0,(innerHeight-tr-b.height)/2),behavior:it?"auto":"smooth"})};
addEventListener("scroll",cuon,{passive:true});addEventListener("resize",()=>{co();ve(T);cuon()});
let hen=0;const dungTu=()=>{clearInterval(hen);hen=0;$("#chay").textContent="Tự chạy"};$("#lui").onclick=()=>{dungTu();den(nay-1)};$("#toi").onclick=()=>{dungTu();den(nay+1)};
$("#chay").onclick=()=>{if(hen)return dungTu();$("#chay").textContent="Dừng";den(nay==SO-1?0:nay+1);hen=setInterval(()=>nay>=SO-1?dungTu():den(nay+1),8000)};addEventListener("wheel",()=>hen&&dungTu(),{passive:true});
addEventListener("keydown",e=>{if(/INPUT|SELECT/.test(e.target.tagName)||e.target.closest&&e.target.closest("#to"))return;const b=$(".hanh").getBoundingClientRect();if(b.bottom<innerHeight*.5||b.top>innerHeight*.5)return;const d=e.key=="ArrowRight"?1:e.key=="ArrowLeft"?-1:0;if(d){dungTu();den(nay+d)}});
/* ---- bảng ký hiệu ---- */
KYHIEU.forEach(([h,t])=>{const d=document.createElement("div"),s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","-66 -64 132 128");s.setAttribute("aria-hidden","true");HINH[h](s);d.append(s,t);$("#kyhieu").append(d)});
/* ---- bản vẽ đầy đủ ---- */
const V2=$("#to"),B2=dung(V2);V2.setAttribute("viewBox",[TOAN[0]+30,TOAN[1]+20,TOAN[2]-30,TOAN[3]-30].join(" "));for(const i in N){const g=B2.n[i],p=vt(i,SO-1);if(N[i][3]<99){g.remove();continue}g.setAttribute("transform",`translate(${p[0]} ${p[1]})`);g.firstChild.style.opacity=0;g.setAttribute("tabindex",0);g.setAttribute("role","button");g.setAttribute("aria-label",N[i][1]);const mo=()=>xem(i);g.onclick=mo;g.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();mo()}}}B2.e.forEach(([e,a,b])=>b<99&&e.remove());
const xem=i=>{for(const j in B2.n)B2.n[j].firstChild.style.opacity=j==i?1:0;const n=N[i],c=n[7].startsWith("Mình")?"k":"m";$("#tin").innerHTML=`<h3>${n[1]}</h3><p>${n[5]}</p><p>${n[6]=="mọi bài toán"?"Có mặt từ viên gạch đầu tiên.":"Sinh ra từ bài toán "+n[6]+"."} <span class="the ${c}">${n[7]}</span></p>`};B2.v.forEach(([g])=>g.style.opacity=1);xem(CHON);
document.querySelectorAll("a[href]").forEach(a=>{if(!a.getAttribute("href").startsWith("#")&&!a.dataset.noi){a.target="_blank";a.rel="noopener"}});
const mau=m=>{document.documentElement.dataset.mau=m;$("#mau").textContent=m=="toi"?"Nền sáng":"Nền tối";try{localStorage.setItem("ben-trong-mau",m)}catch(e){}};$("#mau").onclick=()=>mau(document.documentElement.dataset.mau=="toi"?"sang":"toi");let m0;try{m0=localStorage.getItem("ben-trong-mau")}catch(e){}mau(m0=="sang"?"sang":"toi");
window.ve=ve;window.den=den;
/* cho bộ kiểm: dây cắt chữ, dây xuyên khối lạ, chấm che chữ */
window.KIEM_THEM=T=>{const L=new Set(),m=S.getScreenCTM(),hc=[...S.querySelectorAll(".nut,.vung")].length,X=[...S.querySelectorAll("text")].filter(e=>+(e.style.opacity||1)>.5&&e.parentNode.style.display!=="none"&&+(e.parentNode.style.opacity||1)>.5).map(e=>{const r=e.getBoundingClientRect(),d=r.height*.18;return[r.left-2,r.top+d,r.right+2,r.bottom-d,e.textContent]}),K=Object.keys(N).filter(i=>B.n[i].style.display!=="none"&&+B.n[i].style.opacity>.5).map(i=>[...vt(i,T),N[i][1]]);
 const qua=(d,ten)=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const n=p.getTotalLength();for(let s=0;s<=n;s+=6){const q=p.getPointAtLength(s),x=q.x*m.a+m.e,y=q.y*m.d+m.f;X.forEach(r=>{if(x>r[0]&&x<r[2]&&y>r[1]&&y<r[3])L.add(ten+" cắt chữ: "+r[4])});K.forEach(k=>{if(Math.abs(q.x-k[0])<50&&Math.abs(q.y-k[1])<46)L.add(ten+" xuyên khối: "+k[2])})}};
 B.e.forEach(([e,a,b])=>{if(T>=a&&T<=b)qua(e.getAttribute("d"),"dây")});
 /* đầu dây nào cũng phải chạm một khối đang có ở nhịp này, kể cả khối đang mờ ở mép, hoặc nhập vào một dây khác */
 const O=Object.keys(N).filter(i=>T>=N[i][2]&&T<=N[i][3]).map(i=>vt(i,T));W=E.filter(([d,a,b])=>T>=a&&T<=b).map(e=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",e[0]);const o=[],n=p.getTotalLength();for(let s=0;s<=n;s+=8)o.push(p.getPointAtLength(s));return[e[0],o]});E.forEach(([d,a,b])=>{if(T<a||T>b)return;const p=document.createElementNS(NS,"path");p.setAttribute("d",d);[0,p.getTotalLength()].forEach(s=>{const q=p.getPointAtLength(s);if(!O.some(k=>Math.abs(q.x-k[0])<76&&Math.abs(q.y-k[1])<130)&&!W.some(([w,o])=>w!=d&&o.some(r=>Math.hypot(r.x-q.x,r.y-q.y)<20)))L.add("dây hở đầu: "+d)})});(CHAY[T]||[]).forEach(c=>{qua(c[0],"chấm");if(!E.some(([d,a,b])=>T>=a&&T<=b&&(d==c[0]||gan(d,c[0]))))L.add("chấm không có dây: "+c[0])});return[...L]};
const gan=(a,b)=>{const q=d=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const n=p.getTotalLength();return[p.getPointAtLength(0),p.getPointAtLength(n)]},[x,y]=q(a),[u,v]=q(b),k=(s,t)=>Math.hypot(s.x-t.x,s.y-t.y)<12;return k(x,v)&&k(y,u)};
co();ve(0);cuon();requestAnimationFrame(nhipVe);
