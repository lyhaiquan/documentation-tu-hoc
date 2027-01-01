// Mô phỏng kiểm công thức bằng số, request Poisson
let s=12345; const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296};
const G=0.5772156649;
function run(r,d,gap,prob,n=20000){ // gap = khoảng nhìn trước tối đa để bắt đầu mô phỏng
  let S=0,T=0,one=0,miss=0;
  for(let i=0;i<n;i++){
    let t=-gap, Z=null, c=0;
    while(true){ t+=-Math.log(1-rnd())/r; if(Z!==null&&t>=Z+d)break;
      if(t>=0||rnd()<prob(-t)){ if(Z===null)Z=t; c++; } }
    S+=c; T+=Math.max(0,-Z); if(c===1)one++; if(-Z<d)miss++;
  }
  return {S:S/n,T:T/n,one:one/n,miss:miss/n};
}
const exp=(d,b)=>y=>Math.exp(-y/(d*b));
const uni=xi=>y=>y>=xi?0:1-y/xi;
for(const b of [0.5,1,2,4]) for(const r of [50,1000]) { const d=0.2; const x=run(r,d,d*b*(Math.log(r*d*b)+8),exp(d,b),r>500?4000:20000);
 console.log('exp b',b,'r',r,JSON.stringify(x),'e^1/b',Math.exp(1/b),'T≈',d*b*(Math.log(r*d*b)+G)); }
for(const r of [50,200,1000,5000]){const d=0.2; const T=d*(Math.log(r*d)+G);
 // đều có cùng khoảng sớm trung bình T: gap đầu = xi - u, u Rayleigh
 const xi=(()=>{let lo=T,hi=T*10+1;for(let i=0;i<60;i++){const m=(lo+hi)/2;const E=m-Math.sqrt(Math.PI*m/(2*r)); E<T?lo=m:hi=m}return lo})();
 const x=run(r,d,xi,uni(xi),r>500?3000:20000);
 console.log('uni r',r,'xi',xi,JSON.stringify(x),'approx',1+r*d*d/(2*xi)+d*Math.sqrt(Math.PI*r/(2*xi)),'exp T',T);}
for(const [r,d,b] of [[5,0.2,1],[1,5,1],[1,5,3],[1000,0.2,1],[0.02,0.2,1]]) console.log('miss',r,d,b,Math.exp(-r*d*b*Math.exp(-1/b)));
for(const b of [0.5,1,2,4,8]){const d=.2,r=1000,T=d*b*(Math.log(r*d*b)+G);const S=Math.exp(1/b);console.log('b',b,'S',S,'T',T,'q/s',S/(60+d-T), 'paper',(Math.exp(1/b)-1)*(b+1/Math.E))}
console.log('e^-5',Math.exp(-5),'0.2 ln', Math.exp(-1/0.2));
