/* Parcours public dans un profil vierge, sans données personnelles.
   Après build:pages, servir dist-public/ sous /geriatrie-app/. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const base=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
const local=['localhost','127.0.0.1'].includes(base.hostname);
assert(local||base.hostname==='tokiniainarf.github.io');
const shots=process.env.SHOTS;

async function test(browser,width,offline=false){
  const reduced=width===820,height=reduced?1100:800;
  const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width,height},locale:'fr-FR',
    reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:offline?'allow':'block'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  const el=q=>p.locator(q);
  const tap=q=>el(q).tap();
  const shot=async n=>{if(shots)await p.screenshot({path:path.join(shots,'feed-'+width+'-'+n+'.png'),animations:'disabled'})};
  const go=async query=>{
    await p.goto(new URL('index.html?'+query,base).href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.EvcPublic&&window.__geriBooted);
  };
  const id=()=>el('.mxHere').getAttribute('data-sheet');
  const here=async key=>{
    await el('.mxHere[data-sheet="'+key+'"]').waitFor();
    assert.equal(await id(),key);
  };
  const layout=async()=>{
    assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll(
      '#bfSessionTabs,#bfSessionTabs button, #mxStage, .mxScroll, .mxCard, .mxNav,.mxActions,.mxPack, .mxCompare, .mxHero'
    )].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>n.className)),[]);
  };
  // Donner la priorité à deux anciens rappels dans ce profil de test uniquement.
  await go('mode=feed');
  await p.evaluate(()=>localStorage.setItem('bf_srs',JSON.stringify({3898:{nextReview:1},9535:{nextReview:2}})));
  await go('mode=feed');
  await el('#bfSessionTabs [data-session=fiches]').waitFor();
  if(offline){
    await p.waitForFunction(()=>navigator.serviceWorker.controller,undefined,{timeout:100000});
    const cached=await p.evaluate(async()=>Promise.all(['js','css','png'].map(async ext=>!!await caches.match(new URL('diffusion/evc-pub-memos.'+ext,location.href),{ignoreSearch:true}))));
    assert.deepEqual(cached,[true,true,true]);
    await context.setOffline(true);
  }
  await p.evaluate(()=>{
    localStorage.setItem('evc.garde30.1.test','témoin');
    localStorage.setItem('evc.ecrits.draft.q2023-1-1','brouillon témoin');
  });
  const slide='.bf-slide-active';
  await el(slide+'[data-id="fc-3898"]').waitFor();
  await tap(slide+' .page-1 button:has-text("Révéler")');
  await el(slide+' .bfCvsSource').waitFor();
  await p.waitForTimeout(500);
  assert.match(await el('#pulseTopic').innerText(),/vie sociale/i);
  assert.match(await el(slide+' .page-2').innerText(),/consultatif/);
  assert.equal(await el(slide+' .evcTrail,'+slide+' .bfReadSheet').count(),0);
  await shot('cvs');
  await tap('#bfSubFilterBar [data-filter=flash]');
  await el(slide+'[data-id="fc-3898"]').waitFor();
  if(await el('#pulseNext').isVisible())await tap('#pulseNext');
  else{
    const finger=await context.newCDPSession(p);
    for(let i=0;i<16;i++){
      await finger.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:width/2,y:height*(.73-i*.032)}]});
      await p.waitForTimeout(22);
    }
    await finger.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await finger.detach();
  }
  await el(slide+'[data-id="fc-9535"]').waitFor();
  await p.waitForTimeout(600);
  await tap(slide+' .page-1 button:has-text("Révéler")');
  await p.waitForTimeout(500);
  await tap(slide+' .evcTrail summary');
  const q=el(slide+' .evcMatches a');
  await q.first().waitFor();
  assert.deepEqual(await q.evaluateAll(as=>as.map(a=>a.dataset.evcId)),['q2025-1-2','q2023-1-2']);
  for(const a of await q.all())assert.match(await a.innerText(),/Fried/);
  await shot('fried');
  const tab=s=>tap('#bfSessionTabs [data-session='+s+']');
  await tab('fiches');
  await el('#mxStage .mxHere').waitFor();
  assert.equal(await el('#mxStage .mxCard').count(),20);
  assert.equal(await el('#mxStage .mxFactor').count(),0);
  const list=()=>el('.mxPage').evaluateAll(nodes=>nodes.map(n=>n.dataset.sheet));
  const order=await list();
  assert.equal(new Set(order).size,20);
  await here(order[0]);await layout();
  assert(await p.evaluate(()=>[...document.querySelectorAll('.mxPage')].every(page=>{
    const i=+page.dataset.sheet.slice(2)-1;
    return page.querySelector('h2').textContent===Fiches.cards[i][0]&&page.querySelector('svg.mxMotion')&&page.querySelectorAll('section h3').length===2;
  })));
  const move=await el('.mxHere .noteFlow span').first().evaluate(n=>getComputedStyle(n).animationName);
  assert.equal(move,reduced?'none':'mxRecall');
  await tap('.mxHere summary');
  assert(await el('.mxHere .mxAnswer').isVisible());
  await tap('.mxFlag');
  assert.equal(await el('.mxFlag').getAttribute('aria-pressed'),'true');
  await tap('[data-step="1"]');await here(order[1]);
  await p.waitForTimeout(500);
  await p.keyboard.press('ArrowRight');await here(order[2]);
  await p.waitForTimeout(500);
  await p.reload({waitUntil:'domcontentloaded'});
  await here(order[2]);assert.deepEqual(await list(),order);
  await tap('[data-shuffle]');
  assert.notEqual(await id(),order[2]);assert.equal(new Set(await list()).size,20);
  await tap('[data-lane=facteurs]');
  await here('chute');
  assert.deepEqual(await list(),['chute','pneumonie','confusion','denutrition']);
  assert.equal(await el('.mxBlock').count(),19);
  assert.equal(await el('.mxBlock[open]').count(),0);
  assert.equal(await el('.mxFactor').count(),4);
  assert.equal(await el('.mxChapter').count(),0);
  assert.equal(await el('.mxHeads b').count(),8);
  assert.equal(await el('.mxAxis[open]').count(),12);
  assert.equal(await el('.mxAxis p').count(),24);
  assert.equal(await el('.mxHere .mxPairs dt').count(),6);
  assert(await p.evaluate(()=>[...document.querySelectorAll('.mxMark [data-paper]')].every(a=>{
    const {paper,rank}=a.dataset;
    const q=EvcAnnals.resolve(paper).rows[rank-1]?.item;
    return q?.q?.length>10&&q.a?.length>0;
  })));
  assert.equal(await el('#mxStage [data-paper]').count(),25);
  assert.equal(await el('.mxBlock').evaluateAll(nodes=>new Set(nodes.map(d=>d.dataset.point)).size),19);
  await tap('.mxHere [data-expand]');
  assert.equal(await el('.mxBlock[open]').count(),6);
  await layout();await shot('chute');
  await tap('.mxHere [data-expand]');
  await tap('[data-step="1"]');await here('pneumonie');await p.waitForTimeout(500);
  await shot('pneumonie');await layout();
  await tap('.mxHere [data-test-axes]');
  assert.equal(await el('.mxHere .mxAxis[open]').count(),0);
  await tap('.mxHere [data-axis="2"] summary');
  assert.equal(await el('.mxHere .mxAxis[open]').count(),1);
  assert.match(await el('.mxHere [data-axis="2"] div').innerText(),/pression systolique basse/i);
  await tap('.mxHere [data-test-axes]');
  assert.equal(await el('.mxHere .mxAxis[open]').count(),3);
  await tap('.mxFlag');await tap('[data-lane=revoir]');await here(order[0]);
  assert.deepEqual(await list(),[order[0],'pneumonie']);
  await tap('[data-step="1"]');await here('pneumonie');await p.waitForTimeout(500);
  assert.equal(await el('.mxHere .mxAxis').count(),3);
  assert.equal(await el('.mxHere .mxBlock').count(),0);
  await tap('.mxFlag');await here(order[0]);
  await tap('[data-lane=facteurs]');await here('pneumonie');
  await el('.mxIndex').selectOption('denutrition');await here('denutrition');await layout();await shot('nutrition');
  await tap('.mxHere [data-point=terrainPeau] summary');
  await tap('.mxHere [data-point=terrainPeau] [data-paper=evcf-2023]');
  await el('#vAnnales.active .wrArticle[data-rank="24"]').waitFor();
  assert.match(p.url(),/sujet=evcf-2023&question=24/);
  assert.match(await el('#vAnnales [data-rank="24"] h2').innerText(),/escarre/i);
  await p.goBack();await here('denutrition');
  await go('mode=feed&memo=os');await here('chute');
  assert.equal(await el('.mxHere').getAttribute('data-alias'),'os');
  const sites='.mxHere [data-point=sites]';
  await el(sites+' summary').focus();await p.keyboard.press('Enter');
  assert.equal(await el(sites+' li').count(),5);
  await tap(sites+' [data-keep]');
  await shot('fractures');
  assert.equal(await el('.mxNav [data-lane=revoir] span').innerText(),'2');
  await tap(sites+' [data-paper=evcf-2025]');
  await el('#vAnnales.active .wrArticle[data-rank="25"]').waitFor();
  assert.match(p.url(),/sujet=evcf-2025&question=25/);
  assert.match(await el('#vAnnales [data-rank="25"] h2').innerText(),/fracture/i);
  await p.goBack();await here('chute');
  await go('mode=erreurs');
  await tap('#moreReview button:has-text("Fiches du Feed")');
  assert.deepEqual(await list(),[order[0],'chute']);
  assert.equal(await el('.mxFactor .mxBlock').count(),1);
  await tap('.mxFlag');
  await here('chute');await tap(sites+' summary');await tap(sites+' button[data-keep]');
  await el('.mxEmpty').waitFor();
  assert.equal(await p.evaluate(()=>EvcMemos.count()),0);
  await go('fiche=14');await tap('#noteKnow');
  await tap('#vSynth .mxEntry');await here('denutrition');
  await tap('[data-lane=chapitres]');
  await el('.mxChapter').first().waitFor({state:'attached'});
  await go('mode=feed&memo=ch13');await here('ch13');await layout();
  await shot('peau');
  await tap('.mxHere a[data-chapter="13"]');
  await el('#vSynth.active .studyNote[data-ch=ch13]').waitFor();
  await p.goBack();await here('ch13');
  await go('fiche=14');
  assert.equal(await el('#noteKnow').getAttribute('aria-pressed'),'true');
  await go('mode=synth');
  await tap('#vSynth .mxEntry');await here('ch13');
  for(const s of ['annales','blancs','visual','mix']){
    await tab(s);await el('#bfSessionTabs [data-session='+s+'][aria-selected=true]').waitFor();
    assert.equal(await el('#mxStage').count(),0);
    if(s==='blancs'||s==='annales')await el('.eaHere').first().waitFor();
    await tab('fiches');await here('ch13');
  }
  assert.deepEqual(await p.evaluate(()=>[localStorage['evc.garde30.1.test'],localStorage['evc.ecrits.draft.q2023-1-1']]),['témoin','brouillon témoin']);
  assert.deepEqual(errors,[]);
  console.log(width+' px · 20 chapitres uniques, 4 comparaisons, 8 situations, 19 rappels, 25 renvois, navigation et reprise OK · '+(offline?'hors ligne':'en ligne'));
  await context.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
  try{await test(browser,360,local);await test(browser,820)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
