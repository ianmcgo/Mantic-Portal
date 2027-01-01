const {chromium}=require('playwright');
const [,,k='vg',G='VP',p='vp',vw='1400',vh='900']=process.argv,url='http://localhost:8765/index.html',sl=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,v)=>console.log(v?'ok  ':'BAD ',n,v===true||v===false?'':JSON.stringify(v));
(async()=>{
 const b=await chromium.launch(),errs=[],P=[],X=[];
 for(let i=0;i<2;i++){const cx=await b.newContext({viewport:{width:+vw,height:+vh},hasTouch:+vw<600});X.push(cx);await cx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await cx.addInitScript(([i,k])=>{if(!localStorage.mantic_net_name){localStorage.setItem('mantic_net_name',['Ann','Bob'][i]);localStorage.setItem('mantic_pnp_time','30');if(!i)localStorage.setItem('ewp.game',JSON.stringify(k))}},[i,k]);const q=await cx.newPage();q.on('pageerror',e=>errs.push(i+String(e.stack).slice(0,400)));P.push(q)}
 for(const q of P)await q.addInitScript(()=>{window.ASK=()=>{const r=NET_R[NET.k];return r.mir?!netMirOff():!!r.X.ask};window.WAIT=()=>{const r=NET_R[NET.k];return r.mir?netMirOff():!!r.X.wait}});
 const [A,B]=P,g=(q,f)=>q.evaluate(`(()=>{const X=${G};return ${f}})()`);
 await A.goto(url);await A.evaluate(k=>{store(false,'ewp.game',k)},k);await A.goto(url);if(process.env.PREF)for(const[i,q]of P.entries()){if(i)await q.goto(url);await q.evaluate(require('fs').readFileSync(process.env.PREF,'utf8').replace(/SEED/g,String(i*2)))}await A.evaluate(`${p}Open()`);
 await A.screenshot({path:`/tmp/f-${k}-ai-${vw}.png`});
 await A.click('[data-pcmode=net]');await A.screenshot({path:`/tmp/f-${k}-setup-${vw}.png`});
 await A.click('[data-pcnet=open]');await A.screenshot({path:`/tmp/f-${k}-start-${vw}.png`});
 await A.click('[data-pcnet=host]');await A.waitForSelector('.pc-qr');await A.screenshot({path:`/tmp/f-${k}-host-${vw}.png`});
 const qr=await A.evaluate(async()=>{const s=new XMLSerializer().serializeToString(document.querySelector('.pc-qr')).replace('<svg','<svg width="500" height="500"'),im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(s.includes('xmlns')?s:s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));await im.decode();const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,640,480);x.translate(330,240);x.rotate(.12);x.drawImage(im,-160,-160,320,320);const q=jsQR(x.getImageData(0,0,640,480).data,640,480);return q&&q.data});
 const link=await A.evaluate(()=>netLink());ok('QR read back, rotated and small',qr===link);
 await B.goto(link);await B.waitForSelector('.pc-qr',{timeout:9000});ok('invitation link opens the right game',await B.evaluate(()=>game)===k);
 await B.screenshot({path:`/tmp/f-${k}-reply-${vw}.png`});
 const rep=await B.evaluate(()=>netLink());
 const A2=await X[0].newPage();await A2.goto(rep);await A2.waitForSelector('.pc-pass');await A2.screenshot({path:`/tmp/f-${k}-tab-${vw}.png`});
 await A.waitForFunction(()=>NET.up,null,{timeout:12000});await B.waitForFunction(()=>NET.up);await A2.close();ok('reply link in a second tab links up',true);
 await sl(400);await A.screenshot({path:`/tmp/f-${k}-lobbyA-${vw}.png`});await B.screenshot({path:`/tmp/f-${k}-lobbyB-${vw}.png`});
 ok('joiner cannot start',!(await B.isVisible('.pc-go .sk-big')));ok('host can start',await A.isVisible('.pc-go .sk-big'));
 await A.click('.pc-go .sk-big');await sl(1200);
 ok('both in the game',await g(A,'X.g.pnp.seat')===0&&await g(B,'X.g.pnp.seat')===1);
 ok('clock',await g(A,'[X.g.pnp.tl,document.querySelector(".pc-clock")&&document.querySelector(".pc-clock").textContent]'));
 const act=async()=>(await g(A,'ASK()'))?0:1;
 let who=await act();await P[who].evaluate(()=>{const c=pcClockOf(PNP.g);c.left=300;c.at=Date.now()});let n0=await g(A,'NET.n');await sl(2500);
 ok('time out while linked is played and sent',await g(A,'NET.n')>n0&&await g(A,'netHash(X.g)')===await g(B,'netHash(X.g)'));
 await sl(300);who=await act();const o=1-who;
 await P[who].evaluate(()=>{NET.pc.close();netLost(1)});await sl(700);
 ok('other side sees the loss',await g(P[o],'[NET.up,NET.show,ASK()]'));await P[o].screenshot({path:`/tmp/f-${k}-lost-${vw}.png`});
 n0=await g(P[o],'NET.n');const nw=await g(P[who],'NET.n');
 await P[who].evaluate(()=>{const c=pcClockOf(PNP.g);c.left=-50;c.at=Date.now()});await P[o].evaluate(()=>{const c=pcClockOf(PNP.g);c.left=-50;c.at=Date.now();NET.lost=Date.now()-13000});await sl(2500);
 ok('the one still there passes the missing player',[n0,await g(P[o],'NET.n'),await g(P[o],'WAIT()')]);ok('the missing player is held',await g(P[who],'NET.n')===nw);
 const re=async(h,j)=>{for(const q of P)await q.evaluate(()=>{NET.show=true;netDraw()});for(const q of P)if(await q.isVisible('[data-pcnet=again]'))await q.click('[data-pcnet=again]');await h.click('[data-pcnet=host]');await h.waitForSelector('.pc-qr');await j.fill('#pcNet textarea',await h.evaluate(()=>NET.code));await j.click('[data-pcnet=use]');await j.waitForSelector('.pc-qr');await h.fill('#pcNet textarea',await j.evaluate(()=>NET.code));await h.click('[data-pcnet=use]');await h.waitForFunction(()=>NET.up);await j.waitForFunction(()=>NET.up);await sl(700)};
 await re(B,A);ok('same game after linking again the other way round',await g(A,'netHash(X.g)')===await g(B,'netHash(X.g)')&&await g(A,'NET.n')===await g(B,'NET.n'));
 ok('sides kept',await g(A,'X.g.pnp.seat')===0&&await g(B,'X.g.pnp.seat')===1);
 await B.screenshot({path:`/tmp/f-${k}-game-${vw}.png`});
 if(k!=='ew')for(const q of P){await q.keyboard.press('Escape')}
 await B.evaluate(([p,k])=>{const e=document.createElement('button');e.dataset[p]='surryes';document.querySelector('.sk.open').appendChild(e);e.click()},[process.env.DA||p,k]);await sl(900);
 ok('surrender reaches the other device',await g(A,'[X.g.phase,X.g.over&&X.g.over.w,X.g.over&&X.g.over.txt]'));
 await A.screenshot({path:`/tmp/f-${k}-over-${vw}.png`});
 for(const q of [A,B]){await q.evaluate(([p,ng])=>{const e=document.createElement('button');e.dataset[p]=ng;document.querySelector('.sk.open').appendChild(e);e.click()},[process.env.DA||p,k==='ew'?'new':'newgame']);await sl(300)}
 await sl(300);const h=await g(A,'NET.side')===0?A:B,j=h===A?B:A;ok('back to the lobby, still linked',await h.isVisible('.pc-go .sk-big')&&!(await g(A,'X.g'))&&await g(A,'NET.up'));
 await h.click('.pc-go .sk-big');await sl(900);ok('second game runs',await g(j,'X.g.pnp.seat')===1&&await g(A,'netHash(X.g)')===await g(B,'netHash(X.g)'));
 await h.evaluate(([p,ng])=>{const e=document.createElement('button');e.dataset[p]=ng;document.querySelector('.sk.open').appendChild(e);e.click()},[process.env.DA||p,k==='ew'?'new':'newgame']);await sl(500);ok('leaving a running game tells the other player',!(await g(j,'X.g')));
 await j.setViewportSize({width:390,height:844});await j.evaluate(()=>{NET.show=true;netDraw()});await j.screenshot({path:`/tmp/f-${k}-port-${vw}.png`});
 console.log(k,vw,'ERR',JSON.stringify([...new Set(errs)]));await b.close();
})().catch(e=>{console.log('FAIL',String(e.stack).slice(0,700));process.exit(1)});
