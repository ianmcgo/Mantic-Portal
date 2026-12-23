import json,re,os,sys
W=os.environ.get('VG_WORK','/tmp/v')+'/'
HERE=os.path.dirname(os.path.abspath(__file__))+'/../'
U=json.load(open(W+'n2.json'))
U.append({"fac":"Salamanders","page":41,"pts":38,"name":"Fire Elemental","base":"40mm","race":"Elemental","cls":"Large","st":["5","5+","-","4+","4+","3","3"],"kw":"Regenerate (6+)","eq":"","ra":"-","me":"3d8","al":"Neutral","pd":"R","ab":["Elemental Fire - x","Nature's Inferno (2) - x"]})
FID={"Forces of the Abyss":"abyss","Basileans":"basilea","Dwarfs":"dwarfs","Northern Alliance":"nalliance","Forces of Nature":"nature","Goblins":"goblins","Trident Realm":"trident","Nightstalkers":"nightstalkers","Undead":"undead","Abyssal Dwarfs":"adwarfs","Ogres":"ogres","Ratkin":"ratkin","Salamanders":"salamanders","Halflings":"halflings","Mercenaries":"mercs","Elves":"elves","Empire of Dust":"dust","Orcs":"orcs","Twilight Kin":"tkin","League of Rhordia":"rhordia","Brotherhood":"brotherhood","Kingdoms of Men":"kom","Varangur":"varangur","The Herd":"herd"}
LEFT=[(r'^Breath, Piercing \(1\) (?=Conc)','Breath, Piercing (1)'),(r'^Piercing \(1\), Reload (?=Cumb)','Piercing (1), Reload'),(r'^Windblast \(long\) (?=LASH)','Windblast (long)'),(r'^Waterlogged \(long\) (?=Elem)','Waterlogged (long)'),(r'^\(long\), Raise Dead \(long\) (?=Raise)','(long), Raise Dead (long)'),(r'^Piercing \(1\), Reload, Area Effect.*$','Piercing (1), Reload, Area Effect (2" / 1D8)'),(r'^Flame \(Long\)$','Flame (long)'),(r'^Reload$','Reload'),(r'^Piercing \(2\), Reload (?=Heavy)','Piercing (2), Reload'),(r'^Reload, Breath$','Reload, Breath'),(r'^Shockwave \(long\) (?=INS)','Shockwave (long)'),(r'^\(1\), Area of Effect .*?\) (?=Insp)','(1), Area Effect (2" / 2D8)'),(r'^Reload (?=TINK)','Reload')]
low=lambda s:re.sub(r'\W','',s).lower()
txt=open(HERE+'abilities.txt').read()
AB={}
for l in txt.split('\n'):
    if '|' in l:
        n=l.split('|')[0]; AB.setdefault(low(n.split('@')[0]),[]).append(n)
def q(s): return s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
def title(n):
    if n!=n.upper() and not re.match(r'^[A-Z\- ]{4,}',n): return n
    t=re.sub(r"[A-Za-z']+",lambda m:m[0].capitalize(),n)
    return re.sub(r'\b(Of|The|And)\b',lambda m:m[0].lower() if m.start() else m[0],t)
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def dice(s):
    m=re.match(r'(\d+)[dD]8',s or ''); return int(m[1]) if m else 0
