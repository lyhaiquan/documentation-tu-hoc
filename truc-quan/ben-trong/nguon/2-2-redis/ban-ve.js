/* Bản vẽ bài 2.2 Redis. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",DB="M130 734V806",B="M456 620H574",C="M706 620H824",VL="M390 484V556",GL="M130 484V556",CV="M390 806V734",DK="M640 484V556",BS="M640 734V806",NG="M824 870H706";
return{
CHON:"redis",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["cacapp","Các app",0,99,[[0,130,620]],"Nhiều máy chạy cùng một chương trình.","mọi bài toán","Mô tả chung"],
 db:["csdl","Database",0,99,[[0,130,870]],"Nơi giữ bản thật. Chậm hơn, và phải giữ gìn sức cho nó.","mọi bài toán","Mô tả chung"],
 rieng:["cacherieng","Cache riêng",0,2,[[0,390,620]]],
 redis:["tialuachop","Redis",3,99,[[0,390,620]],"Một kho dùng chung cho mọi app, nằm trong RAM.","1","Tài liệu Redis"],
 vong:["vonglap","Một luồng",6,99,[[0,390,370]],"Làm từng lệnh một, xong lệnh này mới tới lệnh kia.","2","Tài liệu Redis"],
 goi:["goilenh","Gói lệnh",9,99,[[0,130,370]],"Gửi trăm lệnh trong một chuyến.","3","Tài liệu Redis"],
 cat:["keo","Cắt việc dài",12,99,[[0,390,870]],"SCAN đi từng đoạn, UNLINK để luồng khác dọn.","4","Tài liệu Redis"],
 gon:["gongon","Kho RAM",15,99,[[0,640,620]],"Nhóm nhỏ thì xếp sát nhau thành một dải byte.","5","Tài liệu Redis"],
 duoi:["cuara","Đuổi khóa",18,99,[[0,640,370]],"Hết chỗ thì bốc vài khóa, bỏ khóa lâu không ai đụng nhất.","6","Tài liệu Redis"],
 dia:["soanh","Sổ và ảnh",21,99,[[0,890,620]],"Chép lại từng lệnh, và lâu lâu chụp cả kho.","7","Tài liệu Redis"],
 sao:["bansao","Bản sao",24,99,[[0,640,870]],"Máy thứ hai làm theo mọi lệnh. Lính canh bầu nó lên khi cần.","8","Tài liệu Redis"],
 ngan:["ngan","Chia ngăn",27,99,[[0,890,870]],"16.384 ngăn, mỗi máy giữ một phần.","9","Tài liệu Redis"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[DB,0,99,"d"],[VL,6,99,"b"],[GL,9,99,"b"],[CV,12,99,"b"],[B,15,99,"d"],[DK,18,99,"b"],[C,21,99,"d"],[BS,24,99,"d"],[NG,27,99,"b"]],
LOI:{2:[390,620],5:[390,620],8:[130,620],11:[390,620],14:[390,620],17:[640,620],20:[640,620],23:[390,620],26:[640,620]},
CHAY:{0:[[DB,"c",0],[ng(DB),"g",.5],[A,"g",1],[ng(A),"g",1.5]],1:[[DB,"c",0],[ng(DB),"g",.5],[A,"g",1],[ng(A),"g",1.5]],2:[...nhieu(DB,"x",4,.3),[ng(A),"x",.5],[ng(A),"x",1.3]],3:[[A,"c",0],[ng(A),"g",.5],[A,"c",.9],[ng(A),"g",1.4]],
4:[...nhieu(A,"c",3,.3),...nhieu(ng(A),"g",3,.3,.4)],5:[...nhieu(A,"x",8,.2)],6:[[VL,"y",0],...nhieu(A,"c",5,.25),...nhieu(ng(A),"g",5,.25,.4)],
7:[[A,"c",0],[ng(A),"g",.5],[A,"c",1],[ng(A),"g",1.5]],8:[[A,"x",0],[ng(A),"x",.6],[A,"x",1.2],[ng(A),"x",1.8]],9:[[GL,"y",0],...nhieu(A,"c",5,.07,.3),...nhieu(ng(A),"g",5,.07,1)],
10:[[A,"c",0],[ng(A),"g",.6]],11:[[A,"x",0],...nhieu(A,"c",6,.15,.4)],12:[[CV,"y",0],[A,"y",.2],...nhieu(A,"c",4,.25,.4),...nhieu(ng(A),"g",4,.25,.7)],
13:nhieu(A,"g",5,.2),14:nhieu(A,"x",9,.14),15:[[A,"g",0],[B,"g",.4],[A,"g",.6],[B,"g",1]],
16:[...nhieu(A,"g",4,.25),...nhieu(B,"g",4,.25,.4)],17:nhieu(B,"x",10,.14),18:[[DK,"y",0],[DK,"y",.5],[A,"g",.3],[B,"g",.7]],
19:[[A,"g",0],[B,"g",.4],[ng(A),"g",.9]],20:[[A,"c",0],[ng(A),"x",.5],[DB,"x",.9],[DB,"x",1.1],[DB,"x",1.3]],21:[[A,"g",0],[B,"g",.4],[C,"y",.8],[A,"g",.7],[B,"g",1.1],[C,"y",1.5]],
22:[[A,"g",0],[B,"g",.4],[C,"y",.8]],23:[...nhieu(A,"x",8,.2)],24:[[A,"g",0],[B,"g",.4],[BS,"g",.8],[C,"y",.8],[ng(A),"g",1.2]],
25:[[A,"g",0],[B,"g",.4],[BS,"g",.8]],26:[...nhieu(A,"g",6,.15),...nhieu(B,"x",8,.15,.3)],27:[[NG,"y",0],[A,"c",.3],[B,"g",.7],[BS,"g",1.1],[NG,"y",1.3]],
28:[[GL,"y",0],...nhieu(A,"c",4,.07,.4),[VL,"y",.5],[CV,"y",.6],...nhieu(B,"g",3,.1,.9),[DK,"y",1],[C,"y",1.4],[BS,"g",1.4],[NG,"y",1.2],...nhieu(ng(A),"g",4,.07,1.6)]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["cacapp","Các app"],["csdl","Database"],["cacherieng","Cache riêng"],["tialuachop","Redis"],["vonglap","Một luồng"],["goilenh","Gói lệnh"],["keo","Cắt việc dài"],["gongon","Kho RAM"],["cuara","Đuổi khóa"],["soanh","Sổ và ảnh"],["bansao","Bản sao"],["ngan","Chia ngăn"]],
hinh:({el,C,D,R,tru,luc})=>({
 cacapp:g=>{for(const[x,y]of[[-50,-44],[-32,-24],[-14,-4]]){R(g,x,y,64,46,5,"k");D(g,`M${x} ${y+12}H${x+64}`,"n")}D(g,"M-4 18L4 25L-4 32M10 32H24","n vg")},
 csdl:g=>{tru(g,0,0,100,108,14)},
 cacherieng:g=>{for(const[x,y]of[[-50,-44],[6,-44],[-22,8]]){R(g,x,y,44,38,5);R(g,x+10,y+12,24,16,2,"d")}},
 tialuachop:g=>{for(const y of[18,-4,-26]){D(g,`M0 ${y-16}L50 ${y}L0 ${y+16}L-50 ${y}Z`,y==-26?"d":"k")}D(g,"M-50 18V26L0 42L50 26V18","n")},
 vonglap:g=>{D(g,"M-36 -8A38 38 0 0 1 32 -20M36 8A38 38 0 0 1 -32 20","n");D(g,"M34 -36L33 -19L17 -23M-34 36L-33 19L-17 23","n vg");R(g,-12,-12,24,24,4,"d")},
 goilenh:g=>{R(g,-50,-30,100,60,7);for(let x=0;x<4;x++)R(g,-40+x*21,-18,15,36,2,x%2?"k":"d");D(g,"M-20 44H20M12 37L20 44L12 51","n vg")},
 keo:g=>{R(g,-54,-12,108,24,3);D(g,"M-27 -24V24M0 -24V24M27 -24V24","n vg");R(g,-51,-9,21,18,2,"d");D(g,"M-16 0H-10M10 0H16M38 0H44","n")},
 gongon:g=>{R(g,-52,-32,104,52,5);for(let x=0;x<6;x++)R(g,-45+x*15,-23,15,34,1,x%2?"k":"d");D(g,"M-40 20V34M-20 20V34M0 20V34M20 20V34M40 20V34","n")},
 cuara:g=>{R(g,-50,-40,58,80,5);R(g,-40,-30,38,18,2,"k");R(g,-40,-8,38,18,2,"k");R(g,20,-2,30,18,2,"d");D(g,"M-34 27H42M33 19L42 27L33 35","n vg")},
 soanh:g=>{R(g,-52,-44,52,70,5);for(let y=0;y<4;y++)D(g,`M-43 ${-31+y*14}H${y==3?-24:-10}`,y==3?"n vg":"n");R(g,-4,-4,56,44,6,"k");D(g,"M12 -4L17 -12H31L36 -4","n");C(g,24,18,13);C(g,24,18,6,"d")},
 bansao:g=>{for(const x of[-24,24]){D(g,`M${x-22} -24C${x-22} -36 ${x+22} -36 ${x+22} -24V26C${x+22} 38 ${x-22} 38 ${x-22} 26Z`,x<0?"k":"d");D(g,`M${x-22} -24C${x-22} -12 ${x+22} -12 ${x+22} -24`,"n")}D(g,"M-12 46H12M5 40L12 46L5 52","n vg")},
 ngan:g=>{for(let y=0;y<3;y++){R(g,-50,-42+y*29,100,24,4);for(let x=0;x<5;x++)R(g,-43+x*18,-36+y*29,13,12,2,(x+y)%3==0?"d":"k")}}})
}})();
