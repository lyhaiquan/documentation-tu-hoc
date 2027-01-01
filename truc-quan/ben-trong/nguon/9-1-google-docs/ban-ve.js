/* Bản vẽ bài 9.1 Google Docs. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",AS="M456 620H574",MI="M390 806V734",
 RI="M130 484V556",OT="M390 484V556",SO="M640 484V556",GT="M130 806V734",HT="M824 370H706",CU="M824 620H706",CT="M574 870H456",NH="M890 806V734";
return{
CHON:"may",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["nguoi","Lan",0,99,[[0,130,620]],"Đang gõ ở đầu câu.","mọi bài toán","Mô tả chung"],
 may:["maychu","Máy chủ",0,99,[[0,390,620]],"Nhận mọi lần sửa, xếp vào một hàng, gửi lại cho mọi người.","mọi bài toán","Google, 2010"],
 minh:["nguoihai","Minh",0,99,[[0,390,870]],"Đang gõ trong cùng câu đó, ở một thành phố khác.","mọi bài toán","Mô tả chung"],
 file:["tru","File chung",0,5,[[0,640,620]]],
 ky:["nhatky","Nhật ký sửa",6,99,[[0,640,620]],"Tài liệu là danh sách mọi lần sửa, từ dòng đầu tiên tới giờ.","2","Google, 2010"],
 rieng:["banrieng","Bản riêng",3,99,[[0,130,370]],"Mỗi người có một bản trong máy mình, sửa thoải mái.","1","Mô tả chung"],
 ot:["dich","Biến đổi",9,99,[[0,390,370]],"Dời vị trí của lần sửa tới sau, cho khớp với những gì đã xảy ra trước nó.","3","Google, 2010"],
 so:["danhso","Đánh số",12,99,[[0,640,370]],"Mọi lần sửa có một số thứ tự, do đúng một nơi phát ra.","4","Google, 2010"],
 go:["gotruoc","Gõ trước",15,99,[[0,130,870]],"Chữ hiện ngay. Mỗi lúc chỉ một gói đang bay, phần gõ thêm thì chờ.","5","Google, 2010"],
 ht:["hoantac","Hoàn tác",18,99,[[0,890,370]],"Chỉ đảo ngược việc của mình, không đụng việc của người khác.","6","Mô hình"],
 chup:["anhchup","Ảnh chụp",21,99,[[0,890,620]],"Lâu lâu chụp lại cả tài liệu, để khỏi phát lại từ dòng đầu.","7","Đo thật"],
 contro:["contro","Con trỏ",24,99,[[0,640,870]],"Con trỏ của người khác đi đường riêng, không ghi vào nhật ký.","8","Mô hình"],
 nhanh:["nhanh","Gộp nhánh",27,99,[[0,890,870]],"Viết không mạng cả tuần rồi mới gộp lại.","9","Gentle và Kleppmann, 2024"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[AS,0,99,"d"],[MI,0,99,"d"],[RI,3,99,"b"],[OT,9,99,"b"],[SO,12,99,"b"],[GT,15,99,"b"],[HT,18,99,"b"],[CU,21,99,"b"],[CT,24,99,"b"],[NH,27,99,"b"]],
LOI:{2:[390,870],5:[640,620],8:[390,620],11:[390,870],14:[130,620],17:[390,870],20:[640,620],23:[390,620],26:[390,620]},
CHAY:{0:[[K,"g",0],[MI,"c",.2],[AS,"g",.7],[ng(K),"c",1.3],[ng(MI),"g",1.3]],1:[[K,"g",0],[AS,"g",.6]],2:[[MI,"x",0],[ng(MI),"x",.7],[MI,"x",1.5]],3:[[RI,"g",0],[K,"g",.6],[MI,"c",.6],[AS,"g",1.2]],
4:[[K,"g",0],[AS,"g",.5],[MI,"c",.4],[AS,"c",1]],5:[[K,"x",0],[MI,"x",0],[AS,"x",.6],[AS,"x",.7]],6:[[K,"g",0],[AS,"g",.5],[MI,"c",.3],[AS,"c",.9]],7:[[K,"g",0],[ng(MI),"g",.6]],8:[[MI,"x",0],[ng(K),"x",.6]],9:[[MI,"c",0],[OT,"g",.5],[ng(K),"c",1.1],[AS,"c",1.1]],
10:[[K,"g",0],[ng(MI),"g",.5],[MI,"c",.1],[ng(K),"c",.6]],11:[[ng(MI),"x",0],[ng(MI),"x",.2],[ng(MI),"x",.3]],12:[[K,"g",0],[MI,"c",.1],[SO,"y",.7],[AS,"g",.8],[AS,"c",1.1],[ng(K),"c",1.5],[ng(MI),"g",1.5]],13:[[K,"g",0],[ng(K),"g",1]],14:[[K,"x",0],[ng(K),"x",1.3]],15:[[GT,"g",0],[GT,"g",.2],[GT,"g",.4],[K,"g",.6],[ng(K),"g",1.5]],
16:[[K,"g",0],[AS,"g",.5]],17:[[K,"x",0],[ng(MI),"x",.6]],18:[[HT,"c",0],[K,"g",.4],[AS,"g",.9],[ng(MI),"g",1]],19:[[ng(AS),"g",0],[ng(K),"g",.6]],20:[...nhieu(ng(AS),"x",9,.12)],21:[[CU,"g",0],[ng(AS),"g",.7],[ng(K),"g",1.3]],
22:[...nhieu(K,"c",4,.3),...nhieu(ng(MI),"c",4,.3,.4)],23:[...nhieu(K,"x",8,.1),...nhieu(ng(MI),"x",8,.1,.3),...nhieu(AS,"x",6,.12,.4)],24:[[CT,"c",0],[CT,"c",.6],[CT,"c",1.2],[K,"g",.3],[AS,"g",.8]],25:[[MI,"c",0],[MI,"c",.15],[MI,"c",.3]],26:[...nhieu(MI,"x",9,.1),[OT,"x",.6]],27:[[NH,"c",0],[CU,"g",.6],[ng(AS),"g",1.1],[ng(MI),"g",1.7]],
28:[[GT,"g",0],[K,"g",.3],[MI,"c",.2],[OT,"c",.7],[SO,"y",.9],[AS,"g",1],[AS,"c",1.3],[ng(K),"c",1.6],[ng(MI),"g",1.6],[CT,"c",.5],[HT,"c",.3],[CU,"g",1.8],[NH,"c",1.1],[RI,"g",.1]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","Lan"],["nguoihai","Minh"],["maychu","Máy chủ"],["tru","File chung"],["banrieng","Bản riêng"],["nhatky","Nhật ký sửa"],["dich","Biến đổi"],["danhso","Đánh số"],["gotruoc","Gõ trước"],["hoantac","Hoàn tác"],["anhchup","Ảnh chụp"],["contro","Con trỏ"],["nhanh","Gộp nhánh"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{C(g,0,-20,18);D(g,"M-36 46C-34 12 34 12 36 46Z");D(g,"M14 -2L34 -22L42 -14L22 6L12 8Z","d")},
 nguoihai:g=>{C(g,0,-20,18);D(g,"M-36 46C-34 12 34 12 36 46Z");D(g,"M-14 -2L-34 -22L-42 -14L-22 6L-12 8Z","d")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 tru:g=>tru(g,0,0,100,108,14),
 banrieng:g=>{R(g,-16,-48,54,70,5);R(g,-38,-28,54,74,5);D(g,"M-28 -12H4M-28 4H6M-28 20H-6","n");D(g,"M-28 34H0","n vg")},
 nhatky:g=>{R(g,-36,-50,72,100,5);[-34,-16,2,20].forEach((y,i)=>{C(g,-24,y,4,"d");D(g,`M-14 ${y}H${i%2?14:24}`,i==2?"n vg":"n")});D(g,"M-24 38H24","n vg")},
 dich:g=>{D(g,"M-46 -26H46M-46 26H46","n");R(g,-34,-36,16,20,3,"d");R(g,10,16,16,20,3,"d");D(g,"M-26 -12C-26 6 18 -6 18 12M10 4L18 13L26 4","n vg")},
 danhso:g=>{[-34,0,34].forEach((y,i)=>{C(g,-34,y,11,i==0?"d":"k");D(g,`M-12 ${y}H44`,i==1?"n vg":"n")});D(g,"M-34 -22V-12M-34 12V22","n")},
 gotruoc:g=>{R(g,-52,-16,104,56,7);[-40,-22,-4,14,32].forEach((x,i)=>R(g,x-2,-6,12,12,2,i==2?"d":"k"));R(g,-26,16,52,12,2);D(g,"M-4 -24V-44M-12 -36L-4 -46L4 -36","n vg")},
 hoantac:g=>{D(g,"M-34 -10H14C52 -10 52 40 14 40H-20","n");D(g,"M-14 -32L-38 -10L-14 12","n vg")},
 anhchup:g=>{R(g,-48,-24,96,66,7);D(g,"M-20 -24L-12 -40H12L20 -24","n");C(g,0,9,20);C(g,0,9,9,"d");D(g,"M32 -12H40","n vg")},
 contro:g=>{D(g,"M-30 -44V24L-14 10L-4 34L8 28L-2 6H20Z");D(g,"M36 -14V44M28 -14H44M28 44H44","n vg")},
 nhanh:g=>{D(g,"M-46 30H-26C-6 30 -8 -26 14 -26H20C38 -26 30 30 50 30M-26 30H46","n");C(g,-44,30,8,"d");C(g,14,-26,8,"d");C(g,2,30,7);C(g,44,30,8,"d");D(g,"M-10 -44H-34M-34 -44L-26 -52M-34 -44L-26 -36","n vg")}})
}})();