OPT={'spear':('Spear','add'),'frosthammer':('Frosthammer','add'),'bow':('Bow','add'),'halberd':('Halberd','add'),'large shield':('Large Shield','add'),'two-handed weapon':('Two-handed Weapon','add'),'poison darts':('Poison Darts','add'),'harpoon-gun':('Harpoon-gun','add'),'musket':('Musket','rep'),'poisoned throwing weapon':('Poisoned Throwing Weapon','rep'),'heavy weapon':('Heavy Weapon','rep')}
seen=[];out=[];ids=set();oldid={}
raw=json.load(open(W+'raw.json'))['u']
for x in U:
    f=FID[x['fac']]; eq=q(x['eq']); abn=[]
    for a in x['ab']:
        for pat,add in LEFT:
            m=re.match(pat,a)
            if m: eq=eq.rstrip()+' '+add; a=a[m.end():]; break
        if not a.strip(): continue
        h=re.split(r' [-–] ?|[-–] ',a)[0]; ks=AB.get(low(h))
        if not ks: print('NOAB',x['name'],a[:60]); continue
        k=ks[0]
        if len(ks)>1:
            v=[z for z in ks if '@' in z and z.split('@')[1].lower()==q(x['name']).lower()]
            k=v[0] if v else [z for z in ks if '@' not in z][0]
        if k not in abn: abn.append(k)
    n=title(q(x['name'])); star='*' in n; n=n.replace('*','').strip()
    if n=='Magnilde of the Fallen': star=True
    lim=0
    m=re.search(r' ?\[(\d)\]',n)
    if m: lim=int(m[1]); n=n.replace(m[0],'')
    sp=[];w=[];opt=[];eqn=[]
    if eq.startswith('Spells'):
        for m in re.finditer(r"([A-Z][A-Za-z\- ']+?) \((short|long|Short|Long)\)",eq[7:].replace('God- fuel','Godfuel')): sp.append([m[1].strip(),m[2][0].lower()])
    else:
        e=re.sub(r'^Equipment: ?-?','',eq).strip()
        for m in re.finditer(r'\.? ?May (take|REPLACE)(.*?)(?:an? )([\w\- ]+?) for \+?(\d)pts?',e,re.I):
            nm,mode=OPT[m[3].lower()]
            opt.append({"n":nm,"p":int(m[4]),**({"rep":1} if mode=='rep' else {})})
        e=re.split(r'\.? ?May (?:take|REPLACE)',e,flags=re.I)[0].strip(' .')
        if e:
            m=re.match(r'(Spear), (Bow: .*)',e)
            if m: eqn.append('Spear'); e=m[2]
            if ':' in e:
                nm,r=e.split(':',1); rg=re.search(r'(\d+)"',re.sub(r'\(.*?\)','',r)); d=re.search(r'(\d)D8',re.sub(r'\(.*?\)','',r))
                ks=[]
                for z in re.split(r',\s*(?![^(]*\))',r):
                    z=z.strip(' .')
                    if not z or re.match(r'^(Range:? ?:?\s*)?\d+"$',z) or re.match(r'^\dD8$',z): continue
                    ks.append(z.replace('Area of Effect','Area Effect'))
                w.append({"n":nm,"r":int(rg[1]),"d":int(d[1]) if d else dice(x['ra']),"k":ks})
            else: eqn+= [z.strip() for z in e.split(',')]
    kw=[]
    for z in re.split(r',\s*',q(x['kw'])):
        z=re.sub(r'\s+',' ',z).strip()
        if not z: continue
        z=z.replace('( g rUntS & W arriOrS only)','(Grunts and Warriors only)').replace('Regeneration','Regenerate').replace('Inspiring - (','Inspiring (').replace('(GRUNTS and WARRIORS only)','(Grunts and Warriors only)').replace('(WARRIORS and GRUNTS only)','(Grunts and Warriors only)').replace('(BEASTS only)','(Beasts only)').replace('(GOBLIN only)','(Goblins only)').replace('Only)','only)')
        if z in('Entomb','Master Tactician'):
            if z not in abn: abn.append(z)
            continue
        kw.append(z)
    x['race']=x['race'].replace('Ayssal Dwarf','Abyssal Dwarf').replace('Neretican','Neritican').replace('Emp. of D.','Empire of Dust').replace('Beast/Half-Elf','Beast, Half-Elf')
    race=q(x['race']).replace('Emp. of Dust','Empire of Dust').title().replace('Of','of') if x['race'] else ''
    i=f+'-'+slug(n)
    if i in ids: print('DUP',i); dup=1
    else: dup=0
    ids.add(i)
    ds=re.sub(r'(\d)([RWB])',lambda m:m[2]*int(m[1]),x.get('pd') or '')
    o={"id":i,"f":f,"n":n,"c":[c.strip().title() for c in re.split(r'[, ]+',x['cls']) if c.strip()],"r":[z.strip() for z in race.split(',') if z.strip()],"b":x['base'],"p":x['pts'],"s":x['st'],"k":kw,"ra":dice(x['ra']),"me":dice(x['me']),"al":x['al'],"pd":ds}
    if star:o["star"]=1
    if lim:o["lim"]=lim
    if w:o["w"]=w
    if eqn:o["e"]=eqn
    if opt:o["o"]=opt
    if sp:o["sp"]=sp
    if abn:o["ab"]=abn
    out.append(o)
    seen.append(dup)
    j=[k for k,r in enumerate(raw) if r['page']==41 and 'Fire Elemental 38' in r['head'][0]][0]
    k=len(out)-1
    if not dup: oldid[i]=j if x['name']=='Fire Elemental' and f=='salamanders' and x['page']==41 else k if k<j else k+1
out=[o for o,d in zip(out,seen) if not d]
json.dump(oldid,open(W+'cutmap.json','w'))
open(HERE+'units.json','w').write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n]\n')
print(len(out),len(oldid))
