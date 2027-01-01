const {chromium}=require('playwright');
const C={
 aw:{G:'AWP',p:'awp',el:'awp',turn:'awpAIPick()',start:'awpStart()',open:'awpOpen()',shot:'aw'},
 ff:{G:'FQ',p:'fq',el:'fq',turn:'fqAIPick()',start:'fqStart()',open:'fqOpen()'},
 vg:{G:'VP',p:'vp',el:'vp',turn:'vpAIPick()',start:'vpStart()',open:'vpOpen()'},
 db:{G:'BP',p:'bp',el:'bp',turn:'bpAiPick(BP.ask.side)',start:'bpStart()',open:'bpOpen()'},
 ds:{G:'DGP',p:'dgp',sd:'dgpWho',el:'dgp',turn:'dgpAIPick(DGP.ask.team)',start:'dgpStart()',open:'dgpOpen()'},
 hf:{G:'FP',p:'fp',el:'fp',turn:'fpAIPick()',dp:'fpAIDeploy(a.side);fpAnswer(true)',start:'fpStart()',open:'fpOpen()'},
 dz:{G:'ZP',p:'zp',el:'zp',turn:'zpAIPick()',dp:'zpFill(a.side);zpAnswer(true)',start:'zpStart()',open:'zpOpen()'},
 ss:{G:'SSP',p:'ssp',sd:'(s=>s===SSP.g.me?0:1)',el:'ssp',turn:'sspAIPick(SSP.ask)',start:'sspStart()',open:'sspOpen()'},
};
(async()=>{
 const [,,k,secs='60',vw='1400',vh='900',set='{}',tl='0']=process.argv; const c=C[k];
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:+vw,height:+vh}});
 const errs=[]; pg.on('pageerror',e=>errs.push(String(e.stack).slice(0,500)));
 await pg.route(/^https?:/,r=>r.abort());
 await pg.addInitScript(tl=>{if(+tl){const si=window.setInterval;window.setInterval=(f,m)=>si(f,Math.min(m,4))}const st=window.setTimeout;window.setTimeout=(f,m,...a)=>st(f,Math.min(m||0,5),...a);localStorage.setItem('mantic_pnp_on','1');localStorage.setItem('mantic_pnp_time',tl);localStorage.setItem('mantic_pnp_names','["Ann","Bob"]');},tl);
 await pg.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');
 await pg.evaluate(k=>{try{game=k}catch(e){}},k);
 await pg.evaluate(`${c.G}.show=false; ${c.open}; Object.assign(${c.G}.setup, ${set}); ${c.start}`);
 await pg.evaluate(()=>{const b=document.querySelector('[data-ssp=told]');if(b)b.click()}); if(!(await pg.evaluate(`!!(${c.G}.g&&${c.G}.g.pnp)`))){console.log('NO PNP',errs);process.exit(1)}
 const r=await pg.evaluate(async({c,secs})=>{
  const G=eval(c.G),el=()=>document.getElementById(c.el),sl=ms=>new Promise(r=>setTimeout(r,ms)),st={turn:[0,0],click:[{},{}],fb:[{},{}],cover:0,ai:new Set(),stuck:0,you:new Set()};
  if(c.idle){G.g.pnp.tl=.001;const q=G.g.pnp;if(q.tk)q.tk.left=1;if(q.ck)q.ck.left=1;}const t0=Date.now();let same=0,last=null,rnd=Math.random,lastShot=null;
  while(Date.now()-t0<secs*1000&&G.g&&!(G.g.over||G.g.phase==='over')){
   const cov=document.querySelector('#pcPass [data-pcpass=go]'); if(cov){st.cover++;cov.click();}
   const a=G.ask; if(!a){await sl(1);if(++st.stuck>4000){st.hang=JSON.stringify({p:G.g.phase,s:G.g.side});break}continue} st.stuck=0;
   const seat=G.g.pnp.seat,side=a.side!=null?a.side:a.team!=null?a.team:G.g.side; if(seat!==(c.sd?eval(c.sd)(side):side))st.mis=(st.mis||0)+1;
   const E=el(); if(!E){st.noel=1;break}
   const w=document.createTreeWalker(E,4);let n;while(n=w.nextNode()){if(n.parentNode.closest('.sk-rot,style'))continue;const s=n.data;if(/\bAI\b/.test(s))st.ai.add(s.trim().slice(0,90)+' <'+n.parentNode.className);}
   E.querySelectorAll('.sk-lb3,.sk-llog,.sk-log').forEach(q=>{const m=q.textContent.match(/.{0,30}\b[Yy]ou\b.{0,30}/g);if(m)m.forEach(x=>st.you.add(x))});
   if(a===last)same++;else{same=0;last=a;st.turn[seat]++}
   if(c.idle){await sl(2)} else if(same<12&&rnd()<.75){
     const B=[...E.querySelectorAll('.sk-float button, .awp-evb button')].filter(q=>!q.disabled&&q.getClientRects().length);
     const U=[...E.querySelectorAll('.sk-board svg [data-u]')];
     const M=B.filter(q=>/^(go|fire|dep|free|walk|enter|foe|opt)$/.test(Object.values(q.dataset)[0]+''));if(M.length&&rnd()<.85){const q=M[0],id=Object.values(q.dataset)[0];q.click();if(G.ask!==a)st.click[seat][id]=(st.click[seat][id]||0)+1;}else if(B.length&&(rnd()<.4||!U.length)){let q=B[Math.floor(rnd()*B.length)];for(let z=0;z<3&&/^(end|next|finish|skip|depall|pass|tox|tx|mx|noise)/.test(Object.values(q.dataset)[0]+'');z++)q=B[Math.floor(rnd()*B.length)];const id=Object.values(q.dataset).slice(0,3).join(':').replace(/u?\d+/g,'#').slice(0,24);q.click();if(G.ask!==a)st.click[seat][id]=(st.click[seat][id]||0)+1;}
     else{const svg=E.querySelector('.sk-board svg');if(svg){let x,y;if(U.length&&rnd()<.6){const r=U[Math.floor(rnd()*U.length)].getBoundingClientRect();x=r.x+r.width/2;y=r.y+r.height/2}else{const r=svg.getBoundingClientRect();x=r.x+r.width*rnd();y=r.y+r.height*rnd()}
       const t=document.elementFromPoint(x,y);if(t&&svg.contains(t))t.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}));}}
   } else { const key=a.k; st.fb[seat][key]=(st.fb[seat][key]||0)+1;
     if(a.k==='dep'&&c.dp){eval(c.dp)} else if(a.k==='dep'&&a.ai===undefined){eval(c.p+'Answer')({all:1})} else if(a.k==='turn'){eval(c.p+'Answer')(eval(c.turn))} else if(c.dep&&a.k===c.dep){eval(c.depf)} else if(a.ai!==undefined){eval(c.p+'Answer')(typeof a.ai==='function'?a.ai():a.ai)} else if(a.card){eval(c.p+'Answer')(0)} else {const d=E.querySelector('[data-'+c.attr+'="'+c.depb+'"]');st.nofb=a.k;if(window.__dep)window.__dep();}
   }
   await sl(0);
  }
  return {over:G.g&&G.g.over,phase:G.g&&G.g.phase,round:G.g&&(G.g.round||G.g.rush),ms:Date.now()-t0,...st,ai:[...st.ai].slice(0,40),you:[...st.you].slice(0,20),log:G.g.log.slice(-25).map(x=>x.t)};
 },{c:{...c,idle:+tl,...(process.env.CX?JSON.parse(process.env.CX):{})},secs:+secs}).catch(e=>({crash:String(e).slice(0,600)}));
 console.log(JSON.stringify(r,null,1).slice(0,7000)); console.log('ERR',errs.length,[...new Set(errs)].slice(0,5).join('\n'));
 await pg.screenshot({path:`/tmp/pnp-${k}-${vw}.png`}); await b.close();
})();
