/* Bản vẽ bài 3.2 Kafka dựng từ đầu. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",NH="M640 484V556",CP="M824 370H706",BS="M390 734V806",SL="M130 484V556",GD="M824 620H706",GO="M390 484V556",KX="M456 870H574",KR="M196 870H324";
return{
CHON:"log",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 gui:["bengui","Bên gửi",0,99,[[0,130,620]],"Web, thanh toán, kho hàng. Có chuyện gì thì ghi một dòng.","mọi bài toán","Tài liệu Kafka"],
 day:["mangnhen","Nối thẳng",0,2,[[0,390,620]]],
 nhan:["bennhan","Bên nhận",0,99,[[0,640,620]],"Báo cáo, gợi ý, gửi mail. Tự tới đọc, tự nhớ mình đọc tới đâu.","mọi bài toán","Tài liệu Kafka"],
 log:["cuonlog","Log chung",3,99,[[3,390,620]],"Chỉ nối vào cuối. Đọc xong không xóa.","1","Tài liệu Kafka, tự làm"],
 nhom:["nhomdoc","Nhóm đọc",6,99,[[0,640,370]],"Log cắt thành nhiều phân vùng, mỗi người trong nhóm giữ vài cái.","2","Tài liệu Kafka, tự làm"],
 chia:["chiaphan","Dời phần dư",9,99,[[0,890,370]],"Người ra người vào thì chỉ dời vài phân vùng, còn lại chạy tiếp.","3","Tài liệu Kafka 4.0"],
 bansao:["bansaolog","Bản sao",12,99,[[0,390,870]],"Ba máy giữ cùng một log. Những bản theo kịp đều có rồi mới tính là xong.","4","Tài liệu Kafka"],
 so:["sothutu","Số thứ tự",15,99,[[0,130,370]],"Mỗi lô mang một số. Gặp lại số cũ thì bỏ.","5","Tài liệu Kafka, tự làm"],
 gd:["giaodichk","Giao dịch",18,99,[[0,890,620]],"Kết quả và vị trí đọc cùng hiện ra, hoặc cùng không.","6","Tài liệu Kafka, tự làm"],
 gon:["gonlog","Gọn log",21,99,[[0,390,370]],"Mỗi khóa chỉ giữ giá trị cuối cùng.","7","Tài liệu Kafka, tự làm"],
 xa:["khoxa","Kho xa",24,99,[[0,640,870]],"Khúc log đã đóng thì chuyển sang kho rẻ như S3.","8","Tài liệu Kafka"],
 kr:["kraft","KRaft",27,99,[[0,130,870]],"Ai làm leader, ai còn sống: cũng ghi vào một cuốn log.","9","Tài liệu Kafka"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[NH,6,99,"b"],[CP,9,99,"b"],[BS,12,99,"d"],[SL,15,99,"b"],[GD,18,99,"b"],[GO,21,99,"b"],[KX,24,99,"d"],[KR,27,99,"b"]],
LOI:{2:[390,620],5:[640,620],8:[640,370],11:[390,620],14:[390,620],17:[640,620],20:[390,620],23:[390,870],26:[390,870]},
CHAY:{0:[[A,"g",0],[B,"g",.5],[A,"g",.8],[B,"g",1.3]],1:[...nhieu(A,"g",3,.3),...nhieu(B,"g",3,.3,.5)],2:[...nhieu(A,"g",8,.1),...nhieu(B,"x",8,.1,.3)],3:[...nhieu(A,"g",4,.15),...nhieu(ng(B),"c",2,.2,.6),...nhieu(B,"g",4,.1,1)],
4:[...nhieu(A,"g",3,.3),...nhieu(B,"g",3,.3,.5)],5:[...nhieu(A,"g",10,.1),[B,"x",.4],[B,"x",1]],6:[[NH,"y",0],...nhieu(A,"g",8,.1,.2),...nhieu(B,"g",8,.1,.6),[NH,"y",.8]],
7:[[NH,"y",0],...nhieu(B,"g",4,.2,.2)],8:[[NH,"x",0],[NH,"x",.5],...nhieu(A,"g",6,.15,.2)],9:[[CP,"y",0],[NH,"y",.5],[CP,"y",.7],...nhieu(B,"g",6,.12,.3)],
10:[[A,"g",0],[B,"g",.6],[A,"g",.8]],11:[[A,"g",0],[ng(A),"g",.5],[B,"x",1],[B,"x",1.3]],12:[[A,"g",0],[BS,"g",.4],[BS,"g",.6],[ng(BS),"c",1],[ng(A),"g",1.5]],
13:[[A,"g",0],[ng(A),"g",.5],[A,"g",1]],14:[[A,"g",0],[ng(A),"x",.5],[A,"x",1],[B,"x",1.5]],15:[[SL,"y",0],[A,"g",.2],[ng(A),"x",.7],[A,"y",1.1],[ng(A),"g",1.5]],
16:[[B,"g",0],[ng(B),"c",.6],[B,"g",1]],17:[[B,"g",0],[B,"g",.3],[ng(B),"x",.9],[B,"x",1.3]],18:[[GD,"y",0],[B,"g",.1],[GD,"y",.6],[ng(B),"g",1],[ng(B),"c",1.2]],
19:[...nhieu(A,"g",5,.2)],20:[...nhieu(A,"g",6,.15),...nhieu(B,"x",7,.2,.2)],21:[[GO,"y",0],[GO,"y",.5],[A,"g",.2],[B,"g",.9],[GO,"y",1]],
22:[...nhieu(A,"g",3,.3),...nhieu(BS,"g",3,.3,.5)],23:[...nhieu(A,"g",5,.15),...nhieu(BS,"x",7,.15,.4)],24:[[KX,"g",0],[KX,"g",.4],[BS,"g",.2],[KX,"g",.8]],
25:[[A,"g",0],[BS,"g",.5],[B,"g",.7]],26:[...nhieu(BS,"x",5,.2),[A,"x",.5]],27:[[KR,"y",0],[KR,"y",.4],[BS,"g",.6],[KR,"y",.9]],
28:[[SL,"y",0],...nhieu(A,"g",4,.1,.2),[KR,"y",.2],...nhieu(BS,"g",3,.12,.6),[CP,"y",.4],[NH,"y",.8],...nhieu(B,"g",4,.1,.9),[GD,"y",1.2],[GO,"y",1.1],[KX,"g",1.4],[ng(B),"c",1.6]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["bengui","Bên gửi"],["bennhan","Bên nhận"],["mangnhen","Nối thẳng"],["cuonlog","Log chung"],["nhomdoc","Nhóm đọc"],["chiaphan","Dời phần dư"],["bansaolog","Bản sao"],["sothutu","Số thứ tự"],["giaodichk","Giao dịch"],["gonlog","Gọn log"],["khoxa","Kho xa"],["kraft","KRaft"]],
hinh:({el,C,D,R,tru,luc})=>({
 bengui:g=>{for(let y=0;y<3;y++){R(g,-48,-42+y*30,50,22,3,y==1?"d":"k");D(g,`M10 ${-31+y*30}H42M33 ${-38+y*30}L42 ${-31+y*30}L33 ${-24+y*30}`,y==1?"n":"n vg")}},
 bennhan:g=>{for(let y=0;y<3;y++){D(g,`M-46 ${-31+y*30}H-12M-21 ${-38+y*30}L-12 ${-31+y*30}L-21 ${-24+y*30}`,y==1?"n":"n vg");R(g,-2,-42+y*30,50,22,3,y==1?"d":"k")}},
 mangnhen:g=>{for(const y of[-34,0,34]){C(g,-40,y,8,"d");C(g,40,y,8,"k")}let s="";for(const a of[-34,0,34])for(const b of[-34,0,34])s+=`M-31 ${a}L31 ${b}`;D(g,s,"n")},
 cuonlog:g=>{R(g,-56,-20,112,40,4);for(let i=0;i<5;i++)R(g,-50+i*19,-13,14,26,2,i%2?"k":"d");D(g,"M45 -32V32M38 -25L45 -32L52 -25","n vg")},
 nhomdoc:g=>{for(let y=0;y<4;y++)R(g,-50,-42+y*22,38,15,2,y<2?"d":"k");for(const y of[-24,20]){C(g,34,y-7,9);D(g,`M18 ${y+18}C20 ${y+2} 48 ${y+2} 50 ${y+18}`,"n")}D(g,"M-8 -34L18 -28M-8 -12L18 -24M-8 10L18 16M-8 32L18 20","n vg")},
 chiaphan:g=>{for(const x of[-34,34]){R(g,x-18,-36,36,72,4)}for(let y=0;y<3;y++)R(g,-46,-28+y*20,24,13,2,"d");R(g,22,-28,24,13,2,"k");D(g,"M-12 18C0 32 8 16 20 0M10 0H21V11","n vg")},
 bansaolog:g=>{for(let y=0;y<3;y++){R(g,-50,-44+y*32,100,24,3);for(let i=0;i<(y<2?4:3);i++)R(g,-44+i*17,-38+y*32,12,12,2,y==0?"d":"k");D(g,`M${y<2?30:13} ${-32+y*32}L${y<2?35:18} ${-27+y*32}L${y<2?43:26} ${-38+y*32}`,"n vg")}},
 sothutu:g=>{R(g,-46,-34,92,68,6);D(g,"M-46 -10H46M-46 12H46","n");R(g,-36,-28,12,12,2,"d");R(g,-36,-5,12,12,2,"d");R(g,-36,16,12,12,2,"k");D(g,"M-14 -22H30M-14 1H30","n");D(g,"M-8 17L12 29M12 17L-8 29","n vg")},
 giaodichk:g=>{D(g,"M-28 -46H-44V46H-28M28 -46H44V46H28","n");R(g,-28,-28,56,20,3,"d");R(g,-28,8,56,20,3,"k");D(g,"M-8 18L-1 25L12 11","n vg")},
 gonlog:g=>{for(let i=0;i<6;i++)R(g,-54+i*18,-40,14,24,2,i==2||i==5?"d":"k");D(g,"M-36 -8L-12 12M36 -8L12 12M0 -8V10","n vg");for(const x of[-18,4])R(g,x,18,14,24,2,"d")},
 khoxa:g=>{D(g,"M-30 24C-52 24 -52 -6 -30 -8C-28 -36 14 -40 20 -14C44 -20 52 22 26 24Z","n");R(g,-20,-6,14,18,2,"d");R(g,0,-6,14,18,2,"d");D(g,"M0 48V32M-7 39L0 32L7 39","n vg")},
 kraft:g=>{for(const[x,y]of[[0,-32],[-34,22],[34,22]])R(g,x-15,y-13,30,26,4,y<0?"d":"k");D(g,"M-9 -16L-26 6M9 -16L26 6M-16 22H16","n vg");D(g,"M-8 -52L-4 -58L0 -53L4 -58L8 -52","n")}})
}})();
