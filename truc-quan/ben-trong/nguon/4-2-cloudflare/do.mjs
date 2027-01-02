// node do.mjs xa|nham|dan|gan|tang|xoa|dia|ho   Mọi kết nối chỉ trên 127.0.0.1.
import http from "node:http";import https from "node:https";import net from "node:net";import {execFileSync} from "node:child_process";
import {mkdtempSync,readFileSync,rmSync} from "node:fs";import os from "node:os";import path from "node:path";
import {Bien} from "./bien.mjs";
const ngu=ms=>new Promise(r=>setTimeout(r,ms)),so=(x,n=0)=>x.toLocaleString("vi-VN",{minimumFractionDigits:n,maximumFractionDigits:n});
const tv=a=>[...a].sort((x,y)=>x-y)[a.length>>1],mo=s=>new Promise(r=>s.listen({port:0,host:"127.0.0.1",backlog:2000},()=>r(s.address().port)));
let hat=42;const rnd=()=>{hat=(hat+0x6D2B79F5)|0;let t=Math.imul(hat^hat>>>15,1|hat);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const zipf=(n,s)=>{const c=new Float64Array(n);let t=0;for(let i=0;i<n;i++)c[i]=t+=1/(i+1)**s;return()=>{const x=rnd()*t;let a=0,b=n-1;while(a<b){const m=a+b>>1;c[m]<x?a=m+1:b=m}return a}};
const xin=(cong,url,h={},agent)=>new Promise((ok,hong)=>{const t=performance.now();let dau;http.get({port:cong,host:"127.0.0.1",path:url,headers:{host:"shop.vn",...h},agent:agent??false},r=>{const k=[];dau=performance.now()-t;r.on("data",d=>k.push(d)).on("end",()=>ok({ma:r.statusCode,h:r.headers,than:Buffer.concat(k),dau,het:performance.now()-t}))}).on("error",hong)});

const P={
async xa(){
  const d=mkdtempSync(path.join(os.tmpdir(),"bien-"));execFileSync("openssl",["req","-x509","-newkey","ec","-pkeyopt","ec_paramgen_curve:prime256v1","-nodes","-keyout","k.pem","-out","c.pem","-days","2","-subj","/CN=shop.vn"],{cwd:d,stdio:"ignore"});
  const tls={key:readFileSync(path.join(d,"k.pem")),cert:readFileSync(path.join(d,"c.pem"))};rmSync(d,{recursive:true});
  const than=Buffer.alloc(20000,"a");
  const goc=await mo(https.createServer(tls,(q,r)=>{r.setHeader("cache-control","max-age=3600");r.end(than)})),gocHttp=await mo(http.createServer((q,r)=>{r.setHeader("cache-control","max-age=3600");r.end(than)}));
  // đường dài: mỗi chiều trễ rtt/2; bắt tay TCP được tính bằng cách giữ kết nối mới một vòng
  const duong=(toi,rtt)=>mo(net.createServer(a=>{a.pause();const b=net.connect(toi,"127.0.0.1");a.setNoDelay();b.setNoDelay();const nen=(x,y)=>{x.on("data",k=>setTimeout(()=>y.writable&&y.write(k),rtt/2));x.on("close",()=>setTimeout(()=>y.destroy(),rtt/2));x.on("error",()=>{})};setTimeout(()=>{nen(a,b);nen(b,a);a.resume()},rtt)}));
  const xa=await duong(goc,200),b=new Bien({goc:{host:"127.0.0.1",port:await duong(gocHttp,200)}}),bien=await mo(https.createServer(tls,(q,r)=>b.xuLy(q,r))),gan=await duong(bien,10);
  const lay=(cong,url)=>new Promise(ok=>{const t=performance.now();https.get({host:"127.0.0.1",port:cong,path:url,agent:false,rejectUnauthorized:false,headers:{host:"shop.vn"}},r=>{const x=performance.now()-t;r.resume().on("end",()=>ok(x))})});
  const do_=async(c,u)=>{const o=[];for(let i=0;i<7;i++)o.push(await lay(c,u(i)));return tv(o)};
  const t1=await do_(xa,()=>"/a.css");await lay(gan,"/mo.css");const t2=await do_(gan,i=>"/b"+i+".css");await lay(gan,"/c.css");const t3=await do_(gan,()=>"/c.css");
  console.log(`Khách cách máy gốc 200 ms một vòng, cách máy biên 10 ms. Kết nối mới, TLS 1.3, tới byte đầu tiên, trung vị 7 lần:\n  đi thẳng tới gốc: ${so(t1)} ms\n  qua biên, biên chưa có file nhưng đã nối sẵn với gốc: ${so(t2)} ms\n  qua biên, biên có sẵn: ${so(t3)} ms`)},
async nham(){
  let n=0;const gocS=http.createServer((q,r)=>{n++;const u=new URL(q.url,"http://x");if(u.pathname=="/tai-khoan"){r.setHeader("cache-control","private");return r.end("xin chào "+(q.headers.cookie??"khách"))}r.setHeader("etag",'"v1"');r.setHeader("cache-control","max-age=1");if(q.headers["if-none-match"]=='"v1"'){r.statusCode=304;return r.end()}r.end(Buffer.alloc(100000,"b"))});const goc={host:"127.0.0.1",port:await mo(gocS)};
  // cache ngây thơ: khóa là URL, cái gì cũng giữ
  const kho=new Map(),ngay=await mo(http.createServer(async(q,r)=>{if(!kho.has(q.url))kho.set(q.url,await xin(goc.port,q.url,q.headers));r.end(kho.get(q.url).than)}));
  const b=new Bien({goc,bo:["utm_source","fbclid"]}),bien=await mo(http.createServer((q,r)=>b.xuLy(q,r)));
  const thu=async c=>{let sai=0;for(let i=0;i<1000;i++){const t=(await xin(c,"/tai-khoan",{cookie:"nguoi"+i})).than+"";if(t!="xin chào nguoi"+i)sai++}return sai};
  console.log(`1.000 người đăng nhập, mỗi người mở trang tài khoản của mình:\n  giữ mọi thứ theo URL: ${so(await thu(ngay))} người thấy trang của người khác\n  theo luật Cache-Control: ${so(await thu(bien))} người`);
  n=0;for(let i=0;i<1000;i++)await xin(ngay,"/logo.png?fbclid="+i);const n1=n;n=0;for(let i=0;i<1000;i++)await xin(bien,"/logo.png?fbclid="+i);const n2=n;
  console.log(`1.000 lượt xem một ảnh, mỗi lượt kèm một mã theo dõi khác nhau, số lần phải hỏi gốc:\n  khóa là nguyên URL: ${so(n1)}\n  khóa đã bỏ mã theo dõi: ${so(n2)} (hạn chỉ 1 giây nên có vài lần hỏi lại)`);
  await ngu(1100);const tr=gocS._byte;let by=0;gocS.on("connection",s=>{});const r=await xin(bien,"/logo.png");console.log(`Hết hạn rồi hỏi lại bằng ETag: ${r.h["x-cache"]}, gốc trả 304, không gửi lại ${so(r.than.length)} byte nội dung`)},
async dan(){
  for(const gom of [false,true]){let n=0,cung=0,max=0;const goc=await mo(http.createServer(async(q,r)=>{n++;max=Math.max(max,++cung);r.setHeader("cache-control","max-age=60");r.write(Buffer.alloc(50000));for(let i=0;i<9;i++){await ngu(100);r.write(Buffer.alloc(50000))}r.end();cung--}));
    const b=new Bien({goc:{host:"127.0.0.1",port:goc},gom}),c=await mo(http.createServer((q,r)=>b.xuLy(q,r)));const ds=await Promise.all(Array.from({length:200},(_,i)=>ngu(i*2.5).then(()=>xin(c,"/video.js"))));
    console.log(`200 người xin cùng một file chưa có trong cache, trong nửa giây, gốc gửi file mất 0,9 giây. ${gom?"Gom lại":"Ai cũng đi lấy"}: gốc nhận ${so(n)} lần, cùng lúc nhiều nhất ${so(max)}, gốc gửi ra ${so(n*.5,1)} MB; byte đầu trung vị ${so(tv(ds.map(x=>x.dau)))} ms, xong file trung vị ${so(tv(ds.map(x=>x.het)))} ms; đủ byte: ${ds.every(x=>x.than.length==500000)?"có":"KHÔNG"}`)}
  let n=0;const goc=await mo(http.createServer(async(q,r)=>{n++;await ngu(300);r.setHeader("cache-control","private");r.end(q.headers.cookie)})),b=new Bien({goc:{host:"127.0.0.1",port:goc}}),c=await mo(http.createServer((q,r)=>b.xuLy(q,r)));
  const t=performance.now(),ds=await Promise.all(Array.from({length:50},(_,i)=>xin(c,"/rieng",{cookie:"n"+i})));console.log(`50 người xin cùng một URL mà nội dung là của riêng: đúng người ${ds.filter((x,i)=>x.than+""=="n"+i).length}/50, gốc nhận ${n}, người chờ lâu nhất ${so(performance.now()-t)} ms (gốc mất 300 ms)`)},
async gan(){
  // 30 thành phố đông dân, tọa độ làm tròn. Giới hạn dưới: cáp quang đi ~200.000 km/giây theo đường tròn lớn
  const T=`Tokyo 35.7 139.7;Delhi 28.6 77.2;Thượng Hải 31.2 121.5;São Paulo -23.6 -46.6;Mexico City 19.4 -99.1;Cairo 30 31.2;Mumbai 19.1 72.9;Bắc Kinh 39.9 116.4;Dhaka 23.8 90.4;Osaka 34.7 135.5;New York 40.7 -74;Karachi 24.9 67;Buenos Aires -34.6 -58.4;Istanbul 41 29;Kolkata 22.6 88.4;Lagos 6.5 3.4;Kinshasa -4.3 15.3;Manila 14.6 121;Rio -22.9 -43.2;Los Angeles 34.1 -118.2;Moskva 55.8 37.6;Paris 48.9 2.4;Jakarta -6.2 106.8;London 51.5 -.1;Lima -12 -77;Bangkok 13.8 100.5;Hà Nội 21 105.8;Singapore 1.3 103.8;Johannesburg -26.2 28;Sydney -33.9 151.2`.split(";").map(x=>{const m=x.match(/(.+) (\S+) (\S+)$/);return[m[1],+m[2],+m[3]]});
  const r=Math.PI/180,km=(a,b)=>6371*2*Math.asin(Math.sqrt(Math.sin((a[1]-b[1])*r/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin((a[2]-b[2])*r/2)**2));
  const D=ds=>{const P=ds.map(n=>T.find(t=>t[0]==n));const v=T.map(t=>Math.min(...P.map(p=>km(t,p)))*2/200);return`trung vị ${so(tv(v))} ms, xa nhất ${so(Math.max(...v))} ms (${T[v.indexOf(Math.max(...v))][0]})`};
  console.log(`Một vòng đi về ít nhất, tính từ khoảng cách, 30 thành phố lớn:`);for(const d of [["New York"],["New York","Singapore","London"],["New York","Singapore","London","São Paulo","Tokyo","Johannesburg","Mumbai","Los Angeles","Sydney","Istanbul"]])console.log(`  ${d.length} nơi: ${D(d)}`)},
async tang(){
  const N=200000,K=20000;for(const[pop,tang]of[[1,0],[10,0],[100,0],[300,0],[300,1]]){hat=42;const z=zipf(K,.9),kho=Array.from({length:pop},()=>new Map()),tren=new Map(),TTL=7200;let g=0,hoiTren=0;
    for(let i=0;i<N;i++){const t=i/N*86400,f=z(),m=kho[rnd()*pop|0];if((m.get(f)??-1)>t)continue;if(tang){hoiTren++;const h=tren.get(f)??-1;if(h>t){m.set(f,h);continue}g++;tren.set(f,t+TTL);m.set(f,t+TTL)}else{g++;m.set(f,t+TTL)}}
    console.log(`  ${so(pop)} nơi${tang?", hỏi qua một tầng trên":""}: gốc nhận ${so(g)} trên ${so(N)} (${so(g/N*100,1)}%)${tang?`, tầng dưới hỏi lên ${so(hoiTren)}`:""}`)}},
async xoa(){
  hat=7;const n=300,TTL=120,kq=[];const het=Array.from({length:n},()=>rnd()*TTL);for(const p of[0,15,30,60,90,120])kq.push(`${p} phút ${so(het.filter(h=>h>p).length/n*100)}%`);console.log(`300 nơi đang giữ bảng giá, hạn 2 giờ, mỗi nơi lấy vào một lúc ngẫu nhiên. Sửa giá ở gốc, còn đưa giá cũ sau: ${kq.join(", ")}`);
  const M=1000000,F=Array.from({length:M},(_,i)=>({k:"/sp/"+i,nhan:"loai-"+(i*7919%1000)})),S=new Map();for(const f of F){let s=S.get(f.nhan);if(!s)S.set(f.nhan,s=[]);s.push(f.k)}
  const a=[],b=[];let c1,c2;for(let i=0;i<15;i++){let t=performance.now();c1=F.filter(f=>f.nhan=="loai-"+i).length;a.push(performance.now()-t);t=performance.now();c2=S.get("loai-"+i).length;b.push(performance.now()-t)}
  console.log(`Tìm ${so(c1)} file mang một nhãn trong ${so(M)} file (mới chỉ trong RAM): quét hết phải xem ${so(M)} file, ${so(tv(a),1)} ms; có chỉ mục nhãn chỉ xem ${so(c2)} file, ${so(tv(b),4)} ms`);
  let gia="100";const goc=await mo(http.createServer(async(q,r)=>{const g=gia;await ngu(200);r.setHeader("cache-control","max-age=3600");r.setHeader("cache-tag","gia");r.end(g)}));
  for(const bao of[false,true]){const B=new Bien({goc:{host:"127.0.0.1",port:goc}}),c=await mo(http.createServer((q,r)=>B.xuLy(q,r)));gia="100";const p=xin(c,"/gia.txt");await ngu(100);gia="80";B.xoa("gia");if(!bao)B.xoaLuc.clear();await p;await ngu(50);const r=await xin(c,"/gia.txt");console.log(`Lệnh xóa tới đúng lúc đang lấy bản cũ, ${bao?"có":"không"} nhớ giờ xóa: người sau thấy giá ${r.than} (${r.h["x-cache"]}), giá đúng là 80`)}},
async dia(){
  const N=1000000,K=3000000,z=zipf(K,.8),vet=Int32Array.from({length:N},z),d=new Map();for(const f of vet)d.set(f,(d.get(f)??0)+1);const mot=[...d.values()].filter(x=>x==1).length;
  console.log(`${so(N)} lượt xin tới ${so(d.size)} file khác nhau, ${so(mot/d.size*100)}% số file chỉ được xin đúng một lần (chuỗi giả, chia theo Zipf 0,8)`);
  const lru=(c,f)=>{if(!c.has(f))return false;const v=c.get(f);c.delete(f);c.set(f,v);return true},them=(c,f,v,m)=>{c.set(f,v);if(c.size>m)c.delete(c.keys().next().value)};
  for(const ram of[0,20000]){const D=new Map(),R=new Map();let ghi=0,tr=0,tR=0;for(const f of vet){if(lru(D,f)){tr++;continue}if(!ram){ghi++;them(D,f,1,100000);continue}if(R.has(f)){tR++;R.delete(f);ghi++;them(D,f,1,100000)}else them(R,f,1,ram)}
    console.log(`  ${ram?"giữ tạm trong RAM 20.000 file, xin lần hai mới ghi đĩa":"xin là ghi đĩa"}: ghi đĩa ${so(ghi)} lần, trúng cache ${so((tr+tR)/N*100,1)}% (đĩa ${so(tr/N*100,1)}%, RAM ${so(tR/N*100,1)}%)`)}},
async ho(){
  for(const w of[1,8,64]){hat=5;const GOC=5;let noi=0;const ports=[];const ss=[];for(let i=0;i<GOC;i++){const s=http.createServer({keepAliveTimeout:5000},(q,r)=>setTimeout(()=>r.end("x"),5));s.on("connection",()=>noi++);ss.push(s);ports.push(await mo(s))}
    const ag=Array.from({length:w},()=>new http.Agent({keepAlive:true,timeout:400}));const dau=performance.now(),cho=[];let t=0,n=0;while(t<8000){t+=-Math.log(1-rnd())*2.5;const luc=t;n++;const a=ag[rnd()*w|0],p=ports[rnd()*GOC|0];cho.push(ngu(Math.max(0,luc)).then(()=>xin(p,"/",{},a)))}
    await Promise.all(cho);console.log(`  ${so(w)} hồ riêng: ${so(n)} câu hỏi tới ${GOC} gốc trong 8 giây, mở ${so(noi)} kết nối mới, dùng lại ${so((1-noi/n)*100,1)}%`);ag.forEach(a=>a.destroy());ss.forEach(s=>s.close())}}
};
const v=process.argv[2];if(!P[v])console.log("chọn: "+Object.keys(P).join("|"));else await P[v]();process.exit(0);
