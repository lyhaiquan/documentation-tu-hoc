/* Bản vẽ bài 2.3 RocksDB. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",NK="M390 734V806",ML="M640 484V556",BL="M824 370H706",TG="M890 734V806",BM="M390 484V556",PH="M130 484V556",GT="M640 734V806";
return{
CHON:"ram",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["ungdung","App",0,99,[[0,130,620]],"Chương trình của bạn. RocksDB là thư viện nằm ngay trong nó, không phải một máy chủ.","mọi bài toán","Tài liệu RocksDB"],
 trang:["trangsua","File chia trang",0,2,[[0,390,620]]],
 ram:["bangram","Bảng trong RAM",3,99,[[0,390,620]],"Gom các lần ghi, luôn giữ theo thứ tự khóa.","1","Tài liệu RocksDB"],
 sst:["filexep","File đã sắp",3,99,[[0,640,620]],"Viết một mạch rồi không bao giờ sửa. Tên thật là SST.","1","Tài liệu RocksDB"],
 nhat:["nhatky","Nhật ký",6,99,[[0,390,870]],"Chép lại từng lần ghi, để RAM mất thì làm lại.","2","Tài liệu RocksDB"],
 muc:["mucluc","Mục lục",9,99,[[0,640,370]],"Mỗi khối 4 KB một dòng: khóa đầu và chỗ nằm.","3","Tài liệu RocksDB"],
 bloom:["bloom","Bloom",12,99,[[0,890,370]],"Nói chắc được câu \"không có ở đây\" mà khỏi đọc đĩa.","4","Tài liệu RocksDB"],
 gop:["gop","Gộp file",15,99,[[0,890,620]],"Trộn nhiều file thành một, chỉ giữ bản mới nhất.","5","Tài liệu RocksDB"],
 tang:["tang","Các tầng",18,99,[[0,890,870]],"Tầng dưới to gấp mười tầng trên. Mỗi lần chỉ gộp một góc.","6","Tài liệu RocksDB"],
 bia:["biamo","Bia mộ",21,99,[[0,390,370]],"Xóa là ghi thêm một dòng \"khóa này đã chết\".","7","Tài liệu RocksDB, sách Petrov"],
 phanh:["phanh","Phanh ghi",24,99,[[0,130,370]],"Dọn không kịp thì bắt người ghi chậm lại.","8","Tài liệu RocksDB"],
 giatri:["hopto","File giá trị",27,99,[[0,640,870]],"Giá trị to để riêng, trong cây chỉ còn địa chỉ.","9","Tài liệu RocksDB, sách Petrov"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,3,99,"d"],[NK,6,99,"d"],[ML,9,99,"b"],[BL,12,99,"b"],[C,15,99,"d"],[TG,18,99,"d"],[BM,21,99,"b"],[PH,24,99,"b"],[GT,27,99,"d"]],
LOI:{2:[390,620],5:[390,620],8:[640,620],11:[640,620],14:[640,620],17:[890,620],20:[640,620],23:[640,620],26:[890,620]},
CHAY:{0:nhieu(A,"g",4,.3),1:[[A,"g",0],[A,"g",.7],[A,"g",1.4]],2:nhieu(A,"x",9,.16),3:[...nhieu(A,"g",6,.12),[B,"g",1,2]],
4:nhieu(A,"g",5,.2),5:[...nhieu(A,"x",6,.2)],6:[[A,"g",0],[NK,"y",.4],[A,"g",.6],[NK,"y",1],[A,"g",1.2],[NK,"y",1.6]],
7:[[A,"c",0],[B,"c",.5],[ng(B),"g",1],[ng(A),"g",1.5]],8:[[A,"c",0],[B,"c",.4],...nhieu(ng(B),"x",8,.12,.8)],9:[[A,"c",0],[ML,"y",.4],[B,"c",.5],[ng(B),"g",1],[ng(A),"g",1.4]],
10:[[A,"c",0],[B,"c",.5],[ng(B),"g",1]],11:[[A,"c",0],...nhieu(B,"c",5,.15,.4),...nhieu(ng(B),"x",5,.15,.8)],12:[[BL,"y",0],[ML,"y",.5],[A,"c",.2],[B,"c",.7],[ng(B),"g",1.2]],
13:[...nhieu(A,"g",4,.2),[B,"g",.8,2],[B,"g",1.5,2]],14:nhieu(B,"x",7,.2),15:[[C,"y",0],[C,"y",.3],[C,"y",.6],[ng(C),"g",1.3,2]],
16:[[C,"y",0],[ng(C),"g",.8,2]],17:[...nhieu(C,"x",7,.12),...nhieu(ng(C),"x",7,.12,.5)],18:[[C,"y",0],[TG,"g",.6],[C,"y",1],[TG,"g",1.6]],
19:[[A,"g",0],[B,"g",.6]],20:[[A,"c",0],[B,"c",.4],[ng(B),"x",.9],[ng(A),"x",1.4]],21:[[BM,"y",0],[A,"g",.2],[B,"y",.7],[C,"y",1.2],[TG,"y",1.7]],
22:[...nhieu(A,"g",6,.15),[B,"g",.8,2],[C,"g",1.3]],23:[...nhieu(A,"x",8,.1),...nhieu(B,"x",7,.14,.4)],24:[[PH,"y",0],[A,"g",.2],[PH,"y",.8],[A,"g",1],[B,"g",.7],[C,"g",1.2],[TG,"g",1.6]],
25:[[A,"g",0,2],[B,"g",.5,2],[C,"g",1,2]],26:[...nhieu(C,"x",6,.14,0,2),...nhieu(TG,"x",6,.14,.4,2)],27:[[A,"g",0,2],[GT,"g",.6,2],[B,"g",.5],[C,"g",1],[TG,"g",1.4]],
28:[[PH,"y",0],...nhieu(A,"g",4,.1,.2),[NK,"y",.6],[BM,"y",.6],[B,"g",.9],[BL,"y",.9],[ML,"y",1.2],[C,"g",1.3],[GT,"g",1.3,2],[TG,"g",1.7]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["ungdung","App"],["trangsua","File chia trang"],["bangram","Bảng trong RAM"],["filexep","File đã sắp"],["nhatky","Nhật ký"],["mucluc","Mục lục"],["bloom","Bộ lọc Bloom"],["gop","Gộp file"],["tang","Các tầng"],["biamo","Bia mộ"],["phanh","Phanh ghi"],["hopto","File giá trị"]],
hinh:({el,C,D,R,tru,luc})=>({
 ungdung:g=>{R(g,-50,-38,100,76,6);D(g,"M-50 -20H50","n");D(g,"M-30 -4L-16 8L-30 20M-6 22H22","n vg");C(g,-40,-29,3,"d")},
 trangsua:g=>{R(g,-46,-46,92,92,5);for(let y=0;y<4;y++)for(let x=0;x<4;x++)R(g,-39+x*20,-39+y*20,16,16,2,(x*3+y*5)%7==1?"d":"k")},
 bangram:g=>{R(g,-52,-34,104,56,5);for(let x=0;x<4;x++)R(g,-44+x*23,-25,18,38,2,x%2?"d":"k");D(g,"M-38 22V36M-19 22V36M0 22V36M19 22V36M38 22V36","n")},
 filexep:g=>{for(const[x,y]of[[-30,-44],[-38,-34],[-46,-24]])R(g,x,y,76,66,5,"k");for(let y=0;y<4;y++)D(g,`M-36 ${-12+y*14}H${-16+y*12}`,y%2?"n vg":"n")},
 nhatky:g=>{R(g,-38,-46,76,92,5);D(g,"M-24 -28H24M-24 -12H24M-24 4H10","n");D(g,"M-24 20H-4M6 30L26 10L32 16L12 36L4 38Z","n vg")},
 mucluc:g=>{R(g,-46,-42,92,84,5);for(let y=0;y<4;y++){R(g,-36,-32+y*18,14,11,2,"d");D(g,`M-14 ${-26+y*18}H22M28 ${-26+y*18}H36`,"n")}},
 bloom:g=>{D(g,"M-50 -38H50L16 4V40L-16 26V4Z","n");for(let x=0;x<5;x++)R(g,-34+x*14,-30,10,12,2,x%2?"d":"k");D(g,"M-10 -6H10","n vg")},
 gop:g=>{for(const y of[-44,-12,20])R(g,-54,y,34,24,3,"k");D(g,"M-16 -32L8 -6M-16 0H8M-16 32L8 6M0 -7L9 0L0 7","n vg");R(g,16,-28,38,56,4,"d")},
 tang:g=>{R(g,-16,-46,32,18,3,"d");R(g,-32,-22,64,20,3,"k");R(g,-54,4,108,38,4,"k");D(g,"M-32 -12H32M-40 16H40M-40 28H24","n")},
 biamo:g=>{D(g,"M-30 40V-14C-30 -50 30 -50 30 -14V40Z","n");D(g,"M-46 40H46","n");D(g,"M-14 -14L14 14M14 -14L-14 14","n vg")},
 phanh:g=>{C(g,0,0,42);C(g,0,0,12,"d");D(g,"M-30 -30A42 42 0 0 1 30 -30","n vg");D(g,"M0 -12V-34M10 7L28 18M-10 7L-28 18","n")},
 hopto:g=>{D(g,"M-46 -24L0 -44L46 -24V26L0 46L-46 26Z","n");D(g,"M-46 -24L0 -4L46 -24M0 -4V46","n");D(g,"M-23 -34L23 -14V4","n vg")}})
}})();
