import os
W=os.environ.get('VG_WORK','/tmp/v')+'/'
import json,re,collections
d=json.load(open(W+'raw.json'))
out=[]
def col(c):
    r,g,b=c
    if r>150 and g<100: return 'R'
    if min(c)>185 or (r>200 and g>185): return 'W'
    if b>r+15 and r<175: return 'B'
    return '?'
for u in d['u']:
    h=u['head']; s=re.sub(r'(\d) \+',r'\1+',u['stat']).split()
    x={'fac':u['fac'],'page':u['page']}
    if u['page']<50:
        hh=' '.join(h); m=re.match(r'^(?:(\d+) )?(.+?) ([\dx/ ]*\dmm|Cav)( \d+)? (.+?) [•·] (.+)$',hh)
        if not m or not (m[1] or m[4]): print('HEAD',u['page'],h);continue
        x['pts']=int(m[1] or m[4]);x['name']=m[2];x['base']=m[3];x['race']=m[5];x['cls']=m[6]
        kw=' '.join(re.sub(r'\b\dx\b ?','',k) for k in u['kw'])
        if 'pd' in u: x['pd']=u['pd'][0][0]+col(u['pd'][1]); 
        if 'pd' in u and x['pd'][-1]=='?': print('PD',x['name'],u['pd'])
    else:
        m=re.match(r'^(.+?) (\d\dmm|Cav|\S+mm) (\d+) ?pts$',h[0])
        if not m: print('HEAD2',u['page'],h);continue
        x['name'],x['base'],x['pts']=m[1],m[2],int(m[3])
        x['line2']=' '.join(h[1:])
        x['pd']=u['pd'];kw=' '.join(u['kw'])
    x['st']=s
    if len(s)!=7: print('STAT',x['name'],s)
    x['kw']=re.sub(r'(\w)- (\w)',r'\1\2',kw).strip()
    x['rm']=u['rm'];x['eq']=' '.join(u['eq']);x['ab']=[a for a in u['ab'] if not re.fullmatch(r'v1\.\d',a)]
    out.append(x)
json.dump(out,open(W+'n1.json','w'),ensure_ascii=False,indent=0)
print(len(out)); print(collections.Counter(x.get('base') for x in out))
print(collections.Counter(k for x in out for k in re.split(r', ?',x['kw'])))
print([ (x['name'],x['line2'],x['pd'][:3]) for x in out if 'line2' in x][:14])
