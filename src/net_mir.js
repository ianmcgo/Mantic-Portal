const {chromium}=require('playwright');
const C={
 kh:{G:'KP',p:'kp',now:'kpNow',up:'kpTimeUp(0)',att:'kp',pre:`for(const f of KH_THEMES.slice(SEED,SEED+2)){const l=khCreateList(f.id);l.name='Army '+f.id;for(const b of khCat(f.id).filter(b=>!b.need&&b.src!=='y')){if(khPts(l)>900)break;const r=b.rows[b.rows.length-1];l.units.push({u:b.key,s:r.s,o:[],a:[],v:""})}}`},
 k4:{G:'P4',p:'k4p',now:'k4pNow',up:'k4pNowUp()',att:'k4p',start:'document.querySelector("#k4p [data-k4p=start]").click()'},
 ar:{G:'AP',p:'ap',now:'apNow',up:'apTimeUp(0)',att:'ap'},
 ew:{G:'SK',p:'sk',now:'skNow',up:'skTimeUp(0)',att:'sk',start:'document.querySelector("#sk [data-sk=start]").click()',go:1},
};
const [,,k,secs='45',vw='1400',vh='900',tl='0',cuts='2',set='{}']=process.argv,c=Object.assign({},C[k],JSON.parse(process.env.CX||'{}'));
if(process.env.PREF)c.pre=require('fs').readFileSync(process.env.PREF,'utf8');
if(k==='ew')Object.assign(c,{start:C.ew.start,pre:JSON.parse(require('child_process').execFileSync('python3',[__dirname+'/pnp_test_ew_lists.py','null','6'])).pre,step:require('fs').readFileSync(__dirname+'/pnp_test_ew.js','utf8').split('const p=g.phase,st=g.step;')[1].split('\n  await sl();\n }\n return')[0].replace(/continue/g,'return')});
const url=process.env.URL||'http://localhost:8765/index.html',sl=ms=>new Promise(r=>setTimeout(r,ms));
async function link(A,B){
 for(const p of[A,B])await p.evaluate(()=>{NET.show=true;if(!NET.up&&NET.step!=='start')NET.step='start';netDraw()});
 await A.click('[data-pcnet=host]');await A.waitForSelector('.pc-qr',{timeout:9000});
 await B.fill('#pcNet textarea',await A.evaluate(()=>NET.code));await B.click('[data-pcnet=use]');await B.waitForSelector('.pc-qr',{timeout:9000});
 await A.fill('#pcNet textarea',await B.evaluate(()=>NET.code));await A.click('[data-pcnet=use]');
 await Promise.all([A,B].map(p=>p.waitForFunction(()=>NET.up,null,{timeout:12000})));
}
(async()=>{
 const t00=Date.now(),dir=require('fs').mkdtempSync('/tmp/netp-'),cxs=[],errs=[[],[]],P=[];
 for(let i=0;i<2;i++){const cx=await chromium.launchPersistentContext(dir+'/'+i,{viewport:{width:+vw,height:+vh}}),p=cx.pages()[0]||await cx.newPage();cxs.push(cx);P.push(p);
  p.on('pageerror',e=>errs[i].push(String(e.stack).slice(0,500)));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await p.addInitScript(([i,tl])=>{const st=window.setTimeout;window.setTimeout=(f,m,...a)=>st(f,m<=2000?Math.min(m||0,5):m,...a);if(!localStorage.mantic_net_on){localStorage.setItem('mantic_pnp_on','1');localStorage.setItem('mantic_net_on','1');localStorage.setItem('mantic_pnp_time',tl);localStorage.setItem('mantic_net_name',['Ann','Bob'][i]);}},[i,tl]);}
 const open=async(p,again,i)=>{await p.goto(url);await p.evaluate(([k,c,set,again,i,DICE])=>{game=k;store(false,'ewp.game',k);const G=eval(c.G);if(!again&&c.pre)eval(c.pre.replace(/SEED/g,String(i*2)));G.show=!!DICE;if(DICE){dice.anim3d=true;R3.geo=R3.geo||{};R3.geo.d8vals=R3.geo.d8vals||[1,2,3,4,5,6,7,8];window.D3=window.D3||{n:0,last:null,bad:0};play3D=(a,o)=>{const q=o.build();D3.n++;if(NET.mshow){D3.far=(D3.far||0)+1;D3.last=q.sum+' | '+q.waves.map(w=>w.label+': '+w.dice.map(d=>d.v)+' > '+w.res).join(' ; ')}else D3.own=q.sum+' | '+q.waves.map(w=>w.label+': '+w.dice.map(d=>d.v)+' > '+w.res).join(' ; ');return new Promise(r=>setTimeout(r,20))}};if(!document.querySelector('#'+(c.el||c.p)+'.open')){eval(c.p+'Open()')}if(!again){Object.assign(G.setup,set);eval(c.p+'Render()')}else if(G.saved)eval(c.p+'Resume()')},[k,c,JSON.parse(set),again,i,process.env.DICE||0]);};
 const bot=(p,i)=>p.evaluate(async({c,i,NEAR,QCUT,QINJ})=>{
  const G=eval(c.G),now=eval(c.now),el=document.getElementById(c.el||c.p),sl=ms=>new Promise(r=>setTimeout(r,ms)),st=window.ST=window.ST||{act:{},forced:{},blind:{},bad:0,ai:[],vis:0};const bump=k=>{st.act[k]=(st.act[k]||0)+1};window.STOP=false;if(QINJ&&!window.QW){window.QW=1;const o=netGotQa,a=pcNetAns;st.qa=[];netGotQa=m=>{const b=[m.n,NET.n,NET.drv,!!NET_R[NET.k].q(),m.v];o(m);st.qa.push(b.join()+'>'+NET.n+'/'+G.g.log.length)};pcNetAns=v=>{st.qa.push('ans '+NET.q+' '+v+' up'+NET.up);a(v)}}let idle=0,sig='',it=0;
  while(!window.STOP&&G.g&&G.g.phase!=='over'){
   const g=G.g;
   if(it++%40===0){const w=document.createTreeWalker(el,4);let n;while(n=w.nextNode()){if(n.parentNode.closest('.sk-rot,style,.sk-menu'))continue;if((/\bAI\b/.test(n.data)||/\b(blue|red) (you|AI)\b/.test(n.data))&&st.ai.length<9)st.ai.push(n.data.trim().slice(0,80))}}
   if(!NET.up){await sl(5);continue}
   const s=NET.n+'|'+g.log.length+'|'+g.phase;if(s===sig)idle++;else{idle=0;sig=s}
   const B=[...el.querySelectorAll('.sk-float button, .sk-bbar button:not([disabled])')].filter(q=>!q.disabled&&q.getClientRects().length&&!['surryes','close','newgame','msurr','menu'].includes(q.dataset[c.att])),svg=el.querySelector('.sk-board svg');
   const off=netMirOff();
   if(off&&!G.busy&&idle>30){const F=[...el.querySelectorAll('.sk-float button')].filter(q=>q.getClientRects().length&&!q.disabled);if(F.length){st.vis++;st.visT=F[0].outerHTML.slice(0,140)}
     const h=netMirStrip(g),n=NET.n,all=[...el.querySelectorAll('button')].filter(q=>!['surryes','close','newgame','msurr','menu','fs','msave','mrules','mload'].includes(q.dataset[c.att])&&!('pcnet' in q.dataset));if(Math.random()<.2&&all.length){all[Math.floor(Math.random()*all.length)].click();st.blind.btn=(st.blind.btn||0)+1}
     else if(svg&&Math.random()<.2){const r=svg.getBoundingClientRect(),x=r.x+r.width*Math.random(),y=r.y+r.height*Math.random(),t=document.elementFromPoint(x,y);if(t&&svg.contains(t)){t.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}));st.blind.tap=(st.blind.tap||0)+1}}
     if(G.g===g&&NET.n===n&&netMirStrip(g)!==h){st.bad++}}
   if(NET.q&&!off&&!G.busy){st.q=(st.q||0)+1;if(QCUT&&!window.QC){window.QC=window.QH=1;break}}
   if(off||G.busy){await sl(2);continue}
   if(QINJ&&!NET.q&&!(G.run&&G.run.ask)&&(g.round||g.turn)&&!g.step&&Math.random()<(c.step?.2:.04)){st.inj=(st.inj||0)+1;eval(QINJ);continue}
   if(NEAR&&!g.near&&g.turn===1&&g.phase==='move'){g.near=1;for(const s of[0,1]){const U=g.units.filter(u=>u.side===s&&u.x!=null&&!u.dead),f=Math[s?'max':'min'](...U.map(u=>s?u.y+u.d/2:u.y-u.d/2)),d=(s?g.H/2-3:g.H/2+3)-f;U.forEach(u=>{u.y+=d})}eval(c.p+'Render()');continue}
   if(c.step&&Math.random()<.97){if(!window.EWS){window.EWS=eval('(async(g,me,T,clk,bump,q,same,sl,ai)=>{const p=g.phase,st=g.step;'+c.step+'})')}
    if(SK.run&&SK.run.ask){bump('ask'+(NET.q?'far':''));el.querySelector('[data-sk='+(Math.random()<.7?'foyes':'fono')+']').click();await sl(0);continue}
    const q=s=>document.querySelector('#sk '+s);st.badb=st.badb||[];await window.EWS(g,skMe(),{bad:st.badb},k=>{const e=q(`[data-sk="${k}"]`);if(!e){if(st.badb.length<6)st.badb.push('nobtn '+k+' '+g.phase+g.step);return 0}bump(k);e.click();return 1},bump,q,idle,()=>sl(0),false);if(idle<25){await sl(0);continue}}
   if(idle>14){st.forced[g.phase]=(st.forced[g.phase]||0)+1;eval(c.up);await sl(2);idle=0;continue}
   if(B.length&&Math.random()<.6){const C0=NEAR&&Math.random()<.5?B.filter(b=>/⚔|🏹|✨|🎯/.test(b.textContent)||/primary/.test(b.className)):[],L0=C0.length?C0:B,q=L0[Math.floor(Math.random()*L0.length)],id=q.dataset[c.att];if(NEAR&&/^end/.test(id)&&Math.random()<.93){await sl(0);continue}const l0=g.log.length,p0=g.phase;q.click();if(g.log.length!==l0||g.phase!==p0)st.act[id]=(st.act[id]||0)+1}
   else if(svg){const U=[...svg.querySelectorAll(c.units||'[data-u],[data-id]')],r0=svg.getBoundingClientRect();let x=r0.x+r0.width*Math.random(),y=r0.y+r0.height*Math.random();
     const L=g.units?g.units.filter(u=>u.x!=null&&!u.dead):[],m=svg.getScreenCTM();if(L.length&&Math.random()<.6){const q=L[Math.floor(Math.random()*L.length)];x=q.x*m.a+m.e;y=q.y*m.d+m.f}
     const t=document.elementFromPoint(x,y);if(t&&svg.contains(t))t.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))}
   await sl(0);
  }
 },{c,i,NEAR:process.env.NEAR||0,QCUT:process.env.QCUT||0,QINJ:process.env.QINJ||''}).catch(e=>errs[i].push('BOT '+String(e).slice(0,400)));
 const info=p=>p.evaluate(c=>{const G=eval(c.G),g=G.g;return g?{n:NET.n,h:pcHash(netMirStrip(g)),ph:g.phase,r:g.round||g.turn,s:NET.s,me:NET.side,drv:NET.drv,off:netMirOff(),up:NET.up,len:JSON.stringify(g).length,log:g.log.length,nm:g.names,busy:!!G.busy,mq:(NET.mq||[]).length}:{none:1,up:NET.up}},c);
 const show=x=>x.none?'none':`${x.n}/${x.h} ${x.ph} r${x.r} s${x.s} ${x.drv?'drv':'-'}${x.off?' off':''}${x.busy?' busy':''}`;
 const calm=async()=>{for(let i=0;i<30;i++){const I=await Promise.all(P.map(info));if(I.every(x=>!x.busy&&!x.mq)&&I[0].n===I[1].n&&(i>25||I[0].h===I[1].h&&!I.every(x=>x.off)))return I;await sl(100)}return Promise.all(P.map(info))};
 await Promise.all(P.map((p,i)=>open(p,0,i)));
 if(process.env.SHOT)for(const i of[0,1])await P[i].screenshot({path:`/tmp/mir-${k}-setup${i}-${vw}.png`});
 for(const p of P)await p.evaluate(k=>{NET.k=k},k);
 await link(P[0],P[1]);await sl(600);
 if(process.env.SHOT)for(const i of[0,1])await P[i].screenshot({path:`/tmp/mir-${k}-lobby${i}-${vw}.png`});
 await P[0].evaluate(c=>eval(c.start||c.p+'Start()'),c);await sl(900);
 console.log('start',(await Promise.all(P.map(info))).map(show).join(' || '));
 const t0=Date.now();let cut=0,shots=0;
 const mism=[];P.forEach(bot);
 while(Date.now()-t0<secs*1000){await sl(500);const I=await Promise.all(P.map(info));if(I.every(x=>x.ph==='over'||x.none)){await sl(300);break}
  if(process.env.SHOT&&shots<4&&Date.now()-t0>(shots+1)*secs*1000/6){shots++;for(const i of[0,1])await P[i].screenshot({path:`/tmp/mir-${k}-${shots}-${i}-${vw}.png`})}
  if(cut<+cuts&&(process.env.QCUT?(await Promise.all(P.map(p=>p.evaluate(()=>{const q=window.QH;window.QH=0;return q})))).some(q=>q):Date.now()-t0>(cut+1)*secs*1000/(+cuts+2))){cut++;
   for(const p of P)await p.evaluate(()=>{window.STOP=true});const before=await calm(),w=process.env.REOPEN?9:process.env.QCUT?cut%4:cut%3;
   if(w===9){await P[cut%2].evaluate(c=>{eval(c.p+'Close()')},c);await sl(300);await P[cut%2].evaluate(c=>{eval(c.p+'Open()')},c)}else    if(w===1)await open(P[1],1);else if(w===2)await open(P[0],1);else if(w===3)for(const p of P)await p.evaluate(()=>netLost(1));else await Promise.all(P.map(p=>open(p,1)));
   await sl(400);for(const p of P){const v=await p.evaluate(G=>{const e=document.getElementById('pcPass');return e&&e.textContent.slice(0,60)+JSON.stringify(eval(G).g.pnp)+NET.gid+' '+(window.PT||'')},c.G);if(v)console.log('COVER',v)}try{await link(P[cut%2],P[1-cut%2])}catch(e){for(const p of P)console.log('LINK',await p.evaluate(()=>JSON.stringify({up:NET.up,step:NET.step,err:NET.err,show:NET.show,gid:NET.gid,X:!!NET.X,k:NET.k,sk:SK.g&&SK.g.phase,sv:!!SK.saved,code:(NET.code||'').length,side:NET.side,dlg:(document.getElementById('pcNet')||{}).innerText})).catch(String));throw e}await sl(700);
   const after=await calm();console.log('cut',cut,before.map(show).join(' || '),' -> ',after.map(show).join(' || '));if(after[0].h!==after[1].h||after[0].drv===after[1].drv&&after[0].ph!=='over')mism.push(cut);
   P.forEach(bot);
  }}
 for(const p of P)await p.evaluate(()=>{window.STOP=true});
 const I=await calm();console.log(k,vw,'END',Date.now()-t0,'ms same:',!I.every(x=>x.off&&x.ph!=='over')&&I[0].h===I[1].h&&I[0].n===I[1].n,'cut mismatches',mism.length,I.map(show).join(' || '),'len',I[0].len,'log',I[0].log);
 console.log(JSON.stringify(await Promise.all(P.map(p=>p.evaluate(()=>window.ST)))));
 if(process.env.DICE)console.log('DICE',JSON.stringify(await Promise.all(P.map(p=>p.evaluate(()=>window.D3)))));
 console.log('ERR',JSON.stringify(errs.map(e=>[...new Set(e)].slice(0,4))));
 if(process.env.SHOT)for(const i of[0,1])await P[i].screenshot({path:`/tmp/mir-${k}-end${i}-${vw}.png`});
 for(const x of cxs)await x.close();require('fs').rmSync(dir,{recursive:true,force:true});console.log('total',Date.now()-t00);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
