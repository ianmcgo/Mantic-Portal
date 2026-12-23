import os
W=os.environ.get('VG_WORK','/tmp/v')+'/'
import json,re,collections
n=json.load(open(W+'n1.json'))
n.append(None)
raw=json.load(open(W+'raw.json'))
fe=[u for u in raw['u'] if u['page']==41 and 'Fire Elemental 38' in u['head'][0]][0]
print(fe)
n.pop()
CL=['GRUNT','WARRIOR','SUPPORT','COMMAND','SPELLCASTER','LARGE']
def red(c):
    r,g,b=c
    if r>110 and g<80 and b<90:return 'R'
    if b>r+15:return 'B'
    if min(c)>219: return 'W'
abd=collections.OrderedDict();eqs=collections.Counter();out=[]
for x in n:
    if 'line2' in x:
        t=x.pop('line2'); t=re.sub(r'^Power Dice: ?-? ?','',t)
        m=re.match(r'^(.*?) ((?:(?:Grunt|Warrior|Support|Command|Spellcaster|Large)[, ]*)+)$',t)
        if not m: print('L2',x['name'],t); m=['', t,'']
        x['race'],x['cls']=m[1],m[2]
        if 'Power Dice: -' in ' '.join([]): pass
        ds=[red(c) for c in x.pop('pd')]
        x['pd']=''.join(d for d in ds if d) 
    m=re.match(r'Ranged: ?-?\s*(\d[dD]8|-)? ?(?:-)?\s*Melee: ?(\d[dD]8|-)? ?(?:Alignment: )?(\w+)?$',x['rm'].strip())
    if not m: print('RM',x['name'],x['rm'])
    else: x['ra'],x['me'],x['al']=(m[1] or '-'),m[2],m[3]
    ab=[]
    for a in x['ab']:
        a=re.sub(r'\s+',' ',a)
        ab.append(a)
    x['ab']=ab
    eqs[x['eq']]+=1
    for a in ab: abd.setdefault(re.sub(r'\W','',a).lower(),[a,[]])[1].append(x['name'])
    out.append(x)
json.dump(out,open(W+'n2.json','w'),ensure_ascii=False,indent=0)
print({x['name']:x.get('pd') for x in out if x.get('pd')})
print(len(abd),sum(len(v[0]) for v in abd.values()))
open(W+'ab.txt','w').write('\n'.join(f"{v[0]} <<{'; '.join(v[1])}>>" for v in abd.values()))
print('\n'.join(f'{k} x{v}' for k,v in eqs.items()))
