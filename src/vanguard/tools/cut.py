import os
W=os.environ.get('VG_WORK','/tmp/v')+'/'
import json,re,os,unicodedata
import pypdfium2 as pdfium, pypdfium2.raw as r
from PIL import Image
raw=json.load(open(W+'raw.json'))['u']
frame={(455,334),(206,196),(393,80),(230,71),(438,33),(59,59),(437,92),(444,40),(27,31),(2024,1576),(444,42),(62,53),(487,125),(510,125),(1666,140),(439,36),(270,70),(192,64),(55,152),(17,29),(20,27),(437,89),(437,90),(437,88),(437,72),(437,107),(437,70)}
pdf=pdfium.PdfDocument(W+'warbands.pdf')
os.makedirs(W+'cut',exist_ok=True)
S=150/72
def leaf(objs):
    return objs
stats=[]
for n in range(4,50):
    pg=pdf[n-1]; H=pg.get_height()
    objs=[]
    for o in pg.get_objects(max_depth=6):
        if o.type==r.FPDF_PAGEOBJ_IMAGE:
            sz=o.get_px_size()
            if tuple(sz) in frame or sz[0]>400: continue
            objs.append(o)
    us=[(i,u) for i,u in enumerate(raw) if u['page']==n]
    items=[]
    for o in objs:
        l,b,R,t=o.get_bounds(); items.append((o,l,H-t,R,H-b))
    for i,u in us:
        x0,y0,x1,y1=u['box']
        # pdfplumber box coords include cropbox offset?
        mine=[it for it in items if x0-16<it[1]<x0+100 and y0-14<it[2]<y0+100 and it[3]-it[1]<140 and it[4]-it[2]<110]
        if not mine: stats.append((n,u['head'],'none'));continue
        a=min(m[1] for m in mine);b=min(m[2] for m in mine);c=max(m[3] for m in mine);d=max(m[4] for m in mine)
        cv=Image.new('RGBA',(round((c-a)*S)+1,round((d-b)*S)+1))
        for o,l,t,R,B in mine:
            im=o.get_bitmap(render=True,scale_to_original=True).to_pil().convert('RGBA')
            w,h=round((R-l)*S),round((B-t)*S)
            if im.size!=(w,h): im=im.resize((w,h),Image.LANCZOS)
            cv.alpha_composite(im,(round((l-a)*S),round((t-b)*S)))
        bb=cv.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
        if bb: cv=cv.crop(bb)
        cv.save(fW+'cut/{i:03d}.png'); stats.append((i,len(mine),cv.size))
print([s for s in stats if s[-1]=='none'] ,len(stats))
