// APP_URL=http://127.0.0.1:4181/geriatrie-app/ node tests/neurogarde-soins.cjs
// Le premier cas est joué depuis l’accueil, dans un profil vierge. Le balayage
// des autres décisions initialise uniquement des positions d’exercice fictives.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const checkScene=require('./neurogarde-frame.cjs');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['127.0.0.1','localhost','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const width=+(process.env.WIDTH||360),height=+(process.env.HEIGHT||760);
const key='evc.garde30.1',cmd=k=>'[data-cmd="'+k+'"]';
const flags=process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl';
const run=async browser=>{
 const {cartSteps,cartFor}=await import('../neurogarde/src/bedside-tools.js');
 const {ids}=await import('../neurogarde/src/programme.js');
 const ctx=await browser.newContext({hasTouch:true,viewport:{width,height},isMobile:width<=850,
   deviceScaleFactor:1,reducedMotion:process.env.MOTION?'no-preference':'reduce'});
 const p=await ctx.newPage();p.setDefaultTimeout(15500);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 if(process.env.SHOTS)fs.mkdirSync(process.env.SHOTS,{recursive:true});
 const l=s=>p.locator(s),tap=k=>l(cmd(k)).tap();
 const shot=async n=>{if(process.env.MOTION)await p.waitForTimeout(1040);await checkScene(p,'care-'+n)};
 const db=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const select=(c,n)=>l('.carePick').filter({hasText:c.options[n].label}).first();
 const stage=async id=>{await l('.careTask').waitFor();await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await l('#panel .eChoice,#panel .carePick,#panel [data-cmd^="pick:"]').count(),0);
  assert.deepEqual(errors,[]);
  assert.equal(await l('#pins .carePick').count(),3);
  const a=await p.evaluate(()=>{
    let all=[...document.querySelectorAll('#pins .carePick')];
    return all.map((b,j)=>{
      const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      return [b.innerText,r.width>=43&&r.height>=43&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&
        b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1&&document.elementFromPoint(x,y)?.closest('button')===b&&
        (j===0||all[j-1].getBoundingClientRect().right<=r.left)]
    });
  });
  assert(a.every(q=>q[1]),id+JSON.stringify(a))
 };
 const direct=async (target,drag)=>{
  // La saisie part du modèle, au-dessus du libellé, puis va vers le lit.
  const box=await target.boundingBox(),v=await l('#world').boundingBox();
  const top=(await l('#room').boundingBox()).height+12;
  const h=box.y-v.y-top-5;
  const lane=Math.min(.369*h,1.17*Math.min(Math.min(935,v.width)/4.08,h/2.96,228));
  const x=box.x+box.width*.5,y=box.y-5-lane*.485;
  const cx=await l('.careDock').evaluate(e=>e.getBoundingClientRect().left+e.getBoundingClientRect().width/2);
  assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'world');
  if(!drag)return p.touchscreen.tap(x,y);
  const session=await ctx.newCDPSession(p);
  const touch=async (type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  await touch('touchStart',x,y);
  const ty=v.y+top+(h-lane)*.5;
  for(let j=1;j<=7;j++)await touch('touchMove',x+(cx-x)*j/7,y+(ty-y)*j/7);
  await touch('touchEnd');await session.detach()
 };
 if(!process.env.SWEEP_ONLY){
  await p.goto(game+'#play:dressing');
  await l(cmd('observe:0')).waitFor();
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  const actual=await p.evaluate(async()=>{
    const r=await caches.match(new URL('game.js',location.href));
    if(!r)return;
    const hash=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
    return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  });
  // Le paquet de prévisualisation réécrit les liens vers l’édition principale.
  const source=process.env.PREVIEW_GAME&&root.hostname==='127.0.0.1'?process.env.PREVIEW_GAME:require.resolve('../neurogarde/game.js');
  assert.equal(actual,require('crypto').createHash('sha256').update(fs.readFileSync(source)).digest('hex'));
  for(const n of [0,1,2]){
    await tap('observe:'+n);await l('.visitCard').waitFor();
    assert((await l('.visitCard').innerText()).includes(ids.dressing.steps[0].entries[n][2]));
    while(await l('[data-cmd^="ask:"]').count()){await l('[data-cmd^="ask:"]').tap();await p.waitForTimeout(350)}
    await l('[data-cmd^="overview:"]').tap()
  }
  await tap('continue');
  await l('#panel .eChoice').filter({hasText:'Stade 3'}).tap();await tap('continue');
  const care=cartSteps.dressing[2];
  await stage('dressing2');await shot('plaie');
  const old=await db(),order=await l('.carePick').allTextContents();
  await direct(select(care,1),false);
  await l('#verdict.stop').waitFor();
  assert((await l('#verdict').innerText()).includes(care.options[1].observation));
  assert.equal(await l('#panel .eGiven,#panel .eFold,#panel [data-cmd=continue]').count(),0);
  assert(!(await l('#panel').innerText()).includes(care.answer));
  await shot('erreur');
  await ctx.setOffline(true);
  await p.reload();await l('#verdict.stop').waitFor();
  assert.deepEqual((await db()).runs.dressing.attempt.failed,[1]);
  await tap('retry');await stage('reprise');
  assert.deepEqual(await l('.carePick').allTextContents(),order);
  assert(await select(care,1).isDisabled());
  await direct(select(care,0),true);
  await l('#verdict.yay').waitFor();
  const once=await db();
  assert.equal(once.runs.dressing.xp-old.runs.dressing.xp,2);
  assert.deepEqual(once.runs.dressing.missed,[2]);
  assert.equal(await l('#pins .carePick').count(),0);
  await shot('alginate');
  await tap('cam:sweep');await tap('cam:sweep');await tap('file');await l('#modal button[aria-label=Fermer]').tap();
  assert.deepEqual((await db()).runs.dressing,once.runs.dressing);
  await p.reload();await l('#verdict.yay').waitFor();
  assert.deepEqual((await db()).runs.dressing,once.runs.dressing);
  assert.equal(await l('.eGiven').innerText(),care.answer);
  await tap('continue');
  for(const n of [3,4,5,6]){
   const c=cartSteps.dressing[n];await stage('dressing'+n);
   if(n===6)await shot('plaque');
   const b=select(c,0);
   if(n===3){await b.focus();await p.keyboard.press('Enter')}
   else if(n===4)await direct(b,false);
   else await b.tap();
   await l('#verdict.yay').waitFor();
   assert.equal(await l('.eGiven').innerText(),c.answer);
   await tap('continue')
  }
  await l('#doseInput').fill('11');await tap('submit');await tap('continue');
  await l('#panel .eChoice').filter({hasText:ids.dressing.steps[8].opts[0]}).tap();
  await tap('continue');await l('.eFinish').waitFor();
  const end=await db();
  assert.equal(end.runs.dressing,undefined);
  assert.deepEqual(end.done.dressing.missed,[2]);
  assert.equal(end.done.dressing.n,end.done.dressing.total-1);
  await l('summary').filter({hasText:'Corrigé du cas'}).tap();
  for(const c of Object.values(cartSteps.dressing))assert((await l('#eHub').innerText()).includes(c.answer));
  console.log('Gisèle, 9 étapes. Mauvais produit, geste tactile, clavier, dossier, relecture, double geste, fin et reprise hors ligne, +2 XP une fois.');
  await ctx.setOffline(false);
 }
 if(!process.env.DRESSING_ONLY){
  await p.goto(game+'#home');await l('.ePage').waitFor();
  const before=await db();
  const rows=Object.entries(cartSteps).flatMap(([id,steps])=>Object.keys(steps).map(i=>[id,+i]));
  let tested=0;
  // Au plus cinq chargements du jeu. Le changement de cas passe par le vrai routeur.
  for(let i=0;i<5;i++){
   const part=Object.entries(cartSteps).filter(([,v])=>Object.keys(v)[i]).map(([id,v])=>[id,+Object.keys(v)[i]]);
   await p.evaluate(([key,part])=>{
    let s=JSON.parse(localStorage[key]);
    for(const [id,i] of part)s.runs[id]={i,correct:0,helped:false,seen:[],missed:[],picked:[],tray:{step:i,order:[2,0,1]}};
    localStorage[key]=JSON.stringify(s)
   },[key,part]);
   await p.reload();await l('.ePage').waitFor();
   for(const [id,n] of part){
    const c=cartFor(ids[id],n),tag=id+'-'+n;
    await p.evaluate(id=>location.hash='play:'+id,id);
    await l(cmd('care:'+id+':'+n+':0')).waitFor();await stage(tag);
    if(process.env.SHOTS||tested===0||id==='heel')await shot(tag);
    assert.deepEqual(await l('.carePick').allTextContents(),[2,0,1].map(j=>c.options[j].label));
    if(['heel','footDM'].includes(id)||id==='dressing'&&n===6){
      const db0=await db(),detail=l(cmd('cam:detail'));
      assert(await detail.isVisible());
      await detail.press('Enter');
      await l('#view.careDetail').waitFor();
      assert.equal(await detail.getAttribute('aria-pressed'),'true');
      assert(!await l('.careDock').isVisible());
      await l(cmd('cam:left')).press('Enter');
      await l(cmd('cam:right')).tap();
      await shot(tag+'-zoom');
      await detail.tap();
      await stage(tag);
      assert.equal(await detail.getAttribute('aria-pressed'),'false');
      assert.deepEqual(await db(),db0,'Une rotation ou un zoom ne valide aucun acte');
    }
    if(id==='heel'&&n===2)await direct(select(c,0),true);
    else await select(c,0).tap();
    if(ids[id].steps[n].kind==='exam'){
      await l(cmd('perform')).waitFor();
      assert.equal(await l('.carePick').count(),0);
    }else{
      await l('#verdict.yay').waitFor();
      assert.equal(await l('.eGiven').innerText(),c.answer);
      if(id==='heel'||process.env.SHOTS)await shot(tag+'-resultat');
    }
    assert.deepEqual(errors,[]);tested++
   }
   await p.evaluate(()=>location.hash='home');await l('.ePage').waitFor()
  }
  assert.equal(tested,rows.length);
  assert.deepEqual((await db()).done,before.done);
  console.log(width+'×'+height,flags,tested+' décisions, une action par zone, libellés accessibles, transitions et témoin terminé inchangé.');
 }
 assert.deepEqual(errors,[]);await ctx.close()
};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[flags]});
 try{await run(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
