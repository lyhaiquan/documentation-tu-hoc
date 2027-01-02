/* Bản vẽ bài 6.2 YouTube. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",G="M390 734V806",GM="M456 870H574",MK="M640 806V734",CK="M706 620H824",DV="M130 734V806",DM="M196 870H324",
 KX="M956 620H1074",KX2="M1206 620H1324",XV="M1140 620H1324",DP="M640 484V556",VM="M456 870H574",QV="M640 984V1010",CD="M890 734V806",BD="M1390 556V484",MX="M1324 620H1206",MA="M390 556V484",VT="M456 370H574",VT2="M706 370H824";
return{
CHON:"ma",TOAN:[-15,250,1540,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 an:["nguoidung","Máy của An",0,99,[[0,130,620]],"Người quay video và tải lên.","mọi bài toán","Mô tả chung"],
 web:["maychu","Web server",0,99,[[0,390,620]],"Nhận file, ghi thông tin video, trả trang xem.","mọi bài toán","Mô tả chung"],
 kho:["kho","Kho video",0,99,[[0,890,620]],"Giữ bản gốc và mọi bản đã mã hóa, chia theo khúc.","mọi bài toán","Mô tả chung"],
 xem:["tivi","Người xem",0,99,[[0,1390,620]],"Hàng tỷ máy: điện thoại, TV, máy tính, mạng nhanh và mạng chậm.","mọi bài toán","Mô tả chung"],
 so:["filemuc","Sổ tải lên",3,99,[[0,390,870]],"Với mỗi lần tải lên, nhớ đã nhận tới byte thứ mấy.","1","Google: giao thức tải lên nối lại"],
 ma:["bienhinh","Máy mã hóa",6,99,[[0,640,620]],"Biến bản gốc thành nhiều bản to nhỏ. Mỗi máy làm một khúc vài giây.","2, 3","Google, 2021"],
 dp:["hangdoi","Điều phối",12,99,[[0,640,870]],"Giữ danh sách khúc phải làm. Máy im quá lâu thì giao khúc đó cho máy khác.","3, 4","Cách làm chung"],
 vcu:["chip","Chip VCU",15,99,[[0,640,370]],"Chip chỉ biết nén video. Hiệu quả hơn CPU 20 tới 33 lần.","5","Google, 2021"],
 ds:["danhba","Danh sách",18,99,[[0,890,870]],"Một file nhỏ ghi: có những mức chất lượng nào, khúc nào nằm ở đâu.","6","Chuẩn DASH và HLS"],
 dem:["bodem","Bộ đệm",21,99,[[0,1390,370]],"Số giây video đã có sẵn trong máy. Nhìn vào nó để chọn chất lượng khúc kế tiếp.","7","Netflix, 2014; BOLA, 2016"],
 cdn:["cloud","Cache gần",24,99,[[0,1140,620]],"Máy giữ bản sao ở gần người xem, giữ theo từng khúc.","8","Mô tả chung"],
 vt:["chia","Vitess",27,99,[[0,390,370]],"Lớp giữa web server và MySQL: tìm đúng mảnh, gom kết nối.","9","Vitess"],
 db:["csdl","MySQL",27,99,[[0,130,370]],"Tên video, tên kênh, bình luận. Mỗi mảnh giữ một khoảng, có máy chính và các bản sao.","9","Vitess"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],["M456 620H824",0,5,"d"],["M956 620H1324",0,23,"d"],[G,3,99,"b"],[B,6,99,"d"],[CK,6,99,"d"],["M640 806V734",12,99,"b"],["M640 484V556",15,99,"b"],[CD,18,99,"b"],[BD,21,99,"b"],[KX,24,99,"d"],[KX2,24,99,"d"],[MA,27,99,"b"],["M324 370H196",27,99,"b"]],
LOI:{2:[130,620],5:[1390,620],8:[640,620],11:[640,620],14:[640,620],17:[1390,620],20:[1390,620],23:[890,620],26:[390,620]},
CHAY:(()=>{const AK="M456 620H824",KA="M956 620H1324",DB="M324 370H196",L="M640 806V734",C="M640 484V556";return{
0:[[A,"y",0],[AK,"y",.6],[KA,"g",1.4]],1:[[A,"y",0],[A,"y",.2],[A,"y",.4]],2:[[A,"y",0],[A,"y",.15],[A,"x",.3],[A,"x",1],[A,"x",1.15],[A,"x",1.9],[A,"x",2.05]],3:[[A,"y",0],[G,"c",.5],[A,"y",.8],[G,"c",1.3],[ng(G),"c",1.7],[A,"y",2.1],[AK,"g",2.7]],
4:[[AK,"y",0],[KA,"y",.7]],5:[...nhieu(KA,"x",6,.35)],6:[[B,"y",0],...nhieu(CK,"g",5,.15,.6),[KA,"g",1.8]],7:[[B,"y",0],[CK,"g",2]],8:[[B,"y",0],[B,"x",.5],[B,"x",1],[B,"x",1.5]],9:[...nhieu(B,"y",6,.1),...nhieu(CK,"g",6,.1,.8)],
10:[...nhieu(B,"y",4,.15),...nhieu(CK,"g",3,.15,.7)],11:[...nhieu(B,"y",3,.15),[CK,"g",.6],[CK,"x",.9],[CK,"x",1.3]],12:[...nhieu(L,"c",4,.2),...nhieu(CK,"g",4,.2,.5),[L,"y",1.7],[CK,"g",2.2]],
13:[...nhieu(L,"c",3,.2),...nhieu(CK,"g",3,.2,.5)],14:[...nhieu(B,"x",10,.1),[CK,"g",1]],15:[...nhieu(C,"c",6,.12),...nhieu(B,"y",6,.12),...nhieu(CK,"g",8,.1,.4)],
16:[[KA,"g",0],[KA,"g",.2],[KA,"g",.4]],17:[...nhieu(KA,"x",10,.1)],18:[[CD,"c",0],[KA,"c",.4],[KA,"g",1],[KA,"g",1.5],[KA,"g",2]],
19:[[KA,"g",0],[KA,"g",.5]],20:[[KA,"g",0],[KA,"x",.6],[KA,"x",1.8]],21:[[KA,"g",0],[BD,"c",.6],[KA,"y",.9],[BD,"c",1.5],[KA,"g",1.8],[BD,"c",2.4]],
22:[...nhieu(KA,"g",3,.3)],23:[...nhieu(KA,"x",12,.1)],24:[[KX,"g",0],...nhieu(KX2,"g",8,.12,.5)],25:[[A,"y",0]],26:[...nhieu(A,"x",8,.13)],27:[[MA,"y",0],[DB,"y",.5],[ng(DB),"g",1],[ng(MA),"g",1.5]],
28:[[A,"y",0],[G,"c",.5],[MA,"y",.5],[DB,"y",1],[B,"y",.8],[L,"c",.6],[C,"c",.9],[CK,"g",1.4],[CK,"g",1.6],[CD,"c",2],[KX,"g",2.4],[KX2,"g",3],[KX2,"g",3.2],[BD,"c",3.7]]}})(),
VUNG:[],
KH:{1:[10,440,1010,560],4:[750,440,760,560],6:[510,440,1010,560],12:[510,440,1010,560],15:[510,240,1010,790],25:[10,240,1010,790]},
KYHIEU:[["nguoidung","Máy của người dùng"],["maychu","Web server"],["kho","Kho video"],["tivi","Máy người xem"],["filemuc","Sổ tải lên"],["bienhinh","Máy mã hóa"],["hangdoi","Điều phối"],["chip","Chip chuyên dụng"],["danhba","Danh sách khúc"],["bodem","Bộ đệm"],["cloud","Cache gần"],["chia","Lớp giữa"],["csdl","Database chia mảnh"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoidung:g=>{R(g,-30,-52,60,104,9);R(g,-21,-40,42,70,3,"n");D(g,"M-9 -18L13 -5L-9 8Z");C(g,0,41,4,"d")},
 kho:g=>{D(g,"M-54 -22L0 -52L54 -22V52H-54Z");[[-38,-8],[-10,-8],[18,-8],[-38,20],[-10,20],[18,20]].forEach(([x,y],i)=>R(g,x,y,22,20,3,i%3==1?"k n2":"d"))},
 tivi:g=>{R(g,-54,-44,108,72,6);D(g,"M-12 -24L18 -8L-12 8Z");D(g,"M-26 46H26M0 28V46","n")},
 filemuc:g=>{D(g,"M-38 -50H20L38 -32V50H-38Z");D(g,"M20 -50V-32H38","n");R(g,-26,-14,52,12,3);R(g,-26,-14,34,12,3,"d");D(g,"M-26 16H26M-26 32H10","n vg")},
 bienhinh:g=>{R(g,-54,-20,44,40,5);D(g,"M-38 -9L-22 0L-38 9Z");D(g,"M-4 0H10M4 -7L11 0L4 7","n vg");R(g,18,-46,36,26,3,"d");R(g,18,-12,28,20,3,"d");R(g,18,16,20,15,3,"d");R(g,18,38,13,10,2,"d")},
 hangdoi:g=>{R(g,-54,-30,108,60,6);[-40,-16,8].forEach((x,i)=>R(g,x,-18,18,36,3,i==2?"k n2":"d"));D(g,"M34 -10L44 0L34 10","n vg")},
 chip:g=>{R(g,-34,-34,68,68,6);R(g,-18,-18,36,36,3);D(g,"M-7 -10L11 0L-7 10Z");[-20,0,20].forEach(x=>D(g,`M${x} -34V-50M${x} 34V50M-34 ${x}H-50M34 ${x}H50`,"n vg"))},
 danhba:g=>{R(g,-44,-50,88,100,7);[-30,-6,18].forEach((y,i)=>{[0,1,2].forEach(j=>R(g,-32+j*23,y,17,12+(i==0?3:0),2,j==i?"k n2":"d"))})},
 bodem:g=>{R(g,-54,-20,108,40,6);R(g,-46,-12,58,24,3,"d");D(g,"M12 -32V32","n");D(g,"M26 0H42","n vg");D(g,"M-46 36H46","n")},
 cloud:g=>{D(g,"M-34 32A22 22 0 0 1 -38 -10A26 26 0 0 1 8 -32A22 22 0 0 1 42 -6A20 20 0 0 1 38 32Z");[-22,-2,18].forEach((x,i)=>R(g,x-7,-6,14,24,2,i==1?"k n2":"d"))},
 chia:g=>{C(g,0,0,40);D(g,"M-24 0H-6M-6 0L16 -20M-6 0H18M-6 0L16 20","n vg");[[18,-20],[22,0],[18,20]].forEach(([x,y])=>C(g,x,y,5,"d"))},
 csdl:g=>{[-34,0,34].forEach((x,i)=>{D(g,`M${x-15} -34V32A15 7 0 0 0 ${x+15} 32V-34`);el("ellipse",{cx:x,cy:-34,rx:15,ry:7,class:i==1?"d":"k"},g);D(g,`M${x-15} -6A15 7 0 0 0 ${x+15} -6`,"n")})}})
}})();
