const {chromium}=require('playwright');
const C={
 vg:{G:'VP',p:'vp',turn:'vpAIPick()'},
 ff:{G:'FQ',p:'fq',turn:'fqAIPick()'},
 aw:{G:'AWP',p:'awp',turn:'awpAIPick()'},
 db:{G:'BP',p:'bp',turn:'bpAiPick(BP.ask.side)'},
 ds:{G:'DGP',p:'dgp',turn:'dgpAIPick(DGP.ask.team)'},
 hf:{G:'FP',p:'fp',turn:'fpAIPick()',dp:'fpAIDeploy(a.side);fpAnswer(true)'},
 dz:{G:'ZP',p:'zp',turn:'zpAIPick()',dp:'zpFill(a.side);zpAnswer(true)'},
 ss:{G:'SSP',p:'ssp',turn:'sspPick(SSP.ask)'},
};
const [,,k,secs='45',vw='1400',vh='900',tl='0',cuts='2',set='{}']=process.argv,c=Object.assign({},C[k],JSON.parse(process.env.CX||'{}'));
const url=process.env.URL||'http://localhost:8765/index.html',sl=ms=>new Promise(r=>setTimeout(r,ms));
async function link(A,B){
 await A.evaluate(()=>{NET.show=true;if(!NET.up&&NET.step!=='start')NET.step='start';netDraw()});
 await B.evaluate(()=>{NET.show=true;if(!NET.up&&NET.step!=='start')NET.step='start';netDraw()});
 await A.click('[data-pcnet=host]');await A.waitForSelector('.pc-qr',{timeout:9000}).catch(async e=>{console.log('A',await A.evaluate(()=>[NET.step,NET.err,NET.up,NET.show,NET.k,NET.pc&&NET.pc.iceGatheringState,(document.getElementById('pcNet')||{}).innerText]));throw e});
 const code=await A.evaluate(()=>NET.code);
 await B.fill('#pcNet textarea','https://x.test/#join='+code);await B.click('[data-pcnet=use]');await B.waitForSelector('.pc-qr',{timeout:9000}).catch(async e=>{console.log(await B.evaluate(()=>[NET.step,NET.err,NET.up,NET.show,NET.k,document.getElementById('pcNet').innerText]));throw e});
 const rep=await B.evaluate(()=>NET.code);
 if(process.env.SHOT){await A.screenshot({path:`/tmp/net-host-${vw}.png`});await B.screenshot({path:`/tmp/net-reply-${vw}.png`})}
 await A.fill('#pcNet textarea',rep);await A.click('[data-pcnet=use]');
 await Promise.all([A,B].map(p=>p.waitForFunction(()=>NET.up,null,{timeout:12000})));
 return code.length;
}
(async()=>{
 const t00=Date.now(),dir=require('fs').mkdtempSync('/tmp/netp-'),cxs=[],errs=[[],[]],P=[];
 for(let i=0;i<2;i++){const cx=await chromium.launchPersistentContext(dir+'/'+i,{viewport:{width:+vw,height:+vh}}),p=cx.pages()[0]||await cx.newPage();cxs.push(cx);P.push(p);
  p.on('pageerror',e=>errs[i].push(String(e.stack).slice(0,500)));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await p.addInitScript(([i,tl])=>{const st=window.setTimeout;window.setTimeout=(f,m,...a)=>st(f,m<=2000?Math.min(m||0,5):m,...a);if(!localStorage.mantic_net_on){localStorage.setItem('mantic_pnp_on','1');localStorage.setItem('mantic_net_on','1');localStorage.setItem('mantic_pnp_time',tl);localStorage.setItem('mantic_net_name',['Ann','Bob'][i]);}},[i,tl]);}
 const open=async(p,again)=>{await p.goto(url);await p.evaluate(([k,c,set,again])=>{game=k;store(false,'ewp.game',k);const G=eval(c.G);G.show=false;if(!document.querySelector('#'+(c.el||c.p)+'.open')){eval(c.p+'Open()')}if(!again){Object.assign(G.setup,set);eval(c.p+'Render()')}else if(G.saved)eval(c.p+'Resume()')},[k,c,JSON.parse(set),again])};
 const dbg=p=>p.evaluate(()=>{const o=netSend;const cut=g=>{const {pnp,log,...q}=g;return q};netSend=m=>{if(m.t==='a')m.dbg=cut(NET.X.g);return o(m)};const f=netFix;netFix=()=>{f()};const d=netDrain;netDrain=()=>{const m=NET.inq[0],X=NET.X;if(m&&X&&X.wait&&m.n===NET.n&&m.h!==netHash(X.g)){const D=[],w=(a,b,p)=>{if(D.length>6)return;if(a&&b&&typeof a==='object'&&typeof b==='object'){new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>w(a[k],b[k],p+'.'+k))}else if(a!==b&&!(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<.005))D.push(p+': mine '+JSON.stringify(a)+' theirs '+JSON.stringify(b))};w(JSON.parse(JSON.stringify(cut(X.g))),m.dbg,'');(window.DIFF=window.DIFF||[]).push((X.wait.k+' v='+JSON.stringify(m.v)+' '+D.join(' ; ')).slice(0,400))}d()}});
 const bot=p=>p.evaluate(async({c})=>{
  const G=eval(c.G),sl=ms=>new Promise(r=>setTimeout(r,ms)),st=window.ST=window.ST||{turn:0,click:0,fb:{},ai:[],wait:0,blind:0};window.STOP=false;let same=0,last=null,it=0;
  while(!window.STOP&&G.g&&!(G.g.over||G.g.phase==='over')){
   const a=G.ask;if(!a){st.wait++;await sl(1);if(G.wait){const B=[...document.querySelectorAll('.sk.open .sk-float button')].filter(q=>q.getClientRects().length&&!/^(legx|mx)/.test(Object.values(q.dataset)[0]));if(B.length)st.blind++;st.blindT=B[0]?B[0].outerHTML.slice(0,120):st.blindT}continue}
   const E=document.querySelector('.sk.open');if(!E)break;
   if(it++%40===0){const w=document.createTreeWalker(E,4);let n;while(n=w.nextNode()){if(n.parentNode.closest('.sk-rot,style'))continue;if(/\bAI\b/.test(n.data)&&st.ai.length<9)st.ai.push(n.data.trim().slice(0,80))}}
   if(a===last)same++;else{same=0;last=a;st.turn++}
   if(same<7&&Math.random()<.6){const B=[...E.querySelectorAll('.sk-float button, .awp-evb button')].filter(q=>!q.disabled&&q.getClientRects().length),U=[...E.querySelectorAll('.sk-board svg [data-u]')];
    if(B.length&&(Math.random()<.6||!U.length)){const q=B[Math.floor(Math.random()*B.length)];if(!q.dataset.pcnet)q.click();if(G.ask!==a)st.click++}
    else{const svg=E.querySelector('.sk-board svg');if(svg){const r=(U.length&&Math.random()<.6?U[Math.floor(Math.random()*U.length)]:svg).getBoundingClientRect(),x=r.x+r.width*(U.length?.5:Math.random()),y=r.y+r.height*(U.length?.5:Math.random()),t=document.elementFromPoint(x,y);if(t&&svg.contains(t))t.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))}}
   }else if(same>=3){st.fb[a.k]=(st.fb[a.k]||0)+1;
    if(a.k==='dep'&&c.dp)eval(c.dp);else if(a.k==='dep'&&a.ai===undefined)eval(c.p+'Answer')({all:1});else if(a.k==='turn')eval(c.p+'Answer')(eval(c.turn));else eval(c.p+'Answer')(typeof a.ai==='function'?a.ai():a.ai)}
   await sl(0);
  }
 },{c}).catch(e=>errs[0].push('BOT '+String(e).slice(0,300)));
 const info=p=>p.evaluate(c=>{const G=eval(c.G),g=G.g;return g?{n:NET.n,h:netHash(g),ph:g.phase,r:g.round||g.turn||g.rush,over:g.over,fix:NET.fixes,ask:!!G.ask,wait:!!G.wait,up:NET.up,clk:g.pnp&&g.pnp.tl,len:JSON.stringify(g).length,log:g.log.length,net:!!(g.pnp&&g.pnp.net),nm:g.names}:{none:1,up:NET.up}},c);
 await Promise.all(P.map(p=>open(p)));
 if(process.env.SHOT){for(const i of[0,1])await P[i].screenshot({path:`/tmp/net-setup${i}-${vw}.png`,fullPage:true})}
 if(process.env.PRE)await P[1].evaluate(process.env.PRE);
 for(const p of P)await p.evaluate(k=>{NET.k=k},k);
 for(const p of P)await dbg(p);console.log('code length',await link(P[0],P[1]));await sl(600);
 if(process.env.SHOT){for(const i of[0,1])await P[i].screenshot({path:`/tmp/net-lobby${i}-${vw}.png`})}
 await P[0].evaluate(c=>eval(c.p+'Start()'),c);await sl(900);
 if(process.env.SHOT){for(const i of[0,1])await P[i].screenshot({path:`/tmp/net-game${i}-${vw}.png`})}
 console.log('start',JSON.stringify(await Promise.all(P.map(info))));
 const t0=Date.now();let done=0,cut=0,fresh=0;
 let run=P.map(bot);Promise.all(run).then(()=>done=1);
 while(Date.now()-t0<secs*1000){await sl(500);const I=await Promise.all(P.map(info));if(I.every(x=>x.ph==='over'||x.none)){await sl(300);break}
  if(cut<+cuts&&Date.now()-t0>(cut+1)*secs*1000/(+cuts+2)){cut++;
   for(const p of P)await p.evaluate(()=>{window.STOP=true});await sl(80);
   const before=await Promise.all(P.map(info)),w=process.env.REOPEN?9:cut%3;
   if(w===9){await P[cut%2].evaluate(c=>{eval(c.p+'Close()')},c);await sl(300);await P[cut%2].evaluate(c=>{eval(c.p+'Open()')},c)}else    if(w===1)await open(P[1],1);else if(w===2)await open(P[0],1);else await Promise.all(P.map(p=>open(p,1)));
   await sl(400);
   await link(P[cut%2],P[1-cut%2]);await sl(700);
   const after=await Promise.all(P.map(info));console.log('cut',cut,JSON.stringify(before.map(x=>[x.n,x.h,x.r])),JSON.stringify(after.map(x=>[x.n,x.h,x.r,x.ask,x.wait,x.log])));
   P.forEach(bot);
  }}
 for(const p of P)await p.evaluate(()=>{window.STOP=true});await sl(300);
 const I=await Promise.all(P.map(info));console.log(k,vw,'END',Date.now()-t0,'ms same:',I[0].h===I[1].h&&I[0].n===I[1].n,JSON.stringify(I));
 console.log(JSON.stringify(await Promise.all(P.map(p=>p.evaluate(()=>window.ST)))));
 console.log('DIFF',JSON.stringify(await Promise.all(P.map(p=>p.evaluate(()=>(window.DIFF||[]).slice(0,4))))));console.log('ERR',JSON.stringify(errs.map(e=>[...new Set(e)].slice(0,4))));
 for(const x of cxs)await x.close();require('fs').rmSync(dir,{recursive:true,force:true});console.log('total',Date.now()-t00);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
