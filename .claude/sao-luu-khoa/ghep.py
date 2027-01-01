# ghep.py <p-b>: ghép nửa trái (cảnh đã đứng yên) của các chế độ thành S/anh/xem-<p-b>-1.jpg, -2.jpg
import sys,glob
from PIL import Image
S='D:/Temp/claude/s/808512082245/scratchpad/anh/'
i=sys.argv[1]; fs=sorted(glob.glob(S+i+'-*-che-do-*.jpg'))
ims=[Image.open(f) for f in fs]; ims=[m.crop((0,0,m.width//2,m.height)) for m in ims]
for k in range(0,len(ims),2):
    p=ims[k:k+2]; W=sum(m.width for m in p)+10; H=max(m.height for m in p)
    o=Image.new('RGB',(W,H),(255,255,255)); x=0
    for m in p: o.paste(m,(x,0)); x+=m.width+10
    o.save(f'{S}xem-{i}-{k//2+1}.jpg',quality=88)
