// kiểm số trong bài
for (const m of [0,0.27,0.4,0.8]) { const a=.3+2*m*.1,b=.22+5*m*.1; console.log(m,a.toFixed(3),b.toFixed(3),((b/a-1)*100).toFixed(1)); }
const W=[6.2,3.1,1.1,.62,.41,.38,.38,.39,.38,.38]; console.log("mean",W.reduce((a,b)=>a+b)/10, W.reduce((a,b)=>a+b)/10/.38, 6.2/.38);
const H=[1,1,1,1.02,1.06,1.1,1.12,1.12], av=i=>i.reduce((s,k)=>s+H[k],0)/4;
console.log(av([0,1,2,3]),av([4,5,6,7]),av([0,3,4,7]),av([1,2,5,6]), 1-(7/8)**5);
