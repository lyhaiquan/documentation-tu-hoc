const n=(p0,p1,za=1.645,zb=0.8416)=>{const m=(p0+p1)/2;return ((za*Math.sqrt(2*m*(1-m))+zb*Math.sqrt(p0*(1-p0)+p1*(1-p1)))/(p1-p0))**2};
for(const [a,b] of [[.001,.005],[.001,.002],[.005,.01],[.01,.02]]){const x=n(a,b);console.log(a,b,Math.ceil(x),"5% of 600rps:",Math.ceil(x)/30,"s; 1/7:",x/(600/7))}
console.log(1-0.9**20-0.1**20)
