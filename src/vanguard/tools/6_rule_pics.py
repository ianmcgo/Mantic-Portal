import subprocess,os
from PIL import Image,ImageChops
from concurrent.futures import ThreadPoolExecutor
R='/home/user/mantic-portal/';O=R+'images/vanguard/rules/';os.makedirs(O,exist_ok=True)
for i,a in (('tkin-shadow',57009),('rhordia-house-guard',58004)):
    p,n=divmod(a,1000);im=Image.open('/tmp/v/emb/p%d-%03d.png'%(p,n)).convert('RGB');m=Image.open('/tmp/v/emb/p%d-%03d.png'%(p,n+1)).convert('L')
    bg=Image.new('RGB',im.size,(238,224,196));bg.paste(im,(0,0),m);bg.thumbnail((420,420));bg.save(R+'images/vanguard/%s.webp'%i,quality=82)
B={'art-orc':(10,.08,.075,.94,.93),'art-goblin':(19,.08,.075,.905,.41),'battle':(28,.08,.075,.94,.93),'diorama':(32,.08,.075,.94,.93),'art-dwarf':(35,.08,.075,.905,.43),'castle':(38,.08,.41,.94,.93),
'engage-obstacle':(14,.08,.66,.94,.93),'turning':(18,.53,.39,.93,.75),'align':(19,.08,.57,.49,.93),'falling':(20,.08,.07,.49,.31),'jump':(20,.53,.67,.94,.93),'arcs':(21,.08,.31,.49,.55),'los':(22,.08,.36,.94,.84),'breath':(33,.53,.565,.79,.8),
'deploy':(39,.1,.425,.44,.685),'supply':(40,.53,.21,.94,.51),'baggage':(41,.53,.405,.885,.65),
'photo-table':(9,.535,.08,.885,.43),'photo-shoot':(23,.08,.655,.895,.92),'photo-clear':(24,.08,.58,.94,.93),'photo-retaliate':(27,.53,.245,.885,.59),'photo-wall':(30,.535,.14,.92,.41),'photo-hedge':(30,.08,.41,.49,.69),'photo-window':(30,.535,.605,.92,.915),'photo-wood':(31,.08,.25,.485,.51),'photo-lava':(31,.53,.18,.885,.48),
'dice':(5,.09,.69,.46,.855),'card':(6,.09,.255,.49,.42),'art-shaman':(12,.4,.055,1,.37),'art-ice':(13,.03,.5,.6,.95),'art-paladin':(15,.2,.36,.92,.925),'art-high':(11,.52,.055,.88,.54),'art-huscarl':(25,.02,.44,.72,.93),'mech':(8,.09,.39,.485,.64)}
pg=sorted({b[0] for b in B.values()})
def r(p): subprocess.run(['pdftoppm','-r','130','-f',str(p),'-l',str(p),'-jpeg','-singlefile','/tmp/v/rules.pdf','/tmp/v/pg/h%d'%p])
with ThreadPoolExecutor(4) as e: list(e.map(r,pg))
for k,(p,a,b,c,d) in B.items():
    im=Image.open('/tmp/v/pg/h%d.jpg'%p);w,h=im.size;im=im.crop((int(a*w),int(b*h),int(c*w),int(d*h)));im.save(O+k+'.webp',quality=80)
a=[]
for k in B:a+=['-label',k,O+k+'.webp']
subprocess.run(['montage']+a+['-tile','9x','-geometry','200x200+3+3','/tmp/v/pg/rp.jpg'])
