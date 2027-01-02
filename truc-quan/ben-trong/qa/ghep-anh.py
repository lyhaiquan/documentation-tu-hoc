"""Ghép ảnh do chup.sh chụp thành vài tấm lớn: python qa/ghep-anh.py <thư_mục_ảnh>"""
import sys,glob,re,os
from PIL import Image
S=sys.argv[1]
for m,cot,tl,moi in[('1440-860-toi',3,.42,15),('1440-860-sang',5,.26,30),('390-844-sang',10,.5,30),('390-844-toi',10,.5,30)]:
    F=sorted(glob.glob(f'{S}/{m}/*.png'),key=lambda f:[int(x) for x in re.findall(r'\d+',os.path.basename(f))])
    for k in range(0,len(F),moi):
        I=[Image.open(f).convert('RGB') for f in F[k:k+moi]];w,h=int(I[0].width*tl),int(I[0].height*tl)
        t=Image.new('RGB',(w*cot,h*-(-len(I)//cot)))
        for i,x in enumerate(I):t.paste(x.resize((w,h),Image.LANCZOS),(i%cot*w,i//cot*h))
        t.save(f'{S}/ghep-{m}-{k//moi}.png');print(m,k//moi,t.size)
