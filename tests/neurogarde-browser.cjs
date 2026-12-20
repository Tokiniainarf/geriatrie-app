// Exécuter avec Playwright et une compilation locale déjà servie.
// APP_URL=http://127.0.0.1:4174/ node tests/neurogarde-browser.cjs
// CPU=1 teste le moteur de secours. PREVIEW=1 teste l'édition privée allégée.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const checkScene=require('./neurogarde-frame.cjs');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4174/');
assert(['localhost','127.0.0.1','[::1]'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const cpu=!!process.env.CPU,preview=!!process.env.PREVIEW;
const dbKey='evc.garde30.1';
const target=n=>'[data-object="'+n+'"]';
const cmd=k=>'[data-cmd="'+k+'"]';
async function session(browser,width,height){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<851,hasTouch:true,deviceScaleFactor:1});
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(27000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===root.origin)errors.push(r.status()+' '+r.url())});
 const loc=q=>page.locator(q),tap=q=>loc(q).tap(),action=k=>tap(cmd(k));
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),dbKey);
 const capture=async name=>{await page.waitForTimeout(540);await checkScene(page,name)};
 const ready=async i=>{
  await loc('[data-cmd^="object:'+i+':"]').first().waitFor();
  await page.waitForFunction(()=>[...document.querySelectorAll('#pins button')].every(b=>b.style.transform));
  await page.evaluate(()=>document.fonts.ready);
  const hits=await page.evaluate(()=>{
   const bounds=document.querySelector('#view').getBoundingClientRect();
   const rects=[...document.querySelectorAll('#pins button')].map(b=>b.getBoundingClientRect());
   return rects.filter((a,j)=>a.left<bounds.left||a.top<bounds.top||a.right>bounds.right||
    a.bottom>bounds.bottom||a.width<43||a.height<43||rects.slice(j+1).some(b=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1));
  });
  assert.equal(hits.length,0,'Étiquette coupée ou superposée à l’étape '+(i+1)+' '+JSON.stringify(hits));
  assert.equal(await loc('#panel [data-cmd^="pick:"],#panel [data-cmd^="object:"],#panel [data-cmd^="observe:"],#panel [data-cmd^="lab:"]').count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 };
 const tapModel=async n=>{
  const [x,y,under]=await loc(target(n)).evaluate(b=>{
   const r=b.getBoundingClientRect(),a=parseFloat(b.style.getPropertyValue('--angle')),d=parseFloat(b.style.getPropertyValue('--line'));
   const x=r.left+r.width/2+d*Math.cos(a),y=r.top+r.height/2+d*Math.sin(a);
   return [x,y,document.elementFromPoint(x,y)?.id]
  });
  assert.equal(under,'world','Objet masqué au point '+[x,y]);
  await page.touchscreen.tap(x,y);
 };
 const end=async()=>{assert.deepEqual(errors,[]);await ctx.close()};
 return {ctx,page,loc,tap,action,state,capture,ready,tapModel,end}
}
const askButton='.visitCard [data-cmd^="ask:"]',outButton='.visitCard [data-cmd^="overview:"]';
async function completeVisit(page,activate,proof){
 await page.locator('.visitCard').waitFor();
 let n=0;
 while(await page.locator(askButton).count()){
  const label=await page.locator(askButton).innerText();
  await activate(askButton);n++;
  await page.locator('.speech').waitFor();
  assert.equal(await page.locator('.speech').count(),1);
  assert((await page.locator('.visitCard h1').innerText()).replace(/\s/g,'').includes(label.trim().replace(/\s/g,'')));
  if(proof)await proof(n);
 }
 await activate(outButton);
 return n;
}
async function story(browser){
 const {ctx,page,loc,tap,action,state,capture,ready,tapModel,end}=await session(browser,360,760);
 await page.goto(game+'#topic:fall');
 assert.equal(await loc(cmd('play:floor')).count(),1);
 await action('play:floor');
 await ready(0);
 assert.equal(await loc('#world').evaluate(el=>!!el.getContext('webgl2')),!cpu);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:65000});
 await page.evaluate(()=>{localStorage.setItem('test.untouched','oui');localStorage.setItem('note.mastered','["ch9"]')});
 await action('file');
 assert.equal(await loc('#modal a[href*="fiche=12"]').count(),1);
 const annales=await loc('#modal a[href*="mode=annales"]').getAttribute('href');
 await tap('#modal a[href*="fiche=12"]');
 await loc('#synthGrid h2').filter({hasText:/Chutes|Chute et/i}).first().waitFor();

 await page.goBack();await ready(0);
 if(!preview){
  await action('file');
  await tap('#modal a[href*="mode=annales"]');
  await loc('.view.active .wrArticle').first().waitFor();
  assert.match(annales,/mode=annales/);
  assert((await loc('.view.active .wrArticle').count())>10);
  await page.goBack();await ready(0);
 }else assert.match(annales,/^https:\/\/tokiniainarf\.github\.io\/geriatrie-app\/(?:index.html)?\?mode=annales$/);
 for(let i=0;i<10;i++){
  await ready(i);
  await capture('scene-'+i);
  if(i===2){
   await tapModel(2);await completeVisit(page,tap);
   await ready(i);await tap(target(3));await completeVisit(page,tap);
   const stored=(await state()).runs.floor;
   assert.deepEqual(stored.collection.seen,[2,3]);
   await page.goBack();await loc(cmd('play:floor')).waitFor();
   await page.goForward();await ready(i);
   assert.deepEqual((await state()).runs.floor,stored);
   assert.equal(await loc('#pins button:disabled').count(),2);
   await tap(target(0));
   await page.waitForTimeout(1950);
   await capture('tete');
   assert.match(await loc('.visitCard').innerText(),/Pas de plaie/);
   assert.doesNotMatch(await loc('.visitCard').innerText(),/Vérifier|pas de choc|perte de connaissance/i);
   assert.equal(await loc('.speech').count(),0);
   assert.equal(await completeVisit(page,tap,async n=>{
    const old=(await state()).runs.floor;
    assert.equal(old.asked[2][0],n);
    assert.deepEqual(old.collection.seen,[2,3,0]);
    if(n===2){
      await capture('parole');await action('file');
      assert.equal(await loc('#modal').getByText(/perdu connaissance/).count(),1);
      assert.equal(await loc('#modal').getByText(/ordonnance est dans/).count(),0);
      await tap('#modal .mHead '+cmd('close'));
      await ctx.setOffline(true);
      await page.reload();await loc('.speech').waitFor();
      assert.deepEqual((await state()).runs.floor,old);
      assert.match(await loc('.speech').innerText(),/je ne sais pas/);
    }
   }),3);
   await ready(i);await tap(target(1));await completeVisit(page,tap);
  }else if(i===5){
   await tap(target(4));await tap(target(0));await tap(target(4));await tap(target(2));
   const stored=(await state()).runs.floor.collection;
   await ctx.setOffline(true);
   await page.reload();await ready(i);
   assert.deepEqual((await state()).runs.floor.collection,stored);
   assert.equal(await loc('[data-object][aria-pressed=true]').count(),2);
   await tap(target(1));assert.equal(await loc(cmd('sendLabs')).count(),0);
  }else if([0,1,3,7,8,9].includes(i))await tapModel(0);
  else await tap(target(0));
  await loc('#verdict').waitFor();
  const after=(await state()).runs.floor;
  assert.equal(after.answer.ok,true,'réponse '+i);
  assert.equal(after.storyPath[i].ok,true);
  assert.equal(await loc('#pins button').count(),0);
  assert.equal(await loc('#panel [data-cmd="retry"]').count(),0);
  if(i===1||i===7){
   await page.reload();await loc('#verdict').waitFor();
   assert.deepEqual((await state()).runs.floor,after);
  }
  if(i===9)await capture('domicile');
  await tap('.storyPanel summary');
  assert(await loc('.storyPanel details[open] a[href^="https:"]').count()>0);
  await action('continue');
 }
 await loc('.eFinish').waitFor();
 const db=await state();
 assert.deepEqual([db.done.floor.n,db.done.floor.total],[9,9]);
 assert.equal(db.done.floor.xp,47);
 assert.equal(db.runs.floor,undefined);
 assert.equal(await page.evaluate(()=>localStorage.getItem('test.untouched')),'oui');
 assert.equal(await page.evaluate(()=>localStorage.getItem('note.mastered')),'["ch9"]');
 await action('play:floor:new');await ready(0);
 assert(!page.url().endsWith(':new'));
 await tap(target(1));await loc('#verdict .gRisk').waitFor();
 await capture('erreur');
 const missed=(await state()).runs.floor;
 assert.deepEqual(missed.missed,[0]);assert.equal(missed.answer.ok,false);
 await page.reload();await loc('#verdict .gRisk').waitFor();
 assert.deepEqual((await state()).runs.floor,missed);
 assert.equal(await loc(cmd('continue')).count(),0);
 assert.equal(await loc('.eFold').count(),0);
 await action('file');
 assert.doesNotMatch(await loc('#modal').innerText(),/Élise répond et respire normalement|sans relever/i);
 await tap('#modal .mHead [data-cmd="close"]');
 await action('retry');await ready(0);
 assert(await loc(target(1)).isDisabled());
 await tap(target(2));await action('retry');await ready(0);
 assert.equal(await loc('#pins button:disabled').count(),2);
 await tap(target(0));await loc('#verdict').waitFor();
 assert.match(await loc('#verdict').innerText(),/Réponse type EVC/);
 assert.equal((await state()).runs.floor.correct,0);
 await action('continue');await ready(1);
 assert.equal((await state()).done.floor.best,9);
 await ctx.setOffline(false);
 await end();
 console.log('360 px · objets 3D, tactile, dossier, retour, reprise, hors ligne, score, erreur et sauvegardes OK');
}
async function keyboard(browser){
 const {page,loc,state,ready,end,capture}=await session(browser,1170,780);
 await page.goto(game+'#play:floor:1');
 const enter=async selector=>{
  for(let n=0;n<16;n++){
   if(await page.evaluate(q=>document.activeElement?.matches(q),selector)){
    await page.keyboard.press('Enter');return;
   }
   await page.keyboard.press('Tab');
  }
  throw Error('Commande inaccessible par Tab '+selector);
 };
 for(let i=0;i<10;i++){
  await ready(i);
  if(i===2){for(const k of [0,1,2,3]){await ready(i);await enter(target(k));await completeVisit(page,enter)}}
  else if(i===5){
   for(const k of [1,2,4])await enter(target(k));
   assert.equal(await loc(cmd('sendLabs')).count(),0);
  }else await enter(target(i===7?2:0));
  await loc('#verdict').waitFor();
  if(i===7)await capture('urgence-clavier');
  if(i===5||i===7){
   assert(await loc('#verdict .gRisk').isVisible());
   assert.equal(await loc(cmd('continue')).count(),0);
   await enter(cmd('retry'));await ready(i);
   if(i===5){
    await enter(target(4));await enter(target(0));
   }else{
    assert(await loc(target(2)).isDisabled());await enter(target(0));
   }
   await loc('#verdict').waitFor();
   assert.match(await loc('#verdict').innerText(),/Réponse type EVC/);
  }
  await enter(cmd('continue'));
 }
 await loc('.eFinish').waitFor();
 const db=await state();
 assert.equal(db.done.floor.n,7);
 assert.deepEqual(db.done.floor.missed,[5,7]);
 assert.equal(db.sessions['1-floor'],true);
 await end();
 console.log('Clavier seul · 10 étapes, erreurs bilan et urgence, reprise du plan J2 OK');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[cpu?'--disable-webgl':'--enable-unsafe-swiftshader']});
 try{
  if(!process.env.KEYBOARD)await story(browser);
  if(!process.env.TOUCH)await keyboard(browser);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
