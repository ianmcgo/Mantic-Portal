import json,os,sys,glob
from PIL import Image,ImageDraw,ImageChops
W=os.environ.get('VG_WORK','/tmp/v')+'/'
R=os.path.dirname(os.path.abspath(__file__))+'/../../../'
OUT=R+'images/vanguard/';os.makedirs(OUT,exist_ok=True)
U=json.load(open(R+'src/vanguard/units.json'));M=json.load(open(W+'cutmap.json'))
P={}
for l in open(R+'src/vanguard/pics.txt'):
    if l[0]!='#' and l.strip():
        a=l.rstrip('\n').split('|');P[a[0]]=a[1]
def clear(im):
    im=im.convert('RGBA')
    if im.getextrema()[3][0]<250: return im
    im.thumbnail((700,700))
    rgb=im.convert('RGB');k=(255,0,254)
    b=rgb.getpixel((2,2))
    if min(b)<225 and max(b)>25: return im
    for p in [(0,0),(rgb.width-1,0),(0,rgb.height-1),(rgb.width-1,rgb.height-1),(rgb.width//2,0)]:
        q=rgb.getpixel(p)
        if q!=k and (min(q)>225 or max(q)<14): ImageDraw.floodfill(rgb,p,k,thresh=26 if min(q)>225 else 10)
    d=ImageChops.difference(rgb,Image.new('RGB',rgb.size,k)).convert('L').point(lambda v:255 if v else 0)
    im.putalpha(d);return im
for u in U:
    i=u['id'];s=P.get(i)
    if s and s[0]=='u': continue
    if s:
        t,n=s.split(':')
        if t=='s': im=clear(Image.open(W+'store/%s.img'%n))
        elif t=='k': im=clear(Image.open(R+'images/pannithor/%s.webp'%n))
        else:
            im=Image.open(W+'emb/p%s.png'%n).convert('RGB')
            pg,k=n.split('-');m=W+'emb/p%s-%03d.png'%(pg,int(k)+1)
            if os.path.exists(m):
                a=Image.open(m).convert('L')
                if a.size==im.size: im.putalpha(a)
    else:
        f=W+'cut/%03d.png'%M[i]
        if not os.path.exists(f): print('none',i);continue
        im=Image.open(f).convert('RGBA')
    bb=im.convert('RGBA').getchannel('A').getbbox()
    if bb: im=im.crop(bb)
    im.thumbnail((420,420),Image.LANCZOS)
    im.save(OUT+i+'.webp',quality=82,method=4)
