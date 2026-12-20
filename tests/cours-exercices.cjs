/* Depuis les vraies entrées Manuel, Fiches et Exercices, y compris sans réseau.
   Les profils Playwright sont éphémères. Aucune base de progression n'est injectée. */
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{
  const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:740},locale:'fr-FR'});
  const p=await c.newPage(),l=s=>p.locator(s),errors=[],requests=[];
  const nav=async q=>{await p.goto(new URL(q,root).href);await p.waitForFunction(()=>window.__geriBooted)};
  p.on('pageerror',e=>errors.push(e.message));p.on('request',req=>requests.push(req.url()));
  await nav('?mode=library');p.setDefaultTimeout(13000);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:85000});
  const shape=await p.evaluate(()=>CoursGeriatrie.map((course,i)=>({
    i:i+1,blocks:course.parts.length,words:course.text.split(/\s+/).length,
    audio:listeningSegments(i+1).map(a=>a[1]).join(' ').length,
    broken:course.parts.some(part=>part.body.some(b=>b.table&&b.table.some(r=>r.length!==b.table[0].length)))
  })));
  assert.equal(shape.length,17);
  for(const x of shape)assert(!x.broken&&x.words>710&&x.audio>4000&&x.blocks>=6,JSON.stringify(x));
  console.log('17 cours ·',shape.reduce((s,x)=>s+x.words,0),'mots · tableaux et transcription continue.');
  await c.setOffline(true);
  await l('#librarySearch').fill('cisaillement Norton');
  assert.equal(await l('.ws-library .ws-chapter-open').count(),1);
  await l('[data-chapter=ch13] .ws-chapter-open').press('Enter');
  assert.match(await l('.longLesson h1').innerText(),/Alitement et escarres/);
  await l('.guideToVisual').press('Enter');
  await l('[data-picture="figure"]').press('Enter');
  assert(await l('[data-heel] .guideZoom').evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().top>50));
  await l('#chapterPosition').tap();
  await l('[data-part="7"]').press('Enter');
  await p.waitForFunction(()=>localStorage['evc.guide.ch13']==='7');
  assert.match(await l('#etape-7').innerText(),/Au stade 4/);
  await p.reload();await l('.continueReading[data-part="7"]').tap();
  assert.equal(await l('#etape-7').evaluate(e=>e===document.activeElement),true);
  for(const n of [9,14,16]){
   await nav('?fiche='+n);const fiche=l('.studyNote');
   assert.equal(await fiche.getAttribute('data-ch'),'ch'+n);
   assert.equal(await fiche.locator('.examTransfer,.guideExercise,#practiceDraft').count(),0);
   assert.match(await fiche.locator('.ficheLinks a').first().getAttribute('href'),/sujet=evc/);
   await l('#noteKnow').tap();
   await fiche.getByRole('button',{name:'Cas EVC'}).press('Enter');
   assert.match(p.url(),new RegExp('mode=quiz&n='+n+'$'));
   const view=l('#vQuiz.active');
   assert.equal(await view.locator('textarea').count(),2);
   assert.equal(await view.locator('details[open]').count(),0);
   assert.equal(await view.locator('details ol:visible').count(),0);
   await view.locator('#practiceDraft').fill('Exercice '+n);
   await view.locator('#caseDraft').fill('Cas '+n);
   await p.reload();
   assert.equal(await l('#practiceDraft').inputValue(),'Exercice '+n);
   assert.equal(await l('#caseDraft').inputValue(),'Cas '+n);
   await l('.chapterPractice details summary').press('Enter');
   assert.equal(await l('#vQuiz details[open]').count(),1);
   await p.goBack();await l('.studyNote').waitFor();
   assert.equal(await l('#noteKnow').getAttribute('aria-pressed'),'true');
   await l('.studyNote footer button[onclick^="showCh"]').tap();
   assert.match(p.url(),new RegExp('chapitre=ch'+n+'$'));
   assert.equal(await l('#vCh .guideExercise,#vCh .guideIntro').count(),0);
   await l('.afterChapter button:nth-child(2)').press('Enter');
   assert.equal(await l('#practiceDraft').inputValue(),'Exercice '+n);
  }
  for(const n of [18,19,20]){
   await nav('?chapitre=ch'+n);
   const fields=l('.guidePart textarea');
   assert.equal(await fields.count(),3);
   for(let j=0;j<3;j++)await fields.nth(j).fill('Essai '+n+'-'+j);
   await p.reload();await fields.first().waitFor();
   assert.deepEqual(await fields.evaluateAll(rows=>rows.map(r=>r.value)),[0,1,2].map(j=>'Essai '+n+'-'+j));
   assert.equal(await l('.guideExercise details[open]').count(),0);
   await l('.guideExercise summary').last().press('Enter');assert.equal(await l('.guideExercise .solutionWhy:visible').count(),1)
  }
  await nav('?mode=quiz&n=5');
  assert.match(await l('.chapterPractice>p').innerText(),/l’œil droit/);
  await l('.chapterPractice summary').tap();
  assert.match(await l('.chapterPractice details').innerText(),/Métamorphopsies/);
  assert(!requests.some(r=>/\/(images|assets|audio)\/|data-bundle|\/data\.js/.test(r)));
  assert.deepEqual(errors,[]);
  console.log('360 px · Sommaire, recherche, retour au plan, point 7, fiches 9, 14 et 16, 15 brouillons distincts, corrections fermées et reprise hors ligne.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
