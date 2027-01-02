/* Bản vẽ bài 6.4 Gọi thoại và video nhóm. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const L1="M196 620H824",L2="M192 590L826 392",L3="M192 650L826 848",HM="M890 484V556",MU="M890 734V806",HU="M956 370H1000V870H956",
 LS="M196 620H574",LN="M196 620H324",NS="M456 620H574",S1="M706 620H824",S2="M706 620H765V370H824",S3="M706 620H765V870H824",
 UD="M130 484V556",DP="M130 806V734",BD="M1074 370H956",IM="M324 870H196",LO="M640 806V734",DI="M640 484V556",KH="M324 370H196";
const phat=(k,t=0)=>[[S1,k,t],[S2,k,t],[S3,k,t]];
return{
CHON:"sfu",TOAN:[-15,235,1310,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["nguoinoi","Lan",0,99,[[0,130,620]],"Người đang nói. Cứ 20 ms máy của Lan gom tiếng lại thành một gói nhỏ.","mọi bài toán","Mô tả chung"],
 hoa:["nguoi","Hoa",0,99,[[0,890,370]],"Mạng nhà Hoa tốt, nhưng gói tới lúc nhanh lúc chậm.","mọi bài toán","Mô tả chung"],
 minh:["nguoi","Minh",0,99,[[0,890,620]],"Mạng của Minh hay rơi gói.","mọi bài toán","Mô tả chung"],
 huy:["nguoi","Huy",0,99,[[0,890,870]],"Huy dùng điện thoại trên xe buýt, mạng rất yếu.","mọi bài toán","Mô tả chung"],
 sfu:["maychuyen","Máy chuyển",3,99,[[0,640,620]],"Nhận một gói, gửi lại cho từng người khác trong phòng. Không giải nén, không trộn. Tên thường gọi là SFU.","1","Discord, 2018"],
 udp:["goinho","Gói UDP",6,99,[[0,130,370]],"Gửi rồi quên. Gói nào mất thì thôi, không bắt gói sau đứng chờ.","2","Discord, 2018"],
 dp:["goidoi","Dự phòng",9,99,[[0,130,870]],"Mỗi gói mang theo bản thu nhỏ của gói ngay trước nó.","3","Cách làm chung của bộ nén Opus"],
 dem:["phieu","Bộ đệm",12,99,[[0,1140,370]],"Giữ gói lại vài chục mili giây rồi phát ra thật đều. Mạng xấu thì giữ lâu hơn.","4","Cách làm chung của WebRTC"],
 nat:["cuanha","Bộ định tuyến",15,99,[[0,390,620]],"Chỉ cho gói từ ngoài vào nếu trong nhà vừa gọi ra. Nên máy của Lan luôn gọi trước và đều đặn ping.","5","Discord, 2018"],
 im:["micro","Lọc im lặng",18,99,[[0,390,870]],"Không có tiếng nói thì không gửi gì.","6","Discord, 2018"],
 lop:["balop","Ba lớp hình",21,99,[[0,640,870]],"Người gửi đẩy lên ba cỡ. Máy chuyển chọn cho mỗi người một cỡ.","7","Cách làm chung của WebRTC, số do mình chọn"],
 dieu:["tram","Điều phối",24,99,[[0,640,370]],"Biết máy chuyển nào còn sống, máy nào rảnh. Máy chết thì dời cả phòng sang máy khác.","8","Discord, 2018"],
 khoa:["khoa","Khóa chung",27,99,[[0,390,370]],"Chỉ người trong phòng có khóa. Ai vào hay ra thì đổi khóa.","9","Discord DAVE, 2024"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[L1,0,2,"d"],[L2,0,2,"d"],[L3,0,2,"d"],[HM,0,2,"d"],[MU,0,2,"d"],[HU,0,2,"d"],[LS,3,14,"d"],[LN,15,99,"d"],[NS,15,99,"d"],[S1,3,99,"d"],[S2,3,99,"d"],[S3,3,99,"d"],[UD,6,99,"b"],[DP,9,99,"b"],[BD,12,99,"b"],[IM,18,99,"b"],[LO,21,99,"b"],[DI,24,99,"b"],[KH,27,99,"b"]],
LOI:{2:[130,620],5:[640,620],8:[890,620],11:[890,370],14:[640,620],17:[640,620],20:[890,870],23:[640,620],26:[640,620]},
CHAY:{0:[[L1,"g",0],[L2,"g",.1],[L3,"g",.2]],1:[[L1,"g",0],[L2,"g",0],[L3,"g",0],[HM,"g",.8]],2:[...nhieu(L1,"x",5,.2),...nhieu(L2,"x",5,.2,.05),...nhieu(L3,"x",5,.2,.1),...nhieu(HU,"x",3,.4)],3:[[LS,"g",0],...phat("g",.8),[LS,"g",1],...phat("g",1.8)],
4:[[LS,"g",0],...phat("g",.8)],5:[[LS,"x",0],[LS,"y",.5],[LS,"y",.65],[LS,"y",.8]],6:[[UD,"c",0],[LS,"g",.4],[LS,"g",.7],[LS,"g",1],...phat("g",1.2),...phat("g",1.8)],7:[[LS,"g",0],...phat("g",.8)],8:[[LS,"g",0],[S1,"x",.8],[S2,"g",.8],[S3,"g",.8]],
9:[[DP,"c",0],[LS,"g",.5],...phat("g",1.3),[DP,"c",.8],[LS,"g",1.2],...phat("g",2)],10:[[LS,"g",0],[S2,"g",.8]],11:[[S2,"x",0],[S2,"x",.9],[S2,"x",1],[S2,"x",1.1],[S2,"x",2.2]],12:[[S2,"g",0],[S2,"g",.5],[S2,"g",.6],[BD,"c",.7],[BD,"c",1],[BD,"c",1.3],[BD,"c",1.6]],
13:[[ng(LS),"g",0],[LS,"g",1]],14:[[ng(LS),"x",0],[ng(LS),"x",.6],[ng(LS),"x",1.2]],15:[[LN,"c",0],[NS,"c",.5],[ng(NS),"g",1],[ng(LN),"g",1.5],[LN,"c",2],[NS,"c",2.5]],16:[[LN,"g",0],[NS,"g",.4],...phat("g",.8)],17:[...nhieu(NS,"x",4,.2),...nhieu(S1,"x",6,.14,.4),...nhieu(S2,"x",6,.14,.4),...nhieu(S3,"x",6,.14,.4)],
18:[[IM,"c",0],[DP,"c",.5],[LN,"g",.9],[NS,"g",1.3],...phat("g",1.7)],19:[[LN,"g",0],[NS,"g",.4],...phat("g",.8)],20:[[S1,"g",0],[S2,"g",0],...nhieu(S3,"x",7,.15)],21:[[LO,"c",0],[NS,"g",.3],[S2,"g",.8,1.6],[S1,"g",.8],[S3,"g",.8,.6]],22:[[NS,"g",0],...phat("g",.5)],23:[...nhieu(NS,"x",6,.2)],
24:[[DI,"c",0],[DI,"c",.3],[LN,"c",.8],[NS,"c",1.2],[NS,"g",1.8],...phat("g",2.3)],25:[[NS,"y",0],...phat("y",.5)],26:[[NS,"x",0],[ng(DI),"x",.6]],27:[[KH,"c",0],[UD,"c",.5],[LN,"g",1],[NS,"g",1.4],...phat("g",1.9)],
28:[[IM,"c",0],[DP,"c",.4],[KH,"c",.2],[UD,"c",.6],[LN,"g",1],[NS,"g",1.4],[DI,"c",1],[LO,"c",1.3],[S2,"g",1.9,1.5],[S1,"g",1.9],[S3,"g",1.9,.7],[BD,"c",2.6],[BD,"c",2.9]]},
VUNG:[],
KH:{1:[10,240,1010,790],12:[245,240,1010,790],13:[10,240,1010,790]},
KYHIEU:[["nguoinoi","Người nói"],["nguoi","Người nghe"],["maychuyen","Máy chuyển"],["goinho","Gói UDP"],["goidoi","Gói dự phòng"],["phieu","Bộ đệm"],["cuanha","Bộ định tuyến"],["micro","Lọc im lặng"],["balop","Ba lớp hình"],["tram","Điều phối"],["khoa","Khóa chung"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoinoi:g=>{C(g,-10,-20,18);D(g,"M-46 46C-44 14 24 14 26 46Z");D(g,"M20 -32C28 -24 28 -14 20 -6M32 -42C46 -28 46 -10 32 4","n vg")},
 nguoi:g=>{C(g,0,-18,18);D(g,"M-36 46C-34 14 34 14 36 46Z");D(g,"M-24 -16C-24 -48 24 -48 24 -16","n");R(g,-31,-20,12,20,5,"d");R(g,19,-20,12,20,5,"d")},
 maychuyen:g=>{R(g,-52,-34,104,68,8);D(g,"M-38 0H-6","n vg");D(g,"M-6 0L32 -20M-6 0H32M-6 0L32 20","n");C(g,-6,0,7,"d");[-20,0,20].forEach(y=>C(g,34,y,4,"d"))},
 goinho:g=>{[[-46,-10],[-10,-10],[26,-10]].forEach(([x,y],i)=>R(g,x,y,22,22,4,i==1?"d":"k"));D(g,"M-46 28H40M30 20L40 28L30 36","n vg")},
 goidoi:g=>{[-48,4].forEach((x,i)=>{R(g,x,-30,44,60,5);R(g,x+8,-20,28,22,3,i?"k n2":"d");R(g,x+8,10,16,12,2,i?"d":"k n2")})},
 phieu:g=>{D(g,"M-46 -40H46L12 4V36L-12 46V4Z");[[-20,-26],[2,-26],[20,-26],[-4,-12]].forEach(([x,y])=>C(g,x,y,5,"d"))},
 cuanha:g=>{D(g,"M-48 -4L0 -46L48 -4","n");D(g,"M-36 -8V44H36V-8");R(g,-12,8,24,36,3);D(g,"M-4 26H20M12 18L20 26L12 34","n vg")},
 micro:g=>{R(g,-14,-46,28,54,14);D(g,"M-28 -8C-28 30 28 30 28 -8M0 22V44M-18 44H18","n");D(g,"M-40 -40L40 36","n vg")},
 balop:g=>{R(g,-52,-38,64,76,5);R(g,-40,-6,64,44,4,"k n2");R(g,8,14,40,28,4,"d")},
 tram:g=>{C(g,0,0,20);[[-42,-32],[42,-32],[-42,32],[42,32]].forEach(([x,y])=>{D(g,`M${x*.42} ${y*.42}L${x*.78} ${y*.78}`,"n");C(g,x,y,11)});C(g,0,0,7,"d")},
 khoa:g=>{D(g,"M-20 -8V-24A20 20 0 0 1 20 -24V-8","n");R(g,-34,-8,68,52,7);C(g,0,14,7,"d");D(g,"M0 20V32","n vg")}})
}})();
