/* Bản vẽ bài 2.6 Amazon S3. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",ML="M390 806V734",MX="M640 484V556",GP="M130 484V556",TT="M196 870H324",NC="M390 484V556",QC="M890 484V556",VN="M890 806V734",KL="M640 734V806";
return{
CHON:"manh",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["appgui","App",0,99,[[0,130,620]],"Gửi lên một file kèm một cái tên, sau này đưa tên ra lấy lại.","mọi bài toán","Tài liệu S3"],
 cong:["congs3","Cửa vào",0,99,[[0,390,620]],"Nhận lệnh qua HTTP, kiểm quyền, rồi điều các phần phía sau.","mọi bài toán","Mô tả chung"],
 may:["maychufile","Máy chủ file",0,2,[[0,640,620]]],
 muc:["mucluc","Mục lục",3,99,[[0,390,870]],"Tên nào thì các mảnh nằm ở đâu. Tách hẳn khỏi dữ liệu.","1","Tài liệu S3, bài của Warfield"],
 dan:["danodia","Dàn ổ đĩa",3,99,[[0,640,620]],"Phần lớn là ổ quay. Từng cái thì chậm, cả dàn thì rất nhanh.","1","Bài của Warfield, qua trích đoạn"],
 manh:["catmanh","Cắt mảnh",6,99,[[0,640,370]],"Chín mảnh, còn năm mảnh bất kỳ là dựng lại được.","2","Tự làm, con số 5 và 4 qua trích đoạn"],
 rai:["rairac","Rải mảnh",9,99,[[0,890,620]],"Mỗi file nằm trên một nhóm ổ khác nhau, chọn gần như ngẫu nhiên.","3","Bài của Warfield, qua trích đoạn"],
 goi:["guigoi","Gửi từng gói",12,99,[[0,130,370]],"File to thì cắt gói, gửi song song, gói nào hỏng gửi lại gói đó.","4","Tài liệu S3"],
 tach:["tachmuc","Tách mục lục",15,99,[[0,130,870]],"Đoạn tên nào đông thì cắt đôi, mỗi nửa một máy.","5","Tài liệu S3"],
 chung:["nhanchung","Nhân chứng",18,99,[[0,390,370]],"Chỉ nhớ: tên này vừa đổi tới bản thứ mấy.","6","Mình nhớ từ bài của Werner Vogels"],
 quet:["quetchua","Quét và chữa",21,99,[[0,890,370]],"Đọc lại mọi mảnh, mãi mãi. Mảnh nào sai thì dựng lại.","7","Tài liệu S3"],
 noi:["vietnoi","Chỉ viết nối",24,99,[[0,890,870]],"Trên từng ổ: không sửa chỗ cũ, chỉ viết tiếp vào cuối.","8","ShardStore, qua trích đoạn"],
 lanh:["kholanh","Kho lạnh",27,99,[[0,640,870]],"Thứ không ai đụng tới thì dời sang chỗ rẻ.","9","Tài liệu S3"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[ML,3,99,"b"],[MX,6,99,"b"],[C,9,99,"d"],[GP,12,99,"b"],[TT,15,99,"b"],[NC,18,99,"b"],[QC,21,99,"b"],[VN,24,99,"b"],[KL,27,99,"d"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[130,620],14:[390,870],17:[390,620],20:[890,620],23:[890,620],26:[640,620]},
CHAY:{0:[[A,"g",0],[B,"g",.5],[A,"g",.9],[B,"g",1.4]],1:[[A,"g",0],[B,"g",.5],[A,"g",.7],[B,"g",1.2]],2:nhieu(B,"x",9,.15),3:[[A,"g",0],[ML,"y",.5],...nhieu(B,"g",4,.15,.8)],
4:[[A,"g",0],...nhieu(B,"g",3,.15,.5)],5:[[A,"g",0],...nhieu(B,"x",9,.1,.4)],6:[[MX,"y",0],[A,"g",.1],[B,"g",.6],[MX,"y",.7]],
7:[...nhieu(A,"g",3,.3),...nhieu(B,"g",3,.3,.5)],8:[...nhieu(A,"c",7,.1),...nhieu(B,"x",10,.1,.3)],9:[[A,"c",0],[B,"c",.5],...nhieu(C,"g",9,.07,1)],
10:[[A,"g",0,2],[B,"g",.7,2]],11:[[A,"g",0,2],[A,"x",.8,2],[A,"g",1.2,2]],12:[[GP,"y",0],...nhieu(A,"g",8,.1,.2),...nhieu(B,"g",6,.12,.7)],
13:[[A,"c",0],[ML,"y",.5],[B,"g",.9]],14:[...nhieu(A,"g",9,.08),...nhieu(ML,"x",8,.12,.4)],15:[[TT,"y",0],[TT,"y",.5],...nhieu(A,"g",5,.12),...nhieu(ML,"y",5,.15,.5),[B,"g",1.2]],
16:[[A,"g",0],[ML,"y",.5],[B,"g",.7]],17:[[A,"g",0],[ML,"y",.4],[A,"c",.9],[ng(A),"x",1.5]],18:[[NC,"y",0],[A,"c",.1],[NC,"y",.7],[ng(A),"g",1.2]],
19:[[C,"g",0],[C,"g",.5]],20:[...nhieu(ng(C),"x",6,.15),[ng(B),"x",.9],[ng(A),"x",1.4]],21:[[QC,"y",0],[QC,"y",.5],[ng(C),"c",.7],[MX,"y",1],[C,"g",1.4]],
22:[...nhieu(C,"g",4,.3)],23:[...nhieu(C,"g",3,.2),[C,"x",.8],[C,"x",1]],24:[[VN,"y",0],[VN,"y",.5],...nhieu(C,"g",5,.2,.2)],
25:[...nhieu(B,"g",4,.3),[C,"g",.8]],26:nhieu(B,"x",7,.2),27:[[KL,"g",0],[KL,"g",.4],[KL,"g",.8]],
28:[[GP,"y",0],...nhieu(A,"g",4,.08,.2),[NC,"y",.5],[TT,"y",.4],[ML,"y",.7],...nhieu(B,"g",3,.1,.9),[MX,"y",1],...nhieu(C,"g",5,.07,1.3),[QC,"y",1.3],[VN,"y",1.4],[KL,"g",1.6]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["appgui","App"],["congs3","Cửa vào"],["maychufile","Máy chủ file"],["mucluc","Mục lục"],["danodia","Dàn ổ đĩa"],["catmanh","Cắt mảnh"],["rairac","Rải mảnh"],["guigoi","Gửi từng gói"],["tachmuc","Tách mục lục"],["nhanchung","Nhân chứng"],["quetchua","Quét và chữa"],["vietnoi","Chỉ viết nối"],["kholanh","Kho lạnh"]],
hinh:({el,C,D,R,tru,luc})=>({
 appgui:g=>{R(g,-50,-38,100,76,6);D(g,"M-50 -20H50","n");D(g,"M0 26V-6M-12 6L0 -6L12 6","n vg");C(g,-40,-29,3,"d")},
 congs3:g=>{D(g,"M0 -46L42 0L0 46L-42 0Z","n");D(g,"M-20 0H18M8 -10L18 0L8 10","n vg");C(g,0,-28,4,"d");C(g,0,28,4,"d")},
 maychufile:g=>{R(g,-36,-48,72,96,6);for(let y=0;y<3;y++){R(g,-26,-38+y*28,52,20,3,y==0?"d":"k");C(g,16,-28+y*28,3,"k")}D(g,"M-18 34H0","n vg")},
 mucluc:g=>{R(g,-46,-42,92,84,5);for(let y=0;y<4;y++){R(g,-36,-32+y*18,14,11,2,"d");D(g,`M-14 ${-26+y*18}H22M28 ${-26+y*18}H36`,"n")}},
 danodia:g=>{for(const[x,y]of[[-34,-26],[0,-26],[34,-26],[-34,18],[0,18],[34,18]]){C(g,x,y,16);C(g,x,y,5,(x+y)%8==0?"d":"k")}D(g,"M-34 -26L-24 -34M0 18L10 10","n vg")},
 catmanh:g=>{R(g,-50,-44,100,26,4,"d");for(let i=0;i<5;i++)R(g,-50+i*21,10,16,30,2,i<3?"d":"k");D(g,"M-30 -12L-38 4M0 -12V4M30 -12L38 4","n vg")},
 rairac:g=>{C(g,0,0,9,"d");for(let i=0;i<8;i++){const a=i*45*Math.PI/180,x=Math.round(40*Math.cos(a)),y=Math.round(40*Math.sin(a));R(g,x-7,y-7,14,14,3,i%3==0?"d":"k");D(g,`M${Math.round(x*.34)} ${Math.round(y*.34)}L${Math.round(x*.7)} ${Math.round(y*.7)}`,i%2?"n":"n vg")}},
 guigoi:g=>{for(let y=0;y<3;y++){R(g,-50,-40+y*30,30,20,3,y==1?"d":"k");D(g,`M-12 ${-30+y*30}H42M32 ${-38+y*30}L42 ${-30+y*30}L32 ${-22+y*30}`,y==1?"n":"n vg")}},
 tachmuc:g=>{R(g,-52,-30,34,60,4);D(g,"M-44 -18H-26M-44 -6H-26M-44 6H-26M-44 18H-26","n");for(const y of[-44,8]){R(g,18,y,34,36,4,y<0?"d":"k");D(g,`M26 ${y+12}H44M26 ${y+24}H44`,"n")}D(g,"M-12 -4L12 -24M-12 4L12 24","n vg")},
 nhanchung:g=>{D(g,"M-50 0C-28 -34 28 -34 50 0C28 34 -28 34 -50 0Z","n");C(g,0,0,15);C(g,0,0,6,"d");D(g,"M-30 -38L-24 -30M0 -44V-34M30 -38L24 -30","n vg")},
 quetchua:g=>{C(g,-8,-8,30);D(g,"M14 14L40 40","n");D(g,"M-22 -8L-12 3L8 -18","n vg");C(g,40,40,4,"d")},
 vietnoi:g=>{R(g,-54,-18,108,36,4);for(let x=0;x<3;x++)R(g,-48+x*22,-12,18,24,2,x%2?"d":"k");D(g,"M20 0H44M34 -9L44 0L34 9","n vg");D(g,"M-54 30H54","n")},
 kholanh:g=>{D(g,"M0 -44V44M-38 -22L38 22M-38 22L38 -22","n");D(g,"M-10 -38L0 -28L10 -38M-10 38L0 28L10 38M-38 -10L-25 -14L-28 -28M38 10L25 14L28 28M-28 28L-25 14L-38 10M28 -28L25 -14L38 -10","n vg");C(g,0,0,7,"d")}})
}})();
