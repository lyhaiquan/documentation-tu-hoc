/* Bản vẽ bài 9.5 Notion. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",L="M456 620H574",
 BL="M640 484V556",CH="M390 484V556",QU="M390 806V734",GD="M130 484V556",KG="M824 620H706",MA="M890 484V556",CD="M640 806V734",PB="M130 806V734",HD="M824 870H706";
return{
CHON:"pg",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["soan","Lan",0,99,[[0,130,620]],"Gõ, kéo, lồng trang vào trang.","mọi bài toán","Mô tả chung"],
 api:["maychu","Máy chủ API",0,99,[[0,390,620]],"Kiểm quyền, đọc và ghi block.","mọi bài toán","Notion, 2021"],
 mot:["tru","Một Postgres",0,14,[[0,640,620]]],
 pg:["cummay","Nhiều Postgres",15,99,[[0,640,620]],"32 máy năm 2021, 96 máy năm 2023.","5","Notion, 2021 và 2023"],
 block:["block","Block",3,99,[[0,640,370]],"Một đoạn chữ, một tấm ảnh, một trang: đều là một dòng trong bảng.","1","Notion, 2021"],
 chunk:["cay","Tải cả cây",6,99,[[0,390,370]],"Một yêu cầu, máy chủ tự đi hết cây block rồi gửi về.","2","Notion, 2021"],
 quyen:["lencha","Con trỏ lên",9,99,[[0,390,870]],"Mỗi block biết cha mình là ai. Hỏi quyền thì đi ngược lên.","3","Notion, 2021"],
 hang:["giaodich","Hàng đợi gói",12,99,[[0,130,370]],"Áp lên màn hình trước, cất trên máy, rồi gửi cả gói.","4","Notion, 2021"],
 kg:["khoachia","Theo nhóm",15,99,[[0,890,620]],"Cả không gian làm việc nằm trên một máy.","5","Notion, 2021"],
 manh:["luoi","480 mảnh",18,99,[[0,890,370]],"Mảnh thì cố định. Chỉ có chỗ để mảnh là đổi.","6","Notion, 2021"],
 nk:["nhatky","Nhật ký và soát",21,99,[[0,640,870]],"Ghi lại mọi thay đổi trong lúc chép, rồi so từng dòng.","7","Notion, 2021"],
 pool:["van","PgBouncer",24,99,[[0,130,870]],"Giữ yêu cầu lại một giây trong lúc đổi máy phía sau.","8","Notion, 2023"],
 ho:["ho","Hồ dữ liệu",27,99,[[0,890,870]],"Bản sao trên S3 cho báo cáo, tìm kiếm và AI.","9","Notion, 2024"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[L,0,99,"d"],[BL,3,99,"b"],[CH,6,99,"b"],[QU,9,99,"b"],[GD,12,99,"b"],[KG,15,99,"b"],[MA,18,99,"b"],[CD,21,99,"b"],[PB,24,99,"b"],[ng(HD),27,99,"b"]],
LOI:{2:[640,620],5:[390,620],8:[640,620],11:[130,620],14:[640,620],17:[640,620],20:[640,620],23:[640,620],26:[640,620]},
CHAY:{0:[[K,"g",0],[L,"g",.6],[ng(L),"g",1.2],[ng(K),"g",1.7]],1:[[K,"g",0],[L,"g",.6]],2:[...nhieu(L,"x",10,.09),[K,"g",0]],3:[[K,"g",0],[L,"g",.6],[BL,"y",.3]],
4:[[K,"c",0],[L,"c",.5],[ng(L),"g",1],[ng(K),"g",1.5]],5:[...nhieu(K,"x",8,.16),...nhieu(ng(K),"x",8,.16,.2)],6:[[K,"c",0],[CH,"c",.5],...nhieu(L,"c",4,.15,.8),...nhieu(ng(L),"g",4,.15,1),[ng(K),"g",2]],
7:[[K,"c",0],[L,"c",.5]],8:[...nhieu(L,"x",9,.12),...nhieu(ng(L),"x",5,.2,.4)],9:[[K,"c",0],[QU,"y",.4],[L,"c",.8],[ng(K),"g",1.3]],
10:[[K,"g",0],[L,"g",.6],[ng(K),"c",1.3]],11:[[K,"x",0],[K,"x",.5]],12:[[GD,"g",0],[K,"g",.6],[L,"g",1.2],[ng(K),"c",1.8]],
13:[[K,"g",0],[L,"g",.5],[L,"g",.8]],14:nhieu(L,"x",11,.1),15:[[K,"g",0],[KG,"y",.3],[L,"g",.6],[L,"g",.9]],
16:[[K,"g",0],[KG,"c",.3],[L,"g",.6]],17:[...nhieu(KG,"x",9,.12),[L,"g",.3]],18:[[MA,"y",0],[KG,"y",.5],[L,"g",.9],[L,"g",1.1]],
19:[[K,"g",0],[L,"g",.5]],20:[[L,"g",0],[L,"x",.3],[L,"g",.6],[L,"x",.9],[L,"x",1.2]],21:[[L,"g",0],[CD,"g",.5],[CD,"g",.7],[CD,"y",1.2],[L,"g",1]],
22:[[K,"g",0],[L,"g",.5]],23:[...nhieu(K,"x",5,.2),...nhieu(L,"x",9,.1,.2)],24:[[K,"g",0],[K,"g",.2],[PB,"c",.3],[L,"g",1.1],[L,"g",1.2],[L,"g",1.3]],
25:[[L,"c",0],[L,"c",.4],[ng(L),"g",.8]],26:[...nhieu(ng(L),"x",8,.14),...nhieu(L,"x",4,.2)],27:[...nhieu(ng(HD),"g",4,.3),[CD,"c",.2],[K,"g",.1],[L,"g",.5]],
28:[[GD,"g",0],[K,"g",.3],[QU,"y",.6],[CH,"c",.8],[KG,"y",.5],[MA,"y",.3],[L,"g",1],[ng(HD),"g",1.6],[ng(L),"g",1.5],[ng(K),"g",2]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["soan","Lan"],["maychu","Máy chủ API"],["tru","Một Postgres"],["cummay","Nhiều Postgres"],["block","Block"],["cay","Tải cả cây"],["lencha","Con trỏ lên"],["giaodich","Hàng đợi gói"],["khoachia","Theo nhóm"],["luoi","480 mảnh"],["nhatky","Nhật ký và soát"],["van","PgBouncer"],["ho","Hồ dữ liệu"]],
hinh:({el,C,D,R,tru,luc})=>({
 soan:g=>{R(g,-46,-38,92,60,6);D(g,"M-56 34H56L48 22H-48Z");D(g,"M-34 -22H2M-34 -8H-10","n");D(g,"M8 -28V-14","n vg");R(g,14,-4,20,14,3,"d")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 tru:g=>tru(g,0,0,100,108,14),
 cummay:g=>{tru(g,-34,-20,36,40,6);tru(g,34,-20,36,40,6);tru(g,0,-4,36,40,6);tru(g,-34,30,36,40,6);tru(g,34,30,36,40,6);D(g,"M-8 4H8","n vg")},
 block:g=>{R(g,-50,-44,100,22,4);R(g,-34,-14,84,22,4);R(g,-34,16,84,22,4,"d");C(g,-40,-33,0,"n");D(g,"M-38 -33H10M-22 -3H20","n");D(g,"M-44 -18V27H-36M-44 -3H-36","n vg")},
 cay:g=>{C(g,0,-38,9,"d");for(const x of[-32,0,32]){D(g,`M0 -28L${x} -10`,"n");C(g,x,-2,8)}for(const x of[-42,-22,22,42]){D(g,`M${x<0?-32:32} 7L${x} 22`,"n");C(g,x,29,7)}D(g,"M0 12V40M-7 33L0 41L7 33","n vg")},
 lencha:g=>{C(g,0,-36,10,"d");C(g,0,2,9);C(g,0,38,9);D(g,"M0 28V14M-6 20L0 13L6 20M0 -8V-22M-6 -16L0 -23L6 -16","n vg");R(g,20,-46,26,20,4);D(g,"M26 -46V-51C26 -60 40 -60 40 -51V-46","n")},
 giaodich:g=>{for(const[x,c]of[[-48,"d"],[-14,"k"],[20,"k"]]){R(g,x,-24,28,48,4,c);D(g,`M${x+6} -8H${x+22}M${x+6} 6H${x+22}`,"n")}D(g,"M-48 38H42M34 31L42 38L34 45","n vg")},
 khoachia:g=>{C(g,-26,-22,15);C(g,-26,-22,5,"d");D(g,"M-15 -12L8 11M0 3L-7 10","n");D(g,"M8 20V42M8 20L-18 42M8 20L34 42","n vg");for(const x of[-18,8,34])R(g,x-8,42,16,8,2)},
 luoi:g=>{for(let y=0;y<4;y++)for(let x=0;x<5;x++)R(g,-49+x*20,-40+y*20,16,16,2,x==1&&y==1?"d":"k");D(g,"M-9 -46V42M31 -46V42","n vg")},
 nhatky:g=>{R(g,-44,-44,58,84,6);D(g,"M-32 -28H2M-32 -12H2M-32 4H-10","n");C(g,20,18,18);D(g,"M33 31L48 46","n");D(g,"M12 18L18 24L29 12","n vg")},
 van:g=>{D(g,"M-50 -10H-24M24 -10H50M-50 10H-24M24 10H50","n");D(g,"M-24 -24L24 24V-24L-24 24Z");D(g,"M0 0V-34M-16 -36H16","n vg");C(g,0,0,5,"d")},
 ho:g=>{D(g,"M-50 -8C-50 -30 50 -30 50 -8C50 30 -50 30 -50 -8Z");D(g,"M-34 -8C-24 -14 -14 -2 -4 -8S16 -2 26 -8M-24 6C-14 0 -4 12 6 6","n vg");D(g,"M-14 -50V-32M14 -50V-32M-19 -38L-14 -32L-9 -38M9 -38L14 -32L19 -38","n");C(g,34,-2,4,"d")}})
}})();
