const C=(c,r)=>{const a=c*r;let B=1;for(let k=1;k<=c;k++)B=a*B/(k+a*B);return B/(1-r*(1-B))};
const W=(c,r)=>1+C(c,r)/(c*(1-r));
for(const c of [1,2,4,8,10,16,32]){let lo=0,hi=1;for(let i=0;i<60;i++){const m=(lo+hi)/2;W(c,m)<2?lo=m:hi=m}
let l2=0,h2=1;for(let i=0;i<60;i++){const m=(l2+h2)/2;W(c,m)<1.25?l2=m:h2=m}
console.log(c,[.5,.8,.9,.95].map(r=>W(c,r).toFixed(3)).join(' '),'W=2S',(lo*100).toFixed(1),'W=1.25S',(l2*100).toFixed(1),'P(wait)80',C(c,.8).toFixed(3))}
