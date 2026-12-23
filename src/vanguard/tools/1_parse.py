import os
W=os.environ.get('VG_WORK','/tmp/v')+'/'
import pdfplumber,re,json,collections
from PIL import Image
p=pdfplumber.open(W+'warbands.pdf')
FAC={4:'Forces of the Abyss',7:'Basileans',10:'Dwarfs',13:'Northern Alliance',16:'Forces of Nature',19:'Goblins',22:'Trident Realm',25:'Nightstalkers',28:'Undead',31:'Abyssal Dwarfs',34:'Ogres',37:'Ratkin',40:'Salamanders',43:'Halflings',46:'Mercenaries',50:'Elves',52:'Empire of Dust',54:'Orcs',56:'Twilight Kin',58:'League of Rhordia',60:'Brotherhood',62:'Kingdoms of Men',64:'Varangur',66:'The Herd'}
def lines(ws,tol=2.5):
    ws=sorted(ws,key=lambda w:(w['top'],w['x0'])); out=[]
    for w in ws:
        for l in out:
            if abs(l[0]['bottom']-w['bottom'])<tol: l.append(w);break
        else: out.append([w])
    return [sorted(l,key=lambda w:w['x0']) for l in out]
T=lambda l:' '.join(w['text'] for w in l)
FN=collections.Counter();units=[];blocks=[];fac=None
def abil(ls):
    out=[]
    prev=False
    for l in ls:
        for w in l:
            FN[w['fontname'].split('+')[-1]]+=1
            b=bool(re.search('Bold|bold',w['fontname']))
            if out and not (b and not prev): out[-1]+=' '+w['text']
            else: out.append(w['text'])
            prev=b
    return out
for n in range(4,68):
    pg=p.pages[n-1]
    if n in FAC: fac=FAC[n]
    W=[w for w in pg.extract_words(extra_attrs=['fontname','size'],x_tolerance=1.2) if w.get('upright',True)]
    used=set()
    if n<50:
        boxes=sorted({(round(im['x0']/20)*20,round(im['top']),im['x0'],im['top']) for im in pg.images if im['srcsize']==(393,80)},key=lambda b:(b[1],b[0]))
        bx=[]
        for b in boxes:
            bx.append((b[2]+7,b[3]-6,b[2]+212,b[3]+142))
        ims=pg.to_image(resolution=150).original.convert('RGB')
        for x0,y0,x1,y1 in bx:
            ws=[w for w in W if x0<=(w['x0']+w['x1'])/2<=x1 and y0<=w['top']<=y1]
            for w in ws: used.add(id(w))
            L=lines(ws)
            si=[i for i,l in enumerate(L) if T(l).startswith('Sp Me Ra')]
            if not si: print('NOSTAT',n,[T(l) for l in L][:6]);continue
            i=si[0]
            u={'fac':fac,'page':n,'box':[x0,y0,x1,y1],'head':[T(l) for l in L[:i]],'stat':T(L[i+1]),'rest':[]}
            ri=[k for k,l in enumerate(L) if 'Melee:' in T(l)][0]
            u['kw']=[T(l) for l in L[i+2:ri]]
            u['rm']=T(L[ri])
            k=ri+1;eq=[]
            while k<len(L) and L[k][0]['top']<y0+101: eq.append(T(L[k]));k+=1
            u['eq']=eq; u['ab']=abil(L[k:])
            m=[t for t in u['kw']+u['head']+[u['stat'],u['rm']] if re.search(r'\dx\b',t)]
            wx=[w for w in ws if re.fullmatch(r'\dx',w['text'])]
            if wx:
                w=wx[0];cx=(w['x1']+3.5);cy=(w['top']+w['bottom'])/2
                px=[ims.getpixel((int((cx+dx)*150/72),int((cy+dy)*150/72))) for dx in(-1,0,1,2,3) for dy in (-2,-1,0,1,2)]
                u['pd']=[w['text'],[sum(c[j] for c in px)//len(px) for j in range(3)]]
            units.append(u)
    else:
        rs=sorted({(round(r['x0']),round(r['top']),round(r['width']),round(r['height'])) for r in pg.rects+pg.curves if 180<r['width']<195 and r['height']>50})
        out=[r for r in rs if not any(o!=r and o[0]-3<=r[0] and o[1]-3<=r[1] and o[1]+o[3]+3>=r[1]+r[3] and abs(o[0]-r[0])<4 for o in rs)]
        ims=pg.to_image(resolution=150).original.convert('RGB')
        for a,b,c,d in out:
            ws=[w for w in W if a-1<=w['x0']<=a+c and b<=w['top']<=b+d]
            for w in ws: used.add(id(w))
            L=lines(ws)
            si=[i for i,l in enumerate(L) if T(l).startswith('Sp Me Ra')]
            if not si: print('NOSTAT',n,(a,b,c,d),[T(l) for l in L][:6]);continue
            i=si[0]; ri=[k for k,l in enumerate(L) if 'Melee:' in T(l)][0]
            u={'fac':fac,'page':n,'head':[T(l) for l in L[:i]],'stat':T(L[i+1]),'kw':[T(l) for l in L[i+2:ri]],'rm':T(L[ri])}
            k=ri+1;eq=[]
            while k<len(L) and L[k][0]['size']>7.2: eq.append(T(L[k]));k+=1
            u['eq']=eq;u['ab']=abil(L[k:])
            dw=[w for w in ws if w['text'].startswith('Dice:')][0]
            cols=[]
            for j in range(4):
                cx=dw['x1']+6+j*11 if dw['text']=='Dice:' else 0
                cols.append(ims.getpixel((int(cx*150/72),int((dw['top']+dw['bottom'])/2*150/72))))
            u['pd']=cols
            units.append(u)
    blocks.append((n,fac,[T(l) for l in lines([w for w in W if id(w) not in used])]))
json.dump({'u':units,'b':blocks},open(W+'raw.json','w'),ensure_ascii=False,indent=0)
print(len(units),collections.Counter(u['fac'] for u in units))
print(FN);fs=collections.Counter(w['fontname'] for w in W);print(fs)
