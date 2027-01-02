/* Bản vẽ bài 2.4 Dynamo và Cassandra. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",VN="M390 484V556",DP="M640 484V556",GH="M640 734V806",PB="M890 484V556",CB="M890 806V734",TD="M390 806V734",HT="M130 484V556";
return{
CHON:"vong",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["giohang","App giỏ hàng",0,99,[[0,130,620]],"Luôn phải cho khách thêm món, dù bên trong đang hỏng gì.","mọi bài toán","Bài báo Dynamo 2007"],
 du:["chiadu","Chia lấy dư",0,2,[[0,390,620]]],
 may:["cummay","Các máy",0,99,[[0,640,620]],"Ngang hàng nhau. Gọi máy nào cũng được, không ai là máy chính.","mọi bài toán","Bài báo Dynamo 2007"],
 vong:["vongbam","Vòng băm",3,99,[[0,390,620]],"Máy và khóa cùng nằm trên một vòng tròn. Khóa thuộc về máy kế tiếp.","1","Bài báo Dynamo 2007"],
 ao:["nutao","Nút ảo",6,99,[[0,390,370]],"Mỗi máy đứng ở nhiều chỗ trên vòng, cho đều.","2","Bài báo Dynamo 2007"],
 ban:["babansao","Ba bản sao",9,99,[[0,890,620]],"Ba máy kế tiếp trên vòng cùng giữ một khóa.","3","Bài báo Dynamo 2007"],
 phieu:["demphieu","Đếm phiếu",12,99,[[0,640,370]],"Ghi đợi W máy, đọc hỏi R máy. R + W lớn hơn N thì hai bên chạm nhau.","4","Bài báo Dynamo 2007"],
 giu:["giuho","Giữ hộ",15,99,[[0,640,870]],"Máy đúng chỗ vắng thì máy khác cầm tạm, kèm tờ giấy ghi tên người nhận.","5","Bài báo Dynamo 2007"],
 ver:["phienban","Phiên bản",18,99,[[0,890,370]],"Biết được hai bản là cũ và mới, hay là hai người sửa song song.","6","Bài báo Dynamo 2007"],
 cay:["caybam","Cây băm",21,99,[[0,890,870]],"So hai kho to mà chỉ gửi vài mã.","7","Bài báo Dynamo 2007"],
 tin:["tindon","Tin đồn",24,99,[[0,390,870]],"Mỗi giây mỗi máy kể chuyện với một máy bất kỳ.","8","Bài báo Dynamo 2007"],
 nhanh:["nhanhnhat","Ai nhanh lấy",27,99,[[0,130,370]],"Hỏi dư một máy, lấy câu trả lời tới trước.","9","Bài báo Dynamo 2007, tự đo"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[VN,6,99,"b"],[C,9,99,"d"],[DP,12,99,"b"],[GH,15,99,"d"],[PB,18,99,"b"],[CB,21,99,"b"],[TD,24,99,"b"],[HT,27,99,"b"]],
LOI:{2:[390,620],5:[640,620],8:[640,620],11:[890,620],14:[890,620],17:[890,620],20:[890,620],23:[640,620],26:[890,620]},
CHAY:{0:[[A,"g",0],[B,"g",.5],[A,"g",.8],[B,"g",1.3]],1:[[A,"g",0],[B,"g",.5],[A,"g",.6],[B,"g",1.1]],2:nhieu(B,"x",10,.14),3:[[A,"g",0],[B,"g",.5],[A,"g",.8],[B,"g",1.3]],
4:[[A,"g",0],[B,"g",.5]],5:[...nhieu(A,"g",4,.2),...nhieu(B,"x",7,.14,.4)],6:[[VN,"y",0],...nhieu(A,"g",4,.25,.2),...nhieu(B,"g",4,.25,.6)],
7:[[A,"g",0],[B,"g",.5]],8:[[A,"c",0],[B,"x",.5],[A,"c",.8],[B,"x",1.3]],9:[[A,"g",0],[B,"g",.5],...nhieu(C,"g",3,.15,1)],
10:[[A,"g",0],[B,"g",.4],...nhieu(C,"g",3,.1,.8),...nhieu(ng(C),"g",3,.25,1.2)],11:[[A,"g",0],[B,"g",.4],...nhieu(C,"g",3,.1,.8),[ng(C),"g",1.2],[ng(C),"x",1.9]],12:[[DP,"y",0],[A,"g",.1],[B,"g",.5],...nhieu(C,"g",3,.1,.9),...nhieu(ng(C),"g",2,.15,1.3)],
13:[[A,"g",0],[B,"g",.4],...nhieu(C,"g",2,.1,.8),[C,"x",1]],14:[[A,"g",0],[B,"g",.4],...nhieu(C,"x",3,.12,.8),[ng(B),"x",1.5],[ng(A),"x",1.9]],15:[[A,"g",0],[B,"g",.4],[C,"g",.8],[GH,"y",.8],[GH,"y",1],[ng(A),"g",1.6]],
16:[[A,"g",0],[A,"c",.2],[B,"g",.5],[B,"c",.7]],17:[[A,"g",0],[A,"c",.15],[B,"g",.5],[B,"c",.65],[C,"x",1],[C,"x",1.2]],18:[[PB,"y",0],[A,"g",.1],[A,"c",.25],[B,"g",.6],[B,"c",.75],[C,"g",1.1],[C,"c",1.25]],
19:[[ng(C),"c",0],[C,"c",.5]],20:[...nhieu(ng(C),"x",9,.1),...nhieu(C,"x",9,.1,.4)],21:[[CB,"y",0],[ng(C),"y",.6],[C,"g",1.1],[CB,"y",1.2]],
22:[[B,"c",0],[ng(B),"c",.6]],23:[...nhieu(A,"c",3,.3),...nhieu(B,"x",4,.25,.4)],24:[[TD,"y",0],[B,"y",.4],[TD,"y",.9],[B,"y",1.3]],
25:[[A,"c",0],[B,"c",.4],[C,"c",.8],[C,"c",.9],[ng(C),"g",1.2],[ng(C),"g",1.4]],26:[[A,"c",0],[B,"c",.4],[C,"c",.8],[C,"c",.9],[ng(C),"g",1.2],[ng(C),"x",2,2]],27:[[HT,"y",0],[A,"c",.2],[B,"c",.6],...nhieu(C,"c",3,.07,1),...nhieu(ng(C),"g",2,.1,1.4),[ng(A),"g",1.9]],
28:[[HT,"y",0],[A,"g",.1],[VN,"y",.3],[TD,"y",.3],[B,"g",.6],[DP,"y",.7],...nhieu(C,"g",2,.1,1.1),[GH,"y",1.1],[PB,"y",1.3],[CB,"y",1.5],[ng(C),"g",1.5],[ng(B),"g",1.9]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["giohang","App giỏ hàng"],["cummay","Các máy"],["chiadu","Chia lấy dư"],["vongbam","Vòng băm"],["nutao","Nút ảo"],["babansao","Ba bản sao"],["demphieu","Đếm phiếu"],["giuho","Giữ hộ"],["phienban","Phiên bản"],["caybam","Cây băm"],["tindon","Tin đồn"],["nhanhnhat","Ai nhanh lấy"]],
hinh:({el,C,D,R,tru,luc})=>({
 giohang:g=>{D(g,"M-52 -34H-36L-22 18H34L48 -20H-32","n");C(g,-14,34,7,"d");C(g,26,34,7,"d");D(g,"M8 -46V-26M-2 -36L8 -26L18 -36","n vg")},
 chiadu:g=>{R(g,-46,-40,92,80,6);C(g,0,-20,5,"d");D(g,"M-26 0H26","n vg");C(g,0,20,5,"d")},
 cummay:g=>{for(const[x,y]of[[-50,-42],[6,-42],[-50,6],[6,6]]){R(g,x,y,44,36,4,"k");D(g,`M${x+8} ${y+12}H${x+26}M${x+8} ${y+24}H${x+26}`,"n");C(g,x+36,y+12,3,"d")}},
 vongbam:g=>{C(g,0,0,40);for(const[x,y]of[[0,-40],[38,12],[-34,22]])C(g,x,y,10,"d");D(g,"M-28 -28A40 40 0 0 1 -14 -37","n vg");D(g,"M12 -12A17 17 0 1 1 -8 -15M-18 -18L-7 -15L-10 -4","n vg")},
 nutao:g=>{C(g,0,0,40);for(let i=0;i<9;i++){const a=i*40*Math.PI/180;C(g,Math.round(40*Math.cos(a)),Math.round(40*Math.sin(a)),7,i%3==0?"d":"k")}},
 babansao:g=>{for(const[x,y]of[[-32,10],[32,10],[0,-14]]){D(g,`M${x-22} ${y-18}C${x-22} ${y-28} ${x+22} ${y-28} ${x+22} ${y-18}V${y+18}C${x+22} ${y+28} ${x-22} ${y+28} ${x-22} ${y+18}Z`,y<0?"d":"k");D(g,`M${x-22} ${y-18}C${x-22} ${y-8} ${x+22} ${y-8} ${x+22} ${y-18}`,"n")}},
 demphieu:g=>{for(const[y,t]of[[-30,1],[0,1],[30,0]]){R(g,-46,y-11,22,22,3,t?"d":"k");D(g,`M-10 ${y}H46`,"n")}D(g,"M-42 -30L-36 -24L-28 -37M-42 0L-36 6L-28 -7","n vg")},
 giuho:g=>{R(g,-44,-26,88,64,5);D(g,"M-44 -26L0 10L44 -26","n");R(g,6,-46,42,26,3,"d");D(g,"M14 -38H40M14 -29H30","n vg")},
 phienban:g=>{C(g,-34,0,9,"d");C(g,8,-28,9);C(g,8,28,9);C(g,42,0,9,"d");D(g,"M-27 -6L0 -24M-27 6L0 24","n");D(g,"M16 -23L35 -7M16 23L35 7","n vg")},
 caybam:g=>{R(g,-11,-46,22,20,3,"d");for(const x of[-32,32])R(g,x-11,-10,22,20,3,"k");for(const x of[-46,-18,18,46])R(g,x-9,26,18,18,3,x==18?"d":"k");D(g,"M-6 -26L-28 -10M-36 10L-44 26M-28 10L-20 26M36 10L44 26","n");D(g,"M6 -26L28 -10M28 10L20 26","n vg")},
 tindon:g=>{for(const[x,y,d]of[[-36,-28,1],[36,-28,0],[-36,30,0],[36,30,0],[0,0,1]])C(g,x,y,10,d?"d":"k");D(g,"M-28 -22L-8 -6M8 6L28 24","n vg");D(g,"M8 -6L28 -22M-8 6L-28 24","n")},
 nhanhnhat:g=>{C(g,0,6,36);D(g,"M-8 -44H8M0 -44V-30","n");D(g,"M0 6L16 -12","n vg");C(g,0,6,5,"d");D(g,"M28 -28L36 -36","n")}})
}})();
