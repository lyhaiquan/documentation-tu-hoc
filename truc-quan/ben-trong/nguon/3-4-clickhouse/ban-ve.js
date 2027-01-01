/* Bản vẽ bài 3.4 ClickHouse. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",NE="M640 484V556",IX="M390 484V556",KH="M390 806V734",NN="M196 870H324",KG="M640 806V734",CS="M706 870H824",NM="M130 484V556";
return{
CHON:"cot",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["bangdk","Bảng số liệu",0,99,[[0,130,620]],"Màn hình đầy biểu đồ. Mỗi biểu đồ là một câu GROUP BY.","mọi bài toán","Mô tả chung"],
 may:["mayhoi","Máy hỏi",0,99,[[0,390,620]],"Nhận SQL, chọn đọc gì, lọc, nhóm, cộng.","mọi bài toán","Bài báo 2024"],
 dong:["theodong","Theo dòng",0,2,[[0,640,620]]],
 cot:["theocot","Các cột",3,99,[[3,640,620]],"Mỗi cột một file riêng. Hỏi cột nào đọc cột đó.","1","Bài báo 2024, tự làm"],
 nen:["nencot","Nén",6,99,[[0,640,370]],"Giá trị giống nhau đứng cạnh nhau thì nén rất nhỏ.","2","Bài báo 2024, tự làm"],
 ix:["ixthua","Index thưa",9,99,[[0,390,370]],"Cứ 8.192 dòng mới ghi một mốc.","3","Bài báo 2024, tự làm"],
 ban:["sapkhac","Bản sắp khác",12,99,[[0,890,620]],"Cùng dữ liệu, sắp theo một cột khác.","4","Bài báo 2024"],
 khoi:["theokhoi","Chạy khối",15,99,[[0,390,870]],"Mỗi bước nhận cả khối giá trị, không nhận từng dòng.","5","Bài báo 2024, tự làm"],
 nhan:["nhieunhan","Nhiều nhân",18,99,[[0,130,870]],"Mỗi nhân cộng phần mình, cuối cùng trộn lại.","6","Bài báo 2024, tự làm"],
 khuc:["khucgop","Khúc và gộp",21,99,[[0,640,870]],"Mỗi lần chèn là một khúc mới. Phía sau gộp dần.","7","Bài báo 2024, tự làm"],
 san:["congsan","Cộng sẵn",24,99,[[0,890,870]],"Lúc chèn thì cộng luôn vào một bảng nhỏ.","8","Bài báo 2024, tự làm"],
 nm:["nhieumay","Nhiều máy",27,99,[[0,130,370]],"Mỗi máy giữ một phần, gửi về kết quả dở dang.","9","Bài báo 2024, tự làm"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[NE,6,99,"b"],[IX,9,99,"b"],[C,12,99,"d"],[KH,15,99,"b"],[NN,18,99,"b"],[KG,21,99,"b"],[CS,24,99,"d"],[NM,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[390,620],11:[640,620],14:[390,620],17:[390,870],20:[640,620],23:[390,620],26:[390,620]},
CHAY:{0:[[A,"c",0],[B,"c",.5],...nhieu(ng(B),"g",4,.12,1),[ng(A),"g",1.8]],1:[[A,"c",0],[B,"c",.5],...nhieu(ng(B),"g",3,.15,1)],2:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"x",11,.1,.6)],3:[[A,"c",0],[B,"c",.4],[ng(B),"g",.9],[ng(B),"g",1.1],[ng(A),"g",1.5]],
4:[[A,"c",0],[B,"c",.4],...nhieu(ng(B),"g",4,.15,.9)],5:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"x",8,.12,.6)],6:[[NE,"y",0],[NE,"y",.5],[B,"c",.5],[ng(B),"g",1],[ng(A),"g",1.5]],
7:[[A,"c",0],[B,"c",.4],[ng(B),"g",.9]],8:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"x",9,.11,.6)],9:[[A,"c",0],[IX,"y",.4],[B,"c",.8],[ng(B),"g",1.2],[ng(A),"g",1.6]],
10:[[A,"c",0],[IX,"y",.4],[B,"c",.8]],11:[[A,"c",0],[IX,"x",.4],[B,"c",.6],...nhieu(ng(B),"x",8,.1,.9)],12:[[C,"y",0],[C,"y",.4],[A,"c",.3],[B,"c",.7],[ng(C),"g",1],[ng(B),"g",1.4]],
13:[...nhieu(ng(B),"g",6,.2)],14:[...nhieu(ng(B),"g",12,.08),[ng(A),"x",1.8]],15:[[KH,"y",0],...nhieu(ng(B),"g",3,.2,.3),[KH,"y",.6],[ng(A),"g",1.1]],
16:[[KH,"y",0],...nhieu(ng(B),"g",5,.2)],17:[[KH,"x",0],[KH,"x",.6],...nhieu(ng(B),"g",9,.12)],18:[...nhieu(NN,"y",4,.12),...nhieu(KH,"y",3,.15,.5),...nhieu(ng(B),"g",4,.12,.4),[ng(A),"g",1.4]],
19:[[A,"y",0],[B,"y",.5],[A,"y",.9]],20:[...nhieu(A,"y",10,.1),...nhieu(B,"x",10,.1,.4)],21:[[A,"y",0],[B,"y",.4],[KG,"y",.8],[KG,"y",1.1],[KG,"y",1.4]],
22:[[A,"c",0],[B,"c",.4],...nhieu(ng(B),"g",5,.12,.8)],23:[...nhieu(A,"c",8,.12),...nhieu(ng(B),"x",8,.12,.4)],24:[[A,"y",0],[B,"y",.4],[CS,"y",.9],[CS,"y",1.2]],
25:[[A,"c",0],[B,"c",.4],[ng(B),"g",.9]],26:[[A,"c",0],...nhieu(ng(B),"x",9,.12,.3)],27:[[NM,"c",0],[NM,"c",.3],[A,"c",.5],[B,"c",.8],[ng(B),"g",1.2],[ng(A),"g",1.6]],
28:[[NM,"c",0],[A,"c",.3],[IX,"y",.6],[B,"c",.8],[NE,"y",.9],...nhieu(ng(B),"g",3,.12,1.1),[NN,"y",1],[KH,"y",1.3],[KG,"y",.5],[CS,"y",.9],[C,"y",.7],[ng(A),"g",1.8]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["bangdk","Bảng số liệu"],["mayhoi","Máy hỏi"],["theodong","Theo dòng"],["theocot","Các cột"],["nencot","Nén"],["ixthua","Index thưa"],["sapkhac","Bản sắp khác"],["theokhoi","Chạy khối"],["nhieunhan","Nhiều nhân"],["khucgop","Khúc và gộp"],["congsan","Cộng sẵn"],["nhieumay","Nhiều máy"]],
hinh:({el,C,D,R,tru,luc})=>({
 bangdk:g=>{R(g,-50,-40,100,80,6);for(const[x,h]of[[-38,22],[-22,40],[-6,30]])R(g,x,28-h,11,h,1,h==40?"d":"k");D(g,"M12 14L22 0L32 6L42 -18","n vg");D(g,"M-38 -28H-10","n")},
 mayhoi:g=>{R(g,-44,-44,88,88,6);D(g,"M-28 -26H28L8 -2V24L-8 30V-2Z","n");C(g,0,-14,5,"d");D(g,"M16 24H34","n vg")},
 theodong:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++)R(g,-50+x*25,-44+y*23,25,17,1,["d","k","k","k"][x]);D(g,"M-58 -36V34","n vg")},
 theocot:g=>{for(let x=0;x<4;x++){R(g,-52+x*28,-44,20,88,3,x==1?"d":"k");for(let y=1;y<4;y++)D(g,`M${-48+x*28} ${-44+y*22}H${-36+x*28}`,x==1?"n":"n vg")}},
 nencot:g=>{R(g,-46,-44,26,88,3,"k");for(let y=1;y<6;y++)D(g,`M-42 ${-44+y*14.6}H-24`,"n");R(g,20,-16,26,32,3,"d");D(g,"M-12 0H10M2 -8L10 0L2 8","n vg")},
 ixthua:g=>{R(g,10,-46,34,92,3);for(let y=0;y<9;y++)D(g,`M16 ${-38+y*9.5}H38`,"n");for(const y of[-38,0,38]){C(g,-36,y,7,"d");D(g,`M-26 ${y}H4`,"n vg")}},
 sapkhac:g=>{R(g,-50,-40,40,80,4);R(g,10,-40,40,80,4);[30,24,16,10].forEach((w,i)=>{R(g,-45,-32+i*18,w,11,1,"k")});[10,16,24,30].forEach((w,i)=>{R(g,15,-32+i*18,w,11,1,"d")});D(g,"M-6 -50H6M1 -55L6 -50L1 -45","n vg")},
 theokhoi:g=>{for(let y=0;y<4;y++)for(let x=0;x<3;x++)R(g,-52+x*15,-28+y*15,11,11,1,"d");D(g,"M2 0H46M37 -9L46 0L37 9","n vg");D(g,"M2 -20H30M2 20H30","n")},
 nhieunhan:g=>{R(g,-34,-34,68,68,5);for(const[x,y]of[[-16,-16],[16,-16],[-16,16],[16,16]])R(g,x-11,y-11,22,22,2,x==y?"d":"k");for(const p of[-20,0,20])D(g,`M${p} -34V-46M${p} 34V46M-34 ${p}H-46M34 ${p}H46`,"n vg")},
 khucgop:g=>{for(let i=0;i<4;i++)R(g,-52+i*27,-42,22,26,2,"k");D(g,"M-38 -10L-12 10M-12 -10L-4 10M16 -10L4 10M42 -10L12 10","n vg");R(g,-36,16,72,28,3,"d")},
 congsan:g=>{R(g,-46,-40,92,80,5);D(g,"M26 -24H-20L4 0L-20 24H26","n");D(g,"M26 -24V-15M26 24V15","n vg");C(g,34,0,5,"d")},
 nhieumay:g=>{for(const x of[-36,0,36]){tru(g,x,-16,28,44,6)}D(g,"M-36 12L-6 34M0 12V30M36 12L6 34","n vg");C(g,0,38,7,"d")}})
}})();
