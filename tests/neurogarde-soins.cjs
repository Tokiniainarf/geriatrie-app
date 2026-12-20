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
  await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:root.hostname==='tokiniainarf.github.io'?60000:15500});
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
  const {writtenCare}=await import('../neurogarde/src/skin-cases.js');
  const label=t=>p.getByRole('button',{name:t,exact:true});
  async function stable(){
   await p.waitForFunction(()=>!document.getElementById('view').classList.contains('showGesture'));
  }
  async function valid(id,i,n=0,keyboard=false){
   const s=ids[id].steps[i],t=s.treatment;
   if(t?.arrival||t?.remove){
    const show='wound:'+id+':'+i+':'+(t.remove?'open':'lift');
    assert.equal(await l('.wProduct,.wStage,.wAction').count(),0);
    if(keyboard)await l(cmd(show)).press('Enter');else await tap(show);
    await stable();
    assert.equal(await l(cmd(show)).count(),0);
    if(t.before){
      const before=await db();
      await tap('wound:'+id+':'+i+':before');
      assert.equal(await l('#panel .wProduct,.wAction,.wStage').count(),0);
      await tap('wound:'+id+':'+i+':before');
      assert.deepEqual((await db()).runs[id],before.runs[id]);
    }
   }
   if(s.scale){
     assert.equal(await l('.wScale li').count(),s.scale.rows.length);
     await l('#panel '+cmd('wScales')).tap();assert.match(await l('#modal').innerText(),/Waterlow/);
     await l('#modal button[aria-label=Fermer]').tap();
     await l('#doseInput').fill(String(s.value));await tap('submit');
   }else if(cartFor(ids[id],i)){
     const a=cartFor(ids[id],i);
     await stage(id+i);await select(a,n).tap();
   }else{
     const choice=label(s.opts[n]);
     if(t?.equipment){
       assert.equal(await l('.wProduct').count(),s.opts.length);
       assert.equal(await l('.wDo,[data-cmd*=":take:"],.wChosen').count(),0);
       assert.equal(await l('.wProduct svg').count(),s.opts.length)
     }
     if(keyboard)await choice.press('Enter');else await choice.tap();
     // Un seul choix lance le soin. Il ne faut ni seconde sélection ni
     // confirmation pour que le résultat soit acquis.
     assert.equal(await l('.wProduct,.wStage,.wAction,.wDo').count(),0);
     if(process.env.MOTION&&t?.equipment){
       assert(await l('.showGesture').isVisible());
       assert(!await l('#verdict').isVisible());
       assert(!(await l('#panel').innerText()).includes(s.ask));
       assert(!(await l('#panel').innerText()).includes('Réponse type EVC'));
     }
   }
   await l('#verdict.yay').waitFor();
   const r=(await db()).runs[id];
   assert.equal(r.i,i,id+' · '+i);
   if(t){
     assert.equal(r.careNotes[i].n,n);
     assert.equal(await l('.eGiven').innerText(),writtenCare(s,n));
     assert.equal(await l('.wChosen').count(),0);
     if(t.equipment)assert.equal(await l('.eVHead b').innerText(),s.opts[n]);
   }
   if((id==='heel'&&[0,2,14,16,19,21].includes(i))||(id==='dressing'&&[2,3,7,8,11,17,18,19].includes(i)))await shot(id+'-'+i);
  }
  const decision=async (id,i,n=0,keyboard=false)=>{
    try{await valid(id,i,n,keyboard);await tap('continue')}
    catch(e){console.error(id,i,(await l('#panel').innerText()).slice(0,236));throw e}
  };
  await decision('dressing',1);
  const care=ids.dressing.steps[2];
  const old=await db(),order=await l('.wProduct').allTextContents();
  assert.equal(order.length,9);await shot('plaie');
  await label(care.opts[1]).tap();
  await l('#verdict.stop').waitFor();
  assert((await l('#verdict').innerText()).includes(care.treatment.errors[1]));
  assert.equal(await l('#panel .eGiven,#panel .eFold,#panel [data-cmd=continue]').count(),0);
  assert(!(await l('#panel').innerText()).includes(care.treatment.answer));
  await shot('erreur');
  await ctx.setOffline(true);
  await p.reload();await l('#verdict.stop').waitFor();
  assert.deepEqual((await db()).runs.dressing.attempt.failed,[1]);
  await tap('retry');
  assert.deepEqual(await l('.wProduct').allTextContents(),order);
  assert(await l('[data-material=gel]').isDisabled());
  await valid('dressing',2);
  const once=await db();
  assert.equal(once.runs.dressing.xp-old.runs.dressing.xp,2);
  assert.deepEqual(once.runs.dressing.missed,[2]);
  await tap('wound:dressing:2:replay');await stable();
  await tap('wound:dressing:2:replay');await stable();
  await tap('file');await l('#modal button[aria-label=Fermer]').tap();
  assert.deepEqual((await db()).runs.dressing,once.runs.dressing);
  await p.reload();await l('#verdict.yay').waitFor();
  assert.deepEqual((await db()).runs.dressing,once.runs.dressing);
  assert.equal(await l('.eGiven').innerText(),care.treatment.answer);
  await tap('continue');
  for(let i=3;i<ids.dressing.steps.length;i++){
    const s=ids.dressing.steps[i];
    const other=process.env.ALT?Object.keys(s.treatment?.also||{})[0]:null;
    const n=other?s.treatment.equipment.indexOf(other):0;
    await decision('dressing',i,n,[3,7,13,19].includes(i));
  }
  await l('.eFinish').waitFor();
  const end=await db();
  assert.equal(end.runs.dressing,undefined);
  assert.deepEqual(end.done.dressing.missed,[2]);
  assert.equal(end.done.dressing.n,end.done.dressing.total-1);
  await l('summary').filter({hasText:'Corrigé du cas'}).tap();
  const full=await l('#eHub').innerText();
  for(const [i,s] of ids.dressing.steps.entries()){
    if(s.treatment)assert(full.includes(writtenCare(s,end.done.dressing.careNotes[i].n)),s.ask)
  }
  console.log('Gisèle, 24 étapes, un seul appui par geste, erreur, dossier, relecture et reprise hors ligne, +2 XP une fois.');
  await p.goto(game+'#topic:skin');await l(cmd('play:heel')).first().waitFor();
  assert.equal(await l(cmd('play:sacrum')).count(),0);
  await l(cmd('play:heel')).first().tap();
  for(let i=0;i<ids.heel.steps.length;i++){
    if(i===14){
      await tap('wound:heel:14:kit');assert.match(await l('#modal').innerText(),/Hydrocellulaire/);
      await l('#modal button[aria-label=Fermer]').tap();
      assert.equal(await l('.wProduct').count(),6);
      await p.reload();await l('.wProduct').first().waitFor();
    }
    await decision('heel',i,0,[1,5,11,16,22].includes(i))
  }
  await l('.eFinish').waitFor();
  const heel=await db();
  assert.equal(heel.done.heel.total,23);assert.equal(heel.done.heel.n,23);
  assert.deepEqual(heel.done.dressing,end.done.dressing);
  assert.equal(heel.runs.heel,undefined);
  console.log('Emma, 23 étapes du réveil à la réadaptation, talon et sacrum, Norton, chariot, clavier, tactile, fin hors ligne et témoin Gisèle inchangé.');
  await ctx.setOffline(false);
 }
 if(!process.env.DRESSING_ONLY){
  await p.goto(game+'#home');await l('.ePage').waitFor();
  const before=await db();
  const active=Object.entries(cartSteps).filter(([id])=>id!=='sacrum');
  const rows=active.flatMap(([id,steps])=>Object.keys(steps).map(i=>[id,+i]));
  let tested=0;
  // Au plus cinq chargements du jeu. Le changement de cas passe par le vrai routeur.
  for(let i=0;i<Math.max(...active.map(([,v])=>Object.keys(v).length));i++){
   const part=active.filter(([,v])=>Object.keys(v)[i]).map(([id,v])=>[id,+Object.keys(v)[i]]);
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
    if(id==='footDM'){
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
      await l('#verdict.yay').waitFor({timeout:20000});
      assert.equal(await l(cmd('perform')).count(),0);
      assert.equal(await l(cmd('examReplay')).count(),1);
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
