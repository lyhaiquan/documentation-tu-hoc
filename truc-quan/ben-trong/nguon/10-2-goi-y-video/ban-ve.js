/* Bản vẽ bài 10.2 gợi ý video. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",KO="M456 620H574",HC="M390 484V556",GD="M640 484V556",MT="M390 806V734",CC="M640 806V734",LD="M824 870H706",HO="M824 620H706",DB="M890 484V556",TD="M196 370H324";
return{
CHON:"bang",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["dienthoai","Lan",0,99,[[0,130,620]],"Xem, vuốt, xem lại, bấm tim. Mỗi cử chỉ là một bài học.","mọi bài toán","Mô tả chung"],
 may:["maychu","Máy gợi ý",0,99,[[0,390,620]],"Chọn vài video tiếp theo cho Lan, trong vài trăm mili giây.","mọi bài toán","ByteDance, 2022"],
 hot:["bangxep","Thịnh hành",0,2,[[0,640,620]]],
 bang:["vecto","Bảng vector",3,99,[[0,640,620]],"Mỗi người, mỗi video là một dãy số. Gần nhau thì hợp nhau.","1","ByteDance, 2022"],
 hai:["pheu","Hai chặng",6,99,[[0,390,370]],"Lọc hàng triệu còn vài trăm, rồi mới chấm kỹ.","2","YouTube, 2016, trích đoạn"],
 gan:["cumdiem","Tìm gần đúng",9,99,[[0,640,370]],"Chia video thành cụm, chỉ xem vài cụm gần Lan nhất.","3","Kỹ thuật chung"],
 gio:["dongho","Giờ xem",12,99,[[0,390,870]],"Xếp theo thời gian người ta thật sự xem, không theo cú bấm.","4","YouTube, 2016, trích đoạn"],
 cu:["chimcu","Băm chim cu",15,99,[[0,640,870]],"Mỗi mã một chỗ riêng, không ai phải ở chung.","5","ByteDance, 2022"],
 loc:["loc","Lọc mã hiếm",18,99,[[0,890,870]],"Gặp vài lần mới cho vào bảng, lâu không gặp thì bỏ ra.","6","ByteDance, 2022"],
 hoc:["ghepdong","Học liên tục",21,99,[[0,890,620]],"Ghép điều đã đoán với điều Lan đã làm, rồi học ngay.","7","ByteDance, 2022"],
 db:["dongbo","Gửi phần đổi",24,99,[[0,890,370]],"Mỗi phút, chỉ gửi những dòng vừa bị sửa.","8","ByteDance, 2022"],
 tham:["xucxac","Thử cái mới",27,99,[[0,130,370]],"Dành một phần lượt cho video chưa biết hay dở.","9","TikTok, 2020, trích đoạn"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[KO,0,99,"d"],[HC,6,99,"b"],[GD,9,99,"b"],[MT,12,99,"b"],[CC,15,99,"b"],[LD,18,99,"b"],[HO,21,99,"b"],[DB,24,99,"b"],[TD,27,99,"b"]],
LOI:{2:[640,620],5:[390,620],8:[640,620],11:[390,620],14:[640,620],17:[640,870],20:[640,620],23:[890,620],26:[390,620]},
CHAY:{0:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1],[ng(K),"g",1.5]],1:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1],[ng(K),"g",1.5]],2:[...nhieu(K,"x",5,.25),[ng(KO),"x",.3],[ng(KO),"x",.9]],3:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1],[ng(K),"g",1.5]],
4:[[K,"c",0],...nhieu(KO,"c",3,.2,.5)],5:[...nhieu(ng(KO),"x",14,.08),[K,"c",0]],6:[[K,"c",0],[HC,"y",.5],[KO,"c",.8],...nhieu(ng(KO),"g",3,.12,1.2),[ng(K),"g",1.9]],
7:[[KO,"c",0],...nhieu(ng(KO),"g",5,.14,.4)],8:[...nhieu(ng(KO),"x",12,.1),[K,"c",.2]],9:[[KO,"c",0],[GD,"y",.4],...nhieu(ng(KO),"g",2,.15,.9),[ng(K),"g",1.5]],
10:[[K,"c",0],[ng(K),"g",.6],[K,"g",1.1]],11:[...nhieu(ng(K),"x",6,.25),[K,"g",.3],[K,"g",.9]],12:[[MT,"y",0],[ng(K),"g",.6],[K,"g",1.2]],
13:[[K,"g",0],[KO,"g",.6]],14:[...nhieu(KO,"x",9,.13),[K,"g",0]],15:[[CC,"g",0],[CC,"g",.3],[KO,"g",.6],[KO,"g",.8]],
16:[[KO,"g",0],[CC,"g",.5]],17:[...nhieu(KO,"x",5,.2),...nhieu(ng(CC),"x",9,.14)],18:[[LD,"y",0],[CC,"g",.7],[LD,"y",1]],
19:[[K,"g",0],[KO,"c",.6]],20:[[K,"g",0],[K,"g",.3],[K,"g",.6],[ng(KO),"x",.5],[ng(K),"x",1.1]],21:[[K,"g",0],[KO,"g",.4],[ng(HO),"c",.9],[HO,"g",1.4],[ng(KO),"g",1.9]],
22:nhieu(HO,"g",4,.25),23:nhieu(HO,"x",14,.08),24:[[DB,"y",0],[HO,"g",.6],[HO,"g",.9]],
25:[[K,"c",0],[ng(KO),"g",.5],[ng(K),"g",1]],26:[...nhieu(ng(K),"x",7,.22),[K,"c",0]],27:[[TD,"y",0],[HC,"y",.6],[ng(K),"g",1.1],[ng(K),"y",1.4],[K,"g",1.9]],
28:[[K,"g",0],[TD,"y",.2],[HC,"y",.6],[KO,"c",.5],[GD,"y",.8],[MT,"y",.9],[ng(KO),"g",1.2],[ng(K),"g",1.7],[ng(HO),"c",.9],[DB,"y",1.2],[HO,"g",1.6],[LD,"y",.4],[CC,"g",1]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["dienthoai","Lan"],["maychu","Máy gợi ý"],["bangxep","Thịnh hành"],["vecto","Bảng vector"],["pheu","Hai chặng"],["cumdiem","Tìm gần đúng"],["dongho","Giờ xem"],["chimcu","Băm chim cu"],["loc","Lọc mã hiếm"],["ghepdong","Học liên tục"],["dongbo","Gửi phần đổi"],["xucxac","Thử cái mới"]],
hinh:({el,C,D,R,tru,luc})=>({
 dienthoai:g=>{R(g,-26,-50,52,96,9);D(g,"M-8 -20L14 -6L-8 8Z","d");D(g,"M-8 36H8","n");D(g,"M40 20V-20M32 -11L40 -21L48 -11","n vg")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 bangxep:g=>{R(g,-16,-30,30,74,3,"d");R(g,-50,-6,30,50,3);R(g,18,8,30,36,3);D(g,"M-9 -40L-1 -50L7 -40","n vg")},
 vecto:g=>{for(let y=0;y<4;y++)for(let x=0;x<5;x++)R(g,-26+x*16,-42+y*22,14,16,2,(x*3+y*5)%4==0?"d":"k");for(let y=0;y<4;y++)C(g,-42,-34+y*22,5,y%2?"d":"n");D(g,"M-34 -34H-28M-34 -12H-28M-34 10H-28M-34 32H-28","n vg")},
 pheu:g=>{D(g,"M-50 -42H50L16 -4V18H-16V-4Z");D(g,"M-34 -30H34M-20 -16H20","n");D(g,"M0 24V46M-7 39L0 47L7 39","n vg");C(g,0,6,5,"d")},
 cumdiem:g=>{for(const[x,y]of[[-32,-26],[-20,-34],[-24,-16],[28,-28],[36,-16],[22,-14],[-30,28],[-18,34]])C(g,x,y,4,"n");for(const[x,y]of[[20,24],[32,30],[24,38]])C(g,x,y,5,"d");C(g,25,30,20,"n vg")},
 dongho:g=>{C(g,0,0,42);D(g,"M0 -26V0L18 10","n vg");D(g,"M0 -42V-34M42 0H34M0 42V34M-42 0H-34","n");C(g,0,0,4,"d")},
 chimcu:g=>{for(const x of[-46,22])for(let y=0;y<4;y++)R(g,x,-44+y*23,24,19,3,(x<0?y==1:y==2)?"d":"k");D(g,"M-18 -12C0 -16 6 2 18 8M9 9L19 9L16 -1","n vg");D(g,"M18 -34C4 -38 -6 -28 -18 -30","n")},
 loc:g=>{D(g,"M-50 -10H50","n");for(const x of[-40,-24,-8,8,24,40])D(g,`M${x} -10V2`,"n");for(const[x,y]of[[-34,-26],[-6,-34],[22,-24]])C(g,x,y,10,"d");for(const[x,y]of[[-30,20],[-12,32],[10,20],[28,34]])C(g,x,y,4,"n");D(g,"M-46 46H46","n vg")},
 ghepdong:g=>{R(g,-52,-38,28,20,3,"d");R(g,-52,16,28,20,3);D(g,"M-24 -28C-4 -28 -8 0 6 0M-24 26C-4 26 -8 0 6 0","n");R(g,8,-16,40,32,5);D(g,"M18 0L25 7L38 -7","n vg")},
 dongbo:g=>{for(let y=0;y<4;y++){const c=y==1||y==2;R(g,-50,-42+y*22,32,16,2,c?"d":"k");R(g,18,-42+y*22,32,16,2,c?"d":"k")}D(g,"M-14 -12H12M5 -18L13 -12L5 -6M-14 10H12M5 4L13 10L5 16","n vg")},
 xucxac:g=>{R(g,-36,-36,72,72,12);for(const[x,y]of[[-17,-17],[17,17]])C(g,x,y,6,"d");for(const[x,y]of[[17,-17],[-17,17]])C(g,x,y,6,"n");D(g,"M0 -8V8M-8 0H8","n vg")}})
}})();
