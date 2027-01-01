/* Bản vẽ bài 10.1 Google Search. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",KO="M456 620H574",BO="M824 620H706",LS="M890 806V734",NE="M640 484V556",PR="M640 806V734",MR="M824 370H706",CM="M390 484V556",DU="M390 806V734";
return{
CHON:"index",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["nguoi","Lan",0,99,[[0,130,620]],"Gõ vài từ, chờ nửa giây.","mọi bài toán","Mô tả chung"],
 may:["maychu","Máy chủ web",0,99,[[0,390,620]],"Nhận câu hỏi, rải ra các máy index, gộp mười kết quả đầu.","mọi bài toán","Google, 2003"],
 ba:["danhba","Danh bạ",0,2,[[0,640,620]]],
 kho:["khotrang","Kho trang",3,8,[[0,640,620]]],
 index:["indexnguoc","Index ngược",9,99,[[0,640,620]],"Mỗi từ có một danh sách các trang chứa nó.","3","Google, 1998"],
 bo:["nhen","Máy bò",3,99,[[0,890,620]],"Tải trang, nhặt link trong đó, lại đi tiếp.","1","Google, 1998, trích đoạn"],
 hang:["hanghost","Hàng lịch sự",6,99,[[0,890,870]],"Mỗi máy chủ web một hàng. Lấy chậm rãi, từng trang một.","2","Kỹ thuật chung"],
 nen:["nen","Nén danh sách",12,99,[[0,640,370]],"Ghi khoảng cách thay vì ghi mã trang.","4","Kỹ thuật chung"],
 pr:["pagerank","PageRank",15,99,[[0,640,870]],"Trang được trang quan trọng trỏ tới thì quan trọng.","5","Google, 1998"],
 mr:["mapreduce","MapReduce",18,26,[[0,890,370]]],
 manh:["manh","Mảnh và bản",21,99,[[0,390,370]],"Index chia theo trang, mỗi mảnh có nhiều máy giống nhau.","7","Google, 2003"],
 du:["hoihai","Hỏi dự phòng",24,99,[[0,390,870]],"Máy này im lâu quá thì hỏi thêm máy kia.","8","Google, 2013, trích đoạn"],
 caf:["phanung","Caffeine",27,99,[[0,890,370]],"Trang nào vừa bò về thì sửa index đúng phần của trang đó.","9","Google, 2010"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[KO,0,99,"d"],[BO,3,99,"b"],[LS,6,99,"b"],[NE,12,99,"b"],[PR,15,99,"b"],[MR,18,99,"b"],[CM,21,99,"b"],[DU,24,99,"b"]],
LOI:{2:[640,620],5:[890,620],8:[640,620],11:[640,620],14:[640,620],17:[640,620],20:[640,620],23:[390,620],26:[890,370]},
CHAY:{0:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1],[ng(K),"g",1.5]],1:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1]],2:[...nhieu(KO,"x",6,.2),[K,"c",0]],3:nhieu(BO,"g",6,.25),
4:nhieu(BO,"g",8,.15),5:nhieu(BO,"x",14,.07),6:[[LS,"y",0],[BO,"g",.5],[LS,"y",.8],[BO,"g",1.3]],
7:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1.4]],8:[...nhieu(KO,"x",11,.1),[K,"c",0]],9:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",.8],[ng(K),"g",1.3]],
10:[[BO,"g",0],[BO,"g",.3],[KO,"c",.4]],11:[...nhieu(BO,"x",8,.13),...nhieu(ng(KO),"x",8,.13)],12:[[NE,"y",0],[KO,"c",.5],[ng(KO),"g",1]],
13:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1]],14:[[KO,"c",0],...nhieu(ng(KO),"x",9,.1,.3)],15:[[PR,"y",0],[KO,"c",.4],[ng(KO),"g",.9],[ng(K),"g",1.4]],
16:[[BO,"g",0],[BO,"g",.4]],17:nhieu(BO,"x",8,.18),18:[...nhieu(MR,"g",5,.2),...nhieu(NE,"g",4,.2,.6)],
19:[[K,"c",0],[KO,"c",.5],[ng(KO),"g",1]],20:[...nhieu(KO,"x",12,.09),...nhieu(K,"c",4,.2)],21:[[CM,"y",0],...nhieu(KO,"c",4,.08,.4),...nhieu(ng(KO),"g",4,.08,.9)],
22:[...nhieu(KO,"c",5,.07),...nhieu(ng(KO),"g",5,.07,.6)],23:[...nhieu(KO,"c",5,.07),...nhieu(ng(KO),"g",4,.07,.5),[ng(KO),"x",2]],24:[...nhieu(KO,"c",5,.07),...nhieu(ng(KO),"g",4,.07,.5),[DU,"y",.8],[KO,"y",1.1],[ng(KO),"g",1.5]],
25:[...nhieu(BO,"g",5,.2),...nhieu(MR,"g",3,.3,.8)],26:[...nhieu(BO,"g",4,.2),[MR,"x",1],[MR,"x",2]],27:[[BO,"g",0],[MR,"g",.4],[NE,"g",.9],[BO,"g",.8],[MR,"g",1.2],[NE,"g",1.7]],
28:[[K,"c",0],[CM,"y",.3],...nhieu(KO,"c",4,.07,.5),[DU,"y",.9],...nhieu(ng(KO),"g",4,.07,1),[ng(K),"g",1.6],[LS,"y",0],[BO,"g",.4],[MR,"g",.7],[NE,"g",1.2],[PR,"y",.5]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","Lan"],["maychu","Máy chủ web"],["danhba","Danh bạ"],["khotrang","Kho trang"],["indexnguoc","Index ngược"],["nhen","Máy bò"],["hanghost","Hàng lịch sự"],["nen","Nén danh sách"],["pagerank","PageRank"],["mapreduce","MapReduce"],["manh","Mảnh và bản"],["hoihai","Hỏi dự phòng"],["phanung","Caffeine"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{C(g,-14,-22,16);D(g,"M-48 36C-46 6 18 6 20 36Z");C(g,32,-20,13,"n vg");D(g,"M41 -10L52 2","n vg");C(g,-14,22,5,"d")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 danhba:g=>{R(g,-38,-48,80,96,6);D(g,"M-24 -48V48","n");for(const y of[-30,-8,14])D(g,`M-12 ${y}H28`,"n");D(g,"M-12 36H10","n vg");R(g,42,-34,8,18,2,"d");R(g,42,-8,8,18,2)},
 khotrang:g=>{for(const o of[16,8,0])R(g,-44+o,-28-o,66,72,5);D(g,"M-34 -12H12M-34 4H12","n");D(g,"M-34 20H-6","n vg");C(g,-32,34,4,"d")},
 indexnguoc:g=>{for(const[i,n]of[[0,4],[1,2],[2,3],[3,1]]){const y=-44+i*24;R(g,-52,y,26,16,3,"d");for(let k=0;k<n;k++)R(g,-16+k*18,y,13,16,2);D(g,`M-26 ${y+8}H-16`,"n")}D(g,"M-52 54H0","n vg")},
 nhen:g=>{C(g,0,4,15,"k");C(g,0,-16,8,"d");D(g,"M-14 -2L-34 -16L-46 -4M-15 6L-38 6L-48 20M-12 14L-28 28L-30 44M14 -2L34 -16L46 -4M15 6L38 6L48 20M12 14L28 28L30 44","n");D(g,"M0 -24V-50","n vg")},
 hanghost:g=>{for(const[y,n]of[[-36,3],[-6,1],[24,2]]){C(g,-42,y+8,7);for(let k=0;k<n;k++)R(g,-26+k*22,y,16,16,3,k?"k":"d");D(g,`M${-26+n*22} ${y+8}H46`,"n")}D(g,"M38 42V52M46 42V52","n vg")},
 nen:g=>{for(let i=0;i<5;i++)R(g,-50+i*21,-40,16,20,2);D(g,"M-46 -14L-22 10M46 -14L22 10","n");for(let i=0;i<5;i++)R(g,-22+i*9,16,7,20,1,i==2?"d":"k");D(g,"M0 -12V8M-6 2L0 9L6 2","n vg")},
 pagerank:g=>{D(g,"M-38 -28L-10 -4M-40 22L-12 6M2 -40L2 -20M36 -30L16 -8","n");C(g,2,2,20,"d");C(g,-42,-32,8);C(g,-44,26,7);C(g,2,-46,6);C(g,40,-34,9);C(g,36,34,11);D(g,"M16 16L27 26M20 26L28 27L27 19","n vg")},
 mapreduce:g=>{for(const y of[-38,-8,22])R(g,-50,y,22,18,3);for(const y of[-24,10])R(g,28,y,24,22,3,"d");for(const a of[-29,1,31])for(const b of[-13,21])D(g,`M-28 ${a}L28 ${b}`,"n");D(g,"M28 42H52","n vg")},
 manh:g=>{for(let x=0;x<3;x++)for(let y=0;y<3;y++)R(g,-46+x*33,-42+y*28,26,20,3,y==0?"d":"k");D(g,"M-16.5 -50V46M16.5 -50V46","n vg")},
 hoihai:g=>{C(g,-34,0,9,"d");R(g,18,-40,32,26,4);R(g,18,14,32,26,4);D(g,"M-25 -4L14 -26","n");D(g,"M-25 4L14 26M5 24L15 27L12 17","n vg");C(g,-2,-38,10);D(g,"M-2 -44V-38L3 -36","n")},
 phanung:g=>{D(g,"M-34 -14H22V14C22 42 -34 42 -34 14Z");D(g,"M22 -6C44 -8 44 20 20 20","n");D(g,"M-20 -24C-26 -34 -14 -38 -20 -48M-4 -24C-10 -34 2 -38 -4 -48M12 -24C6 -34 18 -38 12 -48","n vg");C(g,-6,8,7,"d")}})
}})();
