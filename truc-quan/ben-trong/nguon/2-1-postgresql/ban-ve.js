/* Bản vẽ bài 2.1 PostgreSQL. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",P="M706 620H824",GO="M130 484V556",CP="M890 806V734",AN="M640 806V734",MV="M390 484V556",VA="M890 484V556",BT="M390 806V734",HO="M196 870H324",BS="M640 556V484";
return{
CHON:"wal",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["nguoi","App",0,99,[[0,130,620]],"Gửi câu SQL, đợi chữ COMMIT trả về.","mọi bài toán","Mô tả chung"],
 pg:["bonho","RAM",0,99,[[0,390,620]],"Postgres sửa bản của trang nằm trong bộ nhớ trước.","mọi bài toán","Tài liệu PostgreSQL 16"],
 dia:["trangdia","Trang đĩa",0,99,[[0,640,620],[2,640,620],[3,890,620]],"File của bảng, chia thành trang 8 KB. Được ghi sau nhật ký, chép từ RAM.","mọi bài toán","Tài liệu PostgreSQL 16"],
 wal:["nhatky","Nhật ký WAL",3,99,[[0,640,620]],"Ghi lại mọi thay đổi, trước khi đụng tới trang.","1","Tài liệu PostgreSQL 16"],
 gop:["gop","Gộp chốt",6,99,[[0,130,370]],"Nhiều người chốt cùng lúc thì đi chung một chuyến xuống đĩa.","2","Tài liệu PostgreSQL 16"],
 cp:["moc","Checkpoint",9,99,[[0,890,870]],"Dồn trang xuống đĩa, để nhật ký cũ được bỏ đi.","3","Tài liệu PostgreSQL 16"],
 anh:["anh","Ảnh trang",12,99,[[0,640,870]],"Lần đầu sửa một trang thì chép cả trang vào nhật ký.","4","Tài liệu PostgreSQL 16"],
 mvcc:["nhieuban","Nhiều bản",15,99,[[0,390,370]],"Sửa là thêm bản mới, người đang đọc vẫn thấy bản cũ.","5","Tài liệu PostgreSQL 16"],
 vac:["choi","Vacuum",18,99,[[0,890,370]],"Dọn những bản cũ không ai còn nhìn thấy.","6","Tài liệu PostgreSQL 16"],
 bt:["cayb","B-tree",21,99,[[0,390,870]],"Tìm một dòng trong hàng triệu bằng vài lần lật trang.","7","Tài liệu PostgreSQL 16"],
 hot:["hot","HOT",24,99,[[0,130,870]],"Bản mới nằm cùng trang thì index khỏi phải biết.","8","Mã nguồn PostgreSQL 16"],
 sao:["bansao","Bản sao",27,99,[[0,640,370]],"Máy thứ hai phát lại đúng nhật ký đó.","9","Tài liệu PostgreSQL 16"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[P,3,99,"d"],[GO,6,99,"b"],[CP,9,99,"b"],[AN,12,99,"b"],[MV,15,99,"b"],[VA,18,99,"b"],[BT,21,99,"b"],[HO,24,99,"b"],[BS,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[890,620],14:[390,620],17:[890,620],20:[890,620],23:[390,870],26:[640,620]},
CHAY:{0:[[A,"g",0],[B,"g",.6],[ng(A),"c",1.3]],1:[[A,"g",0],[B,"g",.6],[ng(A),"c",1.3]],2:[[A,"g",0],[B,"x",.5],[B,"x",.9]],3:[[A,"g",0],[B,"g",.5],[ng(A),"c",1.3],[P,"y",1.6]],
4:[[A,"g",0],[B,"g",.5],[ng(A),"c",1.3]],5:[...nhieu(A,"g",7,.2),...nhieu(B,"x",3,.7,.4)],6:[[GO,"y",0],...nhieu(A,"g",4,.1,.2),[B,"g",.9],...nhieu(ng(A),"c",4,.1,1.6)],
7:nhieu(B,"g",5,.3),8:[...nhieu(B,"x",9,.17)],9:[[CP,"y",0],...nhieu(P,"y",4,.2,.3),[B,"g",1.2]],10:[[CP,"y",0],...nhieu(P,"y",4,.2,.3)],11:[[P,"y",0],[P,"x",.4]],12:[[AN,"y",0],[B,"g",.4],[P,"y",1.3]],
13:[[A,"c",0],[P,"c",.4],[ng(P),"c",.9],[ng(A),"c",1.4]],14:[[A,"c",0],...nhieu(A,"x",7,.2,.3)],15:[[MV,"y",0],[A,"c",.3],[A,"g",.6],[ng(A),"c",1],[B,"g",1]],
16:[...nhieu(A,"g",4,.3),...nhieu(P,"g",4,.3,.3)],17:[...nhieu(P,"x",10,.15)],18:[[VA,"y",0],[VA,"y",.4],[P,"g",.8]],19:[[A,"c",0],...nhieu(ng(P),"c",5,.15,.3),[ng(A),"c",1.4]],
20:[[A,"c",0],...nhieu(ng(P),"x",13,.1,.2)],21:[[BT,"y",0],[A,"c",.3],[ng(P),"g",.8],[ng(A),"g",1.3]],22:[[A,"g",0],[P,"g",.4],[ng(BT),"g",.7]],23:[[A,"g",0],[P,"g",.3],...nhieu(ng(BT),"x",7,.18,.3)],
24:[[HO,"y",0],[A,"g",.3],[P,"g",.8],[A,"g",1],[P,"g",1.4]],25:[[A,"g",0],[B,"g",.5],[ng(A),"c",1.3]],26:[...nhieu(A,"x",7,.2)],27:[[A,"g",0],[B,"g",.5],[BS,"g",1.3],[BS,"g",1.6],[ng(A),"c",1.9]],
28:[[A,"g",0],[GO,"y",.1],[MV,"y",.4],[BT,"y",.5],[HO,"y",.3],[B,"g",.8],[AN,"y",.9],[BS,"g",1.6],[ng(A),"c",1.7],[CP,"y",1.8],[P,"y",1.9],[VA,"y",2]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","App"],["bonho","RAM"],["trangdia","Trang đĩa"],["nhatky","Nhật ký WAL"],["gop","Gộp chốt"],["moc","Checkpoint"],["anh","Ảnh trang"],["nhieuban","Nhiều bản"],["choi","Vacuum"],["cayb","B-tree"],["hot","HOT"],["bansao","Bản sao"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{R(g,-50,-40,100,80,8);D(g,"M-50 -20H50","n");for(const x of[-40,-30,-20])C(g,x,-30,3,"d");D(g,"M-34 -4L-22 6L-34 16","n vg");D(g,"M-12 18H20","n")},
 bonho:g=>{R(g,-52,-26,104,46,5);for(let x=0;x<4;x++)R(g,-43+x*23,-17,16,26,2,x%2?"k":"d");D(g,"M-40 20V32M-24 20V32M-8 20V32M8 20V32M24 20V32M40 20V32","n")},
 trangdia:g=>{tru(g,0,0,100,108,14);for(let y=0;y<2;y++)for(let x=0;x<3;x++)R(g,-36+x*26,-4+y*24,20,17,2,(x+y)%3==0?"d":"k")},
 nhatky:g=>{R(g,-38,-48,76,96,5);for(let y=0;y<4;y++)D(g,`M-26 ${-32+y*18}H${y==3?4:26}`,y==3?"n vg":"n");D(g,"M10 40L30 14L40 22L20 46L8 48Z","d")},
 gop:g=>{for(const y of[-34,-11,12,35]){C(g,-42,y,7,"d");D(g,`M-33 ${y}C-12 ${y} -14 0 4 0`,"n")}R(g,6,-18,42,36,6);D(g,"M16 0H38M31 -7L38 0L31 7","n vg")},
 moc:g=>{D(g,"M-28 48V-46","n");D(g,"M-28 -44H40L24 -24L40 -4H-28Z","d");D(g,"M-46 48H44","n vg")},
 anh:g=>{R(g,-50,-30,100,68,8);D(g,"M-18 -30L-10 -44H14L22 -30","n");C(g,0,4,21);C(g,0,4,10,"d");C(g,37,-17,4,"d")},
 nhieuban:g=>{R(g,-46,-44,60,44,4,"k");R(g,-30,-24,60,44,4,"k");R(g,-14,-4,60,44,4,"d");D(g,"M-2 12H34M-2 26H20","n")},
 choi:g=>{D(g,"M34 -48L4 -4","n");D(g,"M-12 -14L20 8L4 40L-44 20Z","d");D(g,"M-28 26L-14 4M-12 33L2 12","n");D(g,"M-50 46H48","n vg")},
 cayb:g=>{R(g,-22,-46,44,22,3,"d");for(const x of[-54,-16,22])R(g,x,24,32,20,3,x==-16?"d":"k");D(g,"M-12 -24L-38 24M0 -24V24M12 -24L38 24","n");D(g,"M-22 34H-16M16 34H22","n vg")},
 hot:g=>{R(g,-44,-48,88,96,5);R(g,-32,-36,64,20,3,"k");R(g,-32,16,64,20,3,"d");D(g,"M0 -14V12M-7 5L0 13L7 5","n vg")},
 bansao:g=>{for(const x of[-24,24]){D(g,`M${x-22} -24C${x-22} -36 ${x+22} -36 ${x+22} -24V26C${x+22} 38 ${x-22} 38 ${x-22} 26Z`,x<0?"k":"d");D(g,`M${x-22} -24C${x-22} -12 ${x+22} -12 ${x+22} -24`,"n")}D(g,"M-12 46H12M5 40L12 46L5 52","n vg")}})
}})();
