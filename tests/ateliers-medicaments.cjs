/* Sur un profil Playwright neuf, sans données personnelles et sans accès au Coach. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:3849/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const {pool,familyOf,targetOf}=await import('../neurogarde/src/arrows.js');
 const {drills}=await import('../neurogarde/src/data.js');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{
 for(const width of [360,820]){
  const p=await browser.newPage({viewport:{width,height:width===360?800:1024},hasTouch:true,isMobile:true,locale:'fr-FR',serviceWorkers:'block',reducedMotion:width===360?'no-preference':'reduce'});
  const errors=[];
  p.setDefaultTimeout(10500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))});
  const l=s=>p.locator(s),tap=s=>l(s).first().tap(),text=s=>l(s).first().innerText();
  const go=async h=>{await p.goto(new URL('neurogarde/index.html#'+h,root).href,{waitUntil:'domcontentloaded'})};
  const key='evc.garde30.1',store=(k=key)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
  await p.goto(new URL('index.html?mode=meds',root).href,{waitUntil:'domcontentloaded'});
  await l('.rxDirect:visible').waitFor();
  await p.evaluate(k=>{
   localStorage.setItem(k,JSON.stringify({done:{p0:{n:11,best:11}},copies:{p1:{answer:'brouillon témoin'}},pairs:{temoin:{seen:3}},imported:true,pathVersion:5,hipEdition:1,skinEdition:1}));
   localStorage.setItem('neurogarde.v1',JSON.stringify({xp:18,quiz:3,correct:1,mistakes:{},done:{temoin:true}}));
  },key);
  await tap('.rxDirect:visible a[href$="#match"]');
  await l('.linkBoard').waitFor();
  for(let turn=0;turn<3;turn++){
   const L=l('[data-side=L]'),R=l('[data-side=R]');
   const left=await L.allTextContents(),right=await R.allTextContents();
   assert.equal(left.length,4);assert.equal(new Set(right).size,4);
   for(let i=0;i<4;i++){
    const m=pool.find(x=>[x.brand,x.dci,targetOf(x)][turn]===left[i]&&(turn!==2||right.includes(x.brand)));
    const j=right.indexOf([m.dci,familyOf(m),m.brand][turn]);assert(j>=0);
    await L.nth(i).tap();
    if(!turn&&!i){await R.nth((j+1)%4).tap();assert.match(await text('#pairHelp'),/encore/);assert.equal(await l('.pairLines .ink').count(),0)}
    await R.nth(j).tap();assert.equal(await l('.pairLines .ink').count(),i+1);
   }
   await tap('[data-cmd=nextArrows]');
  }
  assert.match(await text('.arrows h1'),/11 \/ 12/);
  assert.deepEqual((await store()).pairs.temoin,{seen:3});
  await tap('.arrows [data-cmd="topic:psy"]');
  assert.equal(await l('.rxGames .rxLaunch').count(),8);
  await tap('.rxGames [data-cmd=posologie]');
  assert.equal(await l('#rxSelect option').count(),55);
  const empty=await p.evaluate(()=>{
   const sel=document.querySelector('#rxSelect'),bad=[];
   for(let i=0;i<sel.length;i++){
    sel.selectedIndex=i;sel.dispatchEvent(new Event('change'));
    for(let n=0;n<4;n++){
     document.querySelector('[data-part="'+n+'"]').click();document.querySelector('[data-flip]').click();
     const val=document.querySelector('.rxReveal')?.textContent;
     if(!val||/undefined/.test(val))bad.push([sel.value,n])
    }
   }return bad
  });
  assert.deepEqual(empty,[]);
  await l('#rxSelect').selectOption('ris');await tap('[data-part="0"]');
  await l('[data-flip]').press('Enter');assert.match(await text('.rxReveal'),/0,25/);
  await tap('[data-grade=r]');await p.reload();await l('#rxClass').waitFor();
  assert.equal((await store()).rxCards.ris,'r---');
  await l('#rxClass').selectOption('retry');assert.equal(await l('#rxSelect option').count(),1);
  await tap('[data-flip]');await tap('[data-grade=o]');assert.match(await text('#rxFace'),/Aucune carte/);
  await go('memoire');
  for(let i=0;i<12;i++){
   const ask=await text('.rxQuestion'),answer=Object.values(drills).find(row=>row[0]===ask)?.[1];
   assert.ok(Number.isFinite(answer),ask);
   const send=async v=>{await l('input[name=number]').fill(v);await tap('#rxInput button')};
   if(!i){await send('texte');assert.match(await text('#rxCheck'),/un nombre/);await send('999');assert.equal(await l('[data-next]').count(),0)}
   await send(String(answer).replace('.',','));await tap('[data-next]');
  }
  assert.match(await text('.rxHeading'),/11 \/ 12/);
  const old=await store('neurogarde.v1');assert(old.done.temoin);assert.equal(old.xp,73);assert.equal(Object.keys(old.mistakes).length,1);
  await go('erreurs');await l('#rxInput').waitFor();
  for(const name of ['cibles','pieges','mixte']){await go(name);await l('.rxQuestion').waitFor();assert.equal(await l('[data-answer],#rxInput').count()>0,true)}
  await go('prescription');await l('.rxLine').waitFor();
  for(const k of ['ris','esc','ser','zol','morphine']){
   await l('.rxLab select').selectOption(k);
   if(k==='ris'){await tap('[data-tile="1"]');assert.match(await text('#rxHint'),/Réessaie/)}
   for(let i=0;i<5;i++){await tap('[data-tile="'+i+'"]');assert.equal(await l('[data-tile]:visible').count(),4-i)}
   assert(await l('#rxReview a').isVisible());
  }
  await tap('#rxReview [data-cmd=morphine]');
  for(let i=1;i<=4;i++){await tap('[data-act=count]');assert.equal(await text('.rxMeter strong'),i*5+' mg')}
  await tap('[data-act=sedation]');await tap('[data-act=repeat]');assert.match(await text('#rxTip'),/sans délai/);
  await tap('[data-act=alert]');assert.match(await text('#rxTask'),/Naloxone/);
  await tap('[data-route=iv]');assert.equal(await text('.rxMeter strong'),'0 mg');
  await tap('[data-act=count]');await tap('[data-act=repeat]');assert.equal(await text('.rxMeter strong'),'1 mg');
  await tap('[data-act=look]');await tap('[data-act=count]');assert.equal(await text('.rxMeter strong'),'2 mg');
  await tap('[data-act=pain]');assert.match(await text('#rxTask'),/surveillance continue/);
  await tap('[data-act=back]');await tap('[data-act=enough]');assert.match(await text('#rxTask'),/arrêter/);
  for(const [route,numbers] of [['iv',[3,4]],['oral',[25,1]]]){
   if(route==='oral')await tap('[data-route=oral]');
   const tally=await text('.rxMeter strong');
   await tap('[data-act=quiz]');
   assert.equal(await l('.rxGraph').isVisible(),false);
   for(const v of numbers){
    const number=l('#rxInput input');
    await number.fill('999');await number.press('Enter');assert(await l('#rxTip.retry').isVisible());
    await number.fill(String(v)+',0');await tap('#rxInput button');
    assert.equal(await l('#rxInput').isVisible(),false);await tap('#rxLink button');
   }
   assert.equal(await text('.rxMeter strong'),tally);
  }
  await go('recall');await l('#panel h1').waitFor();assert.match(await text('#panel'),/1 \/ 6/);
  const result=await store();assert.equal(result.copies.p1.answer,'brouillon témoin');assert.equal(result.done.p0.best,11);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'3 manches de 4, 55 × 4 repères, 12 doses, reprises, 5 prescriptions, morphine orale et IV, 4 calculs, mémoire');
  await p.close()
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,950));process.exitCode=1});
