const {chromium}=require('playwright'),url='http://localhost:8765/index.html',ok=(n,v)=>console.log(v?'ok  ':'BAD ',n);
const UA={ios:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',and:'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'};
(async()=>{
 const b=await chromium.launch();
 const run=async(k,ua,ub,vw,vh)=>{
  const errs=[],P=[];for(const u of[ua,ub]){const c=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,...(u?{userAgent:UA[u]}:{})});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>errs.push(String(e)));P.push(q)}
  const[A,B]=P,T=`${k} ${vw} `;await A.goto(url);await A.evaluate(k=>{store(false,'ewp.game',k)},k);await A.goto(url);
  await A.evaluate(k=>{NET.k=k;NET.show=true;NET.step='start';netDraw()},k);await A.click('[data-pcnet=host]');await A.waitForSelector('.pc-qr');
  const get=q=>q.evaluate(()=>{const h=[...document.querySelectorAll('#pcNet .pc-nb a')].map(a=>a.getAttribute('href'));return{sms:h[0],mail:h[1],tgt:document.querySelector('#pcNet .pc-nb a').target,link:netLink(),over:document.querySelector('#pcNet .pc-pb').scrollWidth-document.querySelector('#pcNet .pc-pb').clientWidth}});
  const chk=(h,u,w)=>{const s=decodeURIComponent(h.sms.split('body=')[1]),m=new URL(h.mail);ok(T+w+' text link',h.sms.startsWith(u==='ios'?'sms:&body=':'sms:?body=')&&s.endsWith(h.link));ok(T+w+' email link',m.searchParams.get('body').includes(h.link)&&!!m.searchParams.get('subject'));ok(T+w+' new tab only on a computer',(h.tgt==='_blank')===!u);ok(T+w+' fits',h.over<=0);return[s,m.searchParams.get('body')]};
  const a=await get(A),[s]=chk(a,ua,'invitation');await A.screenshot({path:`/tmp/s-${k}-host-${vw}.png`});
  ok(T+'finds the code in a whole message',await B.goto(url).then(()=>B.evaluate(([s,l])=>{const c=l.split('=')[1];return[s,s+'\nSent from my iPhone','> '+s+'\n\n--\nAnn',c,'paste this code:\n'+c+'\nSent from my iPhone',l.slice(0,120)+'\n'+l.slice(120)].every(x=>netFind(x)===c)},[s,a.link])));
  await B.goto(s.match(/https?:\S+/)[0]);await B.waitForSelector('.pc-qr');const r=await get(B),[,m]=chk(r,ub,'reply');await B.screenshot({path:`/tmp/s-${k}-reply-${vw}.png`});
  await A.fill('#pcNet textarea',m+'Sent from my iPhone');await A.click('[data-pcnet=use]');await A.waitForFunction(()=>NET.up,null,{timeout:12000});ok(T+'whole email pasted links up',true);
  const C=await(await b.newContext({viewport:{width:vw,height:vh}})).newPage();await C.goto(r.link);await C.waitForSelector('.pc-pass');await C.screenshot({path:`/tmp/s-${k}-other-${vw}.png`});
  console.log(T+'errors',JSON.stringify(errs));
 };
 await Promise.all([run('vg',null,null,1400,900),run('hf','ios','and',390,844),run('ew','and','ios',390,844)]);await b.close();
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
