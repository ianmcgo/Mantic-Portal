import json,sys
pre='''(()=>{const fs=Object.keys(FAC).filter(f=>FAC[f].units&&FAC[f].units.length>5),pk=a=>a[Math.floor(Math.random()*a.length)];
const mk=(id,f)=>{const us=FAC[f].units.filter(u=>u.p>0&&UNIT[f+":"+u.id]),H=us.filter(u=>/HQ|Command/i.test(u.c||"")||(u.k||[]).some(k=>/Command|Tactician/.test(k))),o=[];let n=NN;if(H.length)o.push(pk(H));while(o.length<n)o.push(pk(us));return {id,name:"L"+id,faction:f,strat:{quick:1,hold:1,bombard:1,recon:{Green:1},intel:2},companies:[{units:o.map(u=>({key:u.id,ct:!!u.ct&&Math.random()<.5}))}]}};
const F=FX||[pk(fs),pk(fs)];lists.length=0;lists.push(mk("a",F[0]),mk("b",F[1]));SK.setup.p="a";SK.setup.o="b"})()'''
fx=sys.argv[1] if len(sys.argv)>1 else 'null'; n=sys.argv[2] if len(sys.argv)>2 else '7'
start='''(()=>{if(SK.setup.p!=="a"){}document.querySelector('#sk [data-sk="start"]').click()})()'''
print(json.dumps({'pre':pre.replace('FX',fx).replace('NN',n),'open':'skOpen()','start':'skRender();'+start,'el':'sk','idle':12,
 'sig':"'|'+g.step+g.actN+(g.ptok?Object.values(g.ptok).join(''):'')+g.cp+g.units.filter(u=>u.x>=0).length",'btn':", .sk-tmain, .sk-eb, .sk-tb, [data-skcour], [data-skcun]",
 'pos':"g.step==='pile'||Math.random()<.65?g.units.filter(u=>u.bases>0&&u.x>=0).map(u=>({x:u.x+(Math.random()-.5)*3,y:u.y+(Math.random()-.5)*3})):g.obj.map(o=>({x:o.x+(Math.random()-.5)*9,y:o.y+(Math.random()-.5)*9}))"}))
