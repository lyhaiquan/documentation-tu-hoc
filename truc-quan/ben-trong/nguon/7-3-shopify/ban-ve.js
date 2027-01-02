/* Bản vẽ bài 7.3 Shopify. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",CL="M456 620H824",C1="M456 620H574",C2="M706 620H824",DB="M956 620H1074",
 PO="M1140 484V556",MU="M390 484V556",TR="M390 806V734",NG="M640 484V556",KH="M1140 806V734",GI="M956 870H1074",TA="M890 484V556";
return{
CHON:"xo",TOAN:[-15,235,1310,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["nguoi","Khách",0,99,[[0,130,620]],"Hàng chục nghìn người, cùng bấm vào một cửa hàng, đúng một giây.","mọi bài toán","Mô tả chung"],
 cong:["cong","Cổng vào",0,99,[[0,390,620]],"Nginx có gắn thêm mã Lua. Nhiều việc dưới đây chạy ngay tại đây.","mọi bài toán","Shopify, 2017"],
 app:["maychu","App",0,99,[[0,890,620]],"Một ứng dụng Rails lớn, chạy trên nhiều máy, phục vụ chung mọi cửa hàng.","mọi bài toán","Shopify, 2017"],
 mot:["tru","Database",0,2,[[0,1140,620]]],
 shard:["manh","Các shard",3,99,[[0,1140,620]],"Mỗi cửa hàng nằm trọn trong một database nhỏ.","1","Shopify, 2018"],
 pod:["vo","Pod",6,99,[[0,1140,370]],"Một nhóm cửa hàng cùng toàn bộ kho dữ liệu riêng của nó. Không ai được hỏi xuyên hai pod.","2","Shopify, 2018"],
 mu:["bangtra","Sorting Hat",9,99,[[0,390,370]],"Nhìn tên cửa hàng, tra bảng, gắn số pod vào câu hỏi rồi mới cho đi tiếp.","3","Shopify, 2018"],
 trang:["trang","Trang sẵn",12,99,[[0,390,870]],"Trang hàng vẽ một lần, nhớ ở cổng, đưa cho mọi người.","4","Shopify, 2017, chỉ nhắc tên; chi tiết là mình dựng"],
 xo:["xo","Xô thủng",15,99,[[0,640,620]],"Mỗi 5 giây chỉ cho một số người vào trả tiền. Ai chưa được thì thấy trang chờ.","5","Shopify, 2017"],
 hang:["hangnguoi","Ngưỡng giờ",18,99,[[0,640,370]],"Ai vào hàng trước mốc giờ này thì được đi. Mốc tự nhích theo chỗ trống.","6","Shopify, 2017"],
 kho:["kho","Kho món",21,99,[[0,1140,870]],"Mỗi món hàng là một dòng riêng. Dòng nào đang có người giữ thì lấy dòng khác.","7","Shopify, 2026"],
 giu:["dongho","Giữ có hạn",24,99,[[0,890,870]],"Giữ hàng vài phút trong lúc trả tiền. Không trả thì hàng tự về kho.","8","Shopify, 2026"],
 tap:["tapduot","Tập dượt",27,99,[[0,890,370]],"Giả làm khách ngày lễ, đánh thẳng vào hệ thống thật, từ nhiều tháng trước.","9","Shopify, 2025"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[CL,0,14,"d"],[C1,15,99,"d"],[C2,15,99,"d"],[DB,0,99,"d"],[PO,6,99,"b"],[MU,9,99,"b"],[TR,12,99,"b"],[NG,18,99,"b"],[KH,21,99,"b"],[GI,24,99,"b"],[TA,27,99,"b"]],
LOI:{2:[1140,620],5:[890,620],8:[390,620],11:[890,620],14:[890,620],17:[640,620],20:[1140,620],23:[1140,620],26:[890,620]},
CHAY:{0:[[K,"g",0],[CL,"g",.5],[DB,"g",1.2]],1:[[CL,"g",0],[DB,"g",.8]],2:[...nhieu(CL,"g",6,.15),...nhieu(DB,"x",8,.18,.5)],3:[...nhieu(CL,"g",5,.15),...nhieu(DB,"g",6,.13,.5)],
4:[[CL,"g",0],[DB,"g",.7],[DB,"g",.8],[DB,"g",.9]],5:[...nhieu(CL,"x",6,.2),[DB,"x",.6],[DB,"x",1.2]],6:[[PO,"c",0],[CL,"g",.2],[DB,"g",1]],7:[[K,"g",0],[CL,"g",.5]],8:[[K,"g",0],[CL,"x",.5],[ng(CL),"x",1.2],[CL,"x",1.9]],
9:[[K,"g",0],[ng(MU),"c",.5],[MU,"c",.9],[CL,"g",1.4]],10:[...nhieu(K,"g",4,.2),...nhieu(CL,"g",4,.2,.5)],11:[...nhieu(K,"g",8,.1),...nhieu(CL,"x",9,.13,.4)],12:[[TR,"c",0],...nhieu(K,"g",6,.12),...nhieu(ng(K),"g",6,.12,.6)],
13:[[K,"g",0],[CL,"g",.5]],14:[...nhieu(K,"g",10,.1),...nhieu(CL,"x",10,.12,.4)],15:[...nhieu(K,"g",9,.1),[C1,"g",.6],[C2,"g",1],[C1,"g",1.4],[C2,"g",1.8],...nhieu(ng(K),"y",4,.2,1)],16:[...nhieu(K,"g",5,.15),[C1,"g",.6],[C2,"g",1]],17:[...nhieu(C1,"x",6,.2),[C2,"x",.8],[C2,"x",1.6]],
18:[[NG,"c",0],...nhieu(C1,"g",5,.2,.4),[C2,"g",1],[C2,"g",1.4],[C2,"g",1.8]],19:[[C2,"g",0],[DB,"g",.6]],20:[...nhieu(DB,"x",8,.12)],21:[[KH,"c",0],...nhieu(C2,"g",5,.13,.2),...nhieu(DB,"g",5,.13,.7),...nhieu(ng(KH),"c",5,.13,1.2)],22:[[DB,"g",0],[DB,"y",.6]],23:[...nhieu(DB,"y",3,.5),...nhieu(C2,"x",5,.25,.4)],
24:[[DB,"g",0],[GI,"c",.5],[ng(DB),"g",.9],[DB,"g",1.8],[ng(KH),"c",2.3]],25:[[C2,"g",0],[DB,"g",.6]],26:[...nhieu(C2,"x",8,.12),...nhieu(DB,"x",8,.12,.5)],27:[...nhieu(TA,"y",5,.18),...nhieu(DB,"y",5,.18,.5),[PO,"c",1.6]],
28:[...nhieu(K,"g",5,.12),[MU,"c",0],[TR,"c",.2],[NG,"c",.5],[C1,"g",.9],[C2,"g",1.3],[DB,"g",1.7],[PO,"c",1.5],[KH,"c",2],[GI,"c",1.9],[TA,"y",2.4]]},
VUNG:[],
KH:{1:[245,240,1010,790],7:[10,240,1010,790],19:[245,240,1010,790]},
KYHIEU:[["nguoi","Khách"],["cong","Cổng vào"],["maychu","App"],["tru","Database"],["manh","Các shard"],["vo","Pod"],["bangtra","Bảng tra"],["trang","Trang nhớ sẵn"],["xo","Xô thủng"],["hangnguoi","Ngưỡng giờ"],["kho","Kho theo món"],["dongho","Giữ có hạn"],["tapduot","Tập dượt"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{[[-30,-8,.7],[30,-8,.7]].forEach(([x,y])=>{C(g,x,y-12,12);D(g,`M${x-20} ${y+34}C${x-18} ${y+8} ${x+18} ${y+8} ${x+20} ${y+34}Z`)});C(g,0,-22,17);D(g,"M-30 46C-28 10 28 10 30 46Z");D(g,"M-12 34H12","n vg")},
 cong:g=>{R(g,-46,-44,24,88,4);R(g,22,-44,24,88,4);D(g,"M-14 -20H12M4 -28L12 -20L4 -12M-14 20H12M4 12L12 20L4 28","n vg")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 tru:g=>tru(g,0,0,100,108,14),
 manh:g=>{[-34,0,34].forEach((x,i)=>{const d=`M${x-14} -34V34C${x-14} 44 ${x+14} 44 ${x+14} 34V-34`;D(g,d);el("ellipse",{cx:x,cy:-34,rx:14,ry:7,class:i==1?"d":"k"},g);D(g,`M${x-14} -4C${x-14} 5 ${x+14} 5 ${x+14} -4`,"n")})},
 vo:g=>{D(g,"M0 -52L46 -28V28L0 52L-46 28V-28Z");[[-20,-14],[4,-14],[-20,8],[4,8]].forEach(([x,y],i)=>R(g,x,y,18,16,3,i==1?"d":"k n2"));D(g,"M-16 34H16","n vg")},
 bangtra:g=>{R(g,-46,-46,92,92,6);D(g,"M-46 -22H46M-8 -46V46","n");[-8,12,32].forEach((y,i)=>{D(g,`M-36 ${y}H-18`,"n");D(g,`M2 ${y}H34`,i==1?"n vg":"n")});C(g,34,-34,5,"d")},
 trang:g=>{R(g,-38,-50,76,100,6);R(g,-26,-38,52,36,4,"d");D(g,"M-26 14H26M-26 30H6","n");D(g,"M14 30H26","n vg")},
 xo:g=>{D(g,"M-44 -40H44L30 32H-30Z");D(g,"M-38 -12H38","n vg");[-16,0,16].forEach(x=>C(g,x,8,5,"d"));D(g,"M0 36V54","n vg")},
 hangnguoi:g=>{[-38,-12,14].forEach((x,i)=>{C(g,x,-10,8,i<2?"d":"k");D(g,`M${x-11} 24C${x-10} 4 ${x+10} 4 ${x+11} 24Z`)});D(g,"M34 -44V44","n vg");D(g,"M26 -44H42","n")},
 kho:g=>{D(g,"M-54 -22L0 -52L54 -22V52H-54Z");[[-38,-8],[-10,-8],[18,-8],[-38,20],[-10,20],[18,20]].forEach(([x,y],i)=>R(g,x,y,22,20,3,i%3==1?"k n2":"d"))},
 dongho:g=>{C(g,0,4,42);D(g,"M0 -20V4L18 16","n");D(g,"M-10 -48H10","n");D(g,"M30 -30A46 46 0 0 1 46 6","n vg");C(g,0,4,5,"d")},
 tapduot:g=>{D(g,"M-48 40A48 48 0 1 1 48 40","n");D(g,"M0 30L28 -12","n vg");C(g,0,30,8,"d");[[-36,18],[-26,-12],[0,-26]].forEach(([x,y])=>C(g,x,y,3,"d"));D(g,"M-48 48H48","n")}})
}})();
