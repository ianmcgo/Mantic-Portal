const {chromium}=require('playwright');
const C={kh:{G:'KP',p:'kp',lists:1},hf:{G:'HF',p:'hf'},dz:{G:'DP',p:'dp'},ar:{G:'AP',p:'ap'},ew:{G:'SK',p:'sk'}};
(async()=>{
 const [,,k,secs='30',vw='1400',vh='900',set='{}',tl='0',ai='']=process.argv,c=Object.assign({},C[k],JSON.parse(process.env.CX||'{}'));
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:+vw,height:+vh}}),errs=[];pg.on('pageerror',e=>errs.push(String(e.stack).slice(0,600)));
 await pg.route(/^https?:/,r=>r.abort());
 await pg.addInitScript(([tl,ai])=>{if(+tl){const si=window.setInterval;window.setInterval=(f,m)=>si(f,Math.min(m,4))}const st=window.setTimeout;window.setTimeout=(f,m,...a)=>st(f,Math.min(m||0,5),...a);localStorage.setItem('mantic_pnp_on',ai?'0':'1');localStorage.setItem('mantic_pnp_time',tl);localStorage.setItem('mantic_pnp_names','["Ann","Bob"]');},[tl,ai]);
 await pg.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');
 await pg.evaluate(k=>{game=k},k);if(c.pre)await pg.evaluate(c.pre);
 await pg.evaluate(`${c.G}.show=false;${c.open||c.p+'Open()'};Object.assign(${c.G}.setup||{},${set});${c.start||c.p+'Start()'}`);
 const r=await pg.evaluate(async({c,secs,tl,ai})=>{
  const X=eval(c.G),up=eval(c.up||c.p+'TimeUp'),now=eval(c.now||c.p+'Now'),el=document.getElementById(c.el||c.p),sl=ms=>new Promise(r=>setTimeout(r,ms)),st={act:[{},{}],forced:{},cover:0,seats:0,mis:0,ai:new Set()};
  if(!X.g)return {none:1};if(+tl&&X.g.pnp){X.g.pnp.tl=.001;['tk','ck'].forEach(q=>{if(X.g.pnp[q])X.g.pnp[q].left=1})}
  const t0=Date.now();let idle=0,sig='',ls=-1;const over=()=>c.over?eval(c.over):X.g.phase==='over';
  while(Date.now()-t0<secs*1000&&X.g&&!over()){
   const cov=document.querySelector('#pcPass [data-pcpass=go]');if(cov){st.cover++;cov.click()}
   const g=X.g,seat=g.pnp?g.pnp.seat:0;if(seat!==ls){st.seats++;ls=seat}
   const s=(g.log.length)+'|'+g.phase+'|'+seat+(c.sig?eval(c.sig):'');if(s===sig)idle++;else{idle=0;sig=s}
   const w=document.createTreeWalker(el,4);let n;while(!ai&&(n=w.nextNode())){if(n.parentNode.closest('.sk-rot,style'))continue;if(/\bAI\b/.test(n.data)||/\b(blue|red) (you|AI)\b/.test(n.data))st.ai.add(n.data.trim().slice(0,100)+' <'+n.parentNode.className)}
   if(+tl){await sl(2);continue}
   if(X.busy){await sl(1);if(idle>3000){st.hang=s;break}continue}
   if(ai&&!eval(ai)){await sl(1);if(idle>4000){st.hang=s;break}continue}
   if(!ai){const q=now();if(q&&q.s!==seat)st.mis++}
   if(idle>(c.idle||14)){st.forced[g.phase]=(st.forced[g.phase]||0)+1;st.last=s;up(0);await sl(1);idle=0;continue}
   const B=[...el.querySelectorAll('.sk-float button'+(c.btn||''))].filter(q=>!q.disabled&&q.getClientRects().length),svg=el.querySelector('.sk-board svg');
   if(B.length&&Math.random()<.55){const P=B.filter(q=>/primary/.test(q.className)),q=(P.length&&Math.random()<.6?P:B)[Math.floor(Math.random()*(P.length&&0||1)*B.length)]||P[0];const id=Object.values(q.dataset)[0];const l0=g.log.length,p0=g.phase;q.click();if(g.log.length!==l0||g.phase!==p0)st.act[seat][id]=(st.act[seat][id]||0)+1}
   else if(svg){const U=[...svg.querySelectorAll(c.units||'[data-u],[data-id]')];const r=svg.getBoundingClientRect();let x=r.x+r.width*Math.random(),y=r.y+r.height*Math.random();
     if(c.pos&&Math.random()<.6){const L=eval(c.pos),m=svg.getScreenCTM(),q=L[Math.floor(Math.random()*L.length)];if(q){x=q.x*m.a+m.e;y=q.y*m.d+m.f}}
     const t=document.elementFromPoint(x,y);if(t&&svg.contains(t))t.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))}
   await sl(0);
  }
  return {over:X.g&&over(),phase:X.g.phase,turn:X.g.turn||X.g.round,ms:Date.now()-t0,...st,ai:[...st.ai].slice(0,25),res:X.g.res&&X.g.res.txt||X.g.over,log:X.g.log.slice(-5).map(x=>x.t||x)};
 },{c,secs:+secs,tl,ai}).catch(e=>({crash:String(e).slice(0,700)}));
 console.log(`== ${k} ${vw} tl=${tl} ai=${ai}`);console.log(JSON.stringify(r).slice(0,3500));if(errs.length)console.log('ERR',errs.length,[...new Set(errs)].slice(0,4).join('\n'));
 await pg.screenshot({path:`/tmp/b2-${k}-${vw}.png`});await b.close();
})();
