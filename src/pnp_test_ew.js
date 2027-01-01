const {chromium}=require('playwright');
(async()=>{const [,,secs='45',vw='1400',vh='900',set='{}',mode='pnp',shot='']=process.argv,c=JSON.parse(process.env.CX);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:+vw,height:+vh}}),errs=[];pg.on('pageerror',e=>errs.push(String(e.stack).slice(0,500)));
await pg.route(/^https?:/,r=>r.abort());
await pg.addInitScript(m=>{const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,Math.min(ms||0,3),...a);localStorage.setItem('mantic_pnp_on',m==='ai'?'0':'1');localStorage.setItem('mantic_pnp_names','["Ann","Bob"]')},mode);
await pg.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await pg.evaluate(()=>{game='ew'});await pg.evaluate(c.pre);
await pg.evaluate(`skOpen();Object.assign(SK.setup,${set});${c.start}`);
const r=await pg.evaluate(async({secs,ai})=>{
 const T={n:[{},{}],mis:0,bad:[],ai:new Set(),games:0,res:[]},sl=()=>new Promise(r=>setTimeout(r,0)),q=s=>document.querySelector('#sk '+s),t0=Date.now();
 const bump=k=>{const s=skMe();T.n[s][k]=(T.n[s][k]||0)+1};
 const clk=k=>{const e=q(`[data-sk="${k}"]`);if(!e){T.bad.push('nobtn '+k+' '+SK.g.phase+SK.g.step);return 0}bump(k);e.click();return 1};
 const see=()=>{if(ai)return;const w=document.createTreeWalker(q(''),4);let n;while(n=w.nextNode()){if(/\bAI\b/.test(n.data)&&!n.parentNode.closest('.sk-rot,style'))T.ai.add(n.data.slice(0,90))}};
 if(SK.g)SK.g.show=[false,false];let last='',same=0,i=0;
 while(Date.now()-t0<secs*1000){
  const cv=document.querySelector('#pcPass [data-pcpass=go]');if(cv)cv.click();
  const g=SK.g;if(!g)break;g.show=[false,false];if(i++%15===0)see();
  if(g.phase==='over'){T.games++;T.res.push(g.round+':'+g.vp+(g.surr!=null?'s':''));see();if(T.games>=2)break;clk('again');continue}
  const sg=g.log.length+g.phase+g.step+g.turn+g.actN+g.cp+(g.pile||[]).length+(g.tkS||0)+skMe();if(sg===last){if(++same>400){T.stuck=sg+JSON.stringify(SK.run&&SK.run.ask);break}}else{same=0;last=sg}
  if(SK.busy||(ai&&g.turn===1&&['move','overwatch','shoot','fight'].includes(g.phase)&&!g.step&&!(SK.run&&SK.run.ask))){await sl();continue}
  const me=skMe(),nw=skNow();if(!ai&&nw&&nw.s!==g.pnp.seat)T.mis++;
  if(SK.run&&SK.run.ask){bump('ask:'+SK.run.ask.t);q(`[data-sk="${Math.random()<.7?'foyes':'fono'}"]`).click();await sl();continue}
  const p=g.phase,st=g.step;
  if(st==='pile'){if(Math.random()<.3)clk('pileauto');clk('pilego');if(same>20)skPileOut();}
  else if(st==='consol')clk('consolskip');
  else if(st==='msold'||st==='disemb'){if(st==='disemb'){const u=skUnit(SK.sel);let done=0;if(u){for(let k=0;k<12&&!done;k++){const tr=skUnit(g.disT),a=k/12*6.28,pv=skHeldPV(u,null,{x:tr.x+Math.cos(a)*6,y:tr.y+Math.sin(a)*6});if(pv.ok){SK.pv=pv;skRender();clk('disgo');done=1}}}if(!done)clk('disno')}else clk('msno')}
  else if(st==='cunning'){const u=skCunTargets(me)[0];if(u&&Math.random()<.7){SK.sel=u.id;skRender();const e=q('[data-skcun]');bump('cun');e.click()}else clk('cunskip')}
  else if(st==='zone')clk(Math.random()<.5?'zkeep':'zswap');
  else if(p==='objs')clk('autoobj');
  else if(p==='deploy'){const u=skDeployable(me)[0];if(!u)clk('begin');else if(skOff(me).length>2){if(Math.random()<.4&&!skRsvWhy(u)){SK.sel=u.id;skRender();clk('rsv')}else{skDeployOne(u);const x=u.x,y=u.y;u.x=u.y=-50;SK.sel=u.id;SK.pv={x,y,ok:true};skRender();clk('place')}}else clk('autodep')}
  else if(p==='scout'){const u=skScoutOpts(me)[0];SK.sel=u.id;const pl=skAIMovePlan(u,false,{max:skQ(u).spr,after:'none'});if(pl.k==='move'){SK.pv={x:pl.x,y:pl.y,ok:true};skRender();clk('scgo')}else clk('scskip')}
  else if(p==='tokens'){Object.keys(g.ptok).forEach(id=>{const u=skUnit(id);if(u.side===me)g.ptok[id]=skTokOpts(u).includes('S')&&Math.random()<.5?'S':skAIToken(u)});if(!ai){const un=q('.sk-roster');if(un&&/Hidden/.test(un.textContent)===false)T.bad.push('hidden?')}clk('reveal')}
  else if(st==='order')clk(Math.random()<.5?'first':'second');
  else if(st==='endord')clk('eofirst');else if(st==='endso'){const e=q('[data-skmp]');if(e){bump('mp');e.click()}else clk('endsodone')}
  else if(st==='courage'){const e=q('[data-skcour]');if(e&&Math.random()<.8){bump('cour');e.click()}else clk('courdone')}
  else if(p==='end'){const e=q('[data-sk^="tah:"]');if(e&&Math.random()<.6){bump('tah');e.click()}else clk('next')}
  else{const el=skElig(me);if(!el.length){await sl();continue}
   const u=el.find(x=>x.id===g.actU)||el.find(x=>x.tok.includes('S')&&!skHeld(x))||el[0];SK.sel=u.id;SK.pv=null;skRender();if(Math.random()<.3&&q('[data-sk="kg"]')){const k=q('[data-sk="kg"]');k.checked=true;k.dispatchEvent(new Event('change',{bubbles:true}));bump('kg')}
   if(p==='move'){
    if(skHeld(u)){let d=0;for(let k=0;k<40&&!d;k++){const pv=skHeldPV(u,null,{x:Math.random()*72,y:Math.random()*48});if(pv.ok){SK.pv=pv;skRender();clk('domove');bump('held');d=1}}if(!d)clk('stay')}
    else{const so=[...document.querySelectorAll('#sk .sk-float [data-skso],#sk .sk-float [data-skur]')];if(so.length&&Math.random()<.25){bump('so');so[Math.floor(Math.random()*so.length)].click();await sl();continue}
     const a=u.tok.includes('S')&&!u.eng.length?skAIMovePlan(u,true):null;if(a&&a.k==='assault'){SK.pv=skMovePV(u,a.t,a.t);skRender();if(SK.pv.ok)bump('assault');clk(SK.pv.ok?'domove':'stay')}
     else{const m=skAIMovePlan(u);if(m.k==='move'){SK.pv=skMovePV(u,null,m);skRender();clk(SK.pv.ok?'domove':'stay')}else clk('stay')}}}
   else if(skFightsNow(u))clk('fight');
   else{let be=null,v=0;g.units.forEach(e=>{if(e.side!==me&&skAlive(e)){const pl=skPlan(u,e,{only:skPWOnly(u,e,{})});if(pl.ok&&pl.ev>=v){v=pl.ev;be=e}}});if(be){SK.pv={target:be.id,modes:{}};skRender();clk('fire')}else clk('hold')}}
  await sl();
 }
 return {...T,ai:[...T.ai].slice(0,15),bad:[...new Set(T.bad)].slice(0,8),round:SK.g&&SK.g.round,ph:SK.g&&SK.g.phase,ms:Date.now()-t0,log:SK.g&&SK.g.log.slice(-3).map(x=>x.t),you:SK.g&&!ai?SK.g.log.filter(l=>/\b[Yy]ou(r|rs)?\b/.test(l.t)||/\bAI\b/.test(l.t)||/\b(Ann|Bob) (win|have|go|choose|deploy|keep|take|gain)\b/.test(l.t)).slice(0,4).map(l=>l.t):0};
},{secs:+secs,ai:mode==='ai'}).catch(e=>({crash:String(e.stack).slice(0,900)}));
console.log(`== ${mode} ${vw} ${set}\n`+JSON.stringify(r).slice(0,2600));if(errs.length)console.log('ERR',errs.length,[...new Set(errs)].slice(0,3).join('\n'));
if(shot)await pg.screenshot({path:shot});await b.close()})()
