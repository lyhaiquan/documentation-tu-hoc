import http from "node:http"; import net from "node:net";
const s=http.createServer((q,r)=>r.end("host="+q.headers.host)).listen(0,"127.0.0.1",()=>{
  const port=s.address().port; const ip="127.0.0.1";
  http.get({host:"ten-khong-co.example",port,agent:false,lookup:(h,o,cb)=>o.all?cb(null,[{address:ip,family:4}]):cb(null,ip,4)},r=>{let d="";r.on("data",c=>d+=c);r.on("end",()=>{console.log(r.statusCode,d);s.close()})});
});
const bl=new net.BlockList(); bl.addSubnet("10.0.0.0",8,"ipv4"); const g=new net.BlockList(); g.addSubnet("2000::",3,"ipv6");
console.log(bl.check("10.1.1.1","ipv4"),g.check("::ffff:10.0.0.1","ipv6"),g.check("2606:4700::1111","ipv6"), new URL("http://[::1]:80/").hostname, new URL("http://2130706433/").hostname, JSON.stringify(new URL("https://a.example:443/").port));
