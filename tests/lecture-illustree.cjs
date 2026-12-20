/* Parcours du manuel livré par Pages, dans un profil de test éphémère. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const {ids}=await import('../neurogarde/src/programme.js');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{
 const errors=[];
 const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:740},locale:'fr-FR'});
 const p=await ctx.newPage(),l=q=>p.locator(q),save=async s=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'lecture-'+s+'.png')})};
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(!r.url().startsWith(root.href)||/data-bundle|\/images\/|\.pdf|\/assets\//.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(7500);
 await p.goto(root.href);
 await p.waitForFunction(()=>window.__geriBooted&&navigator.serviceWorker.controller,undefined,{timeout:85000});
 await l('#bnav [data-v=library]').tap();
 const emblems=await l('.ws-library .chapterArt svg').evaluateAll(nodes=>nodes.map(el=>el.innerHTML));
 assert.equal(emblems.length,20);
 assert.equal(new Set(emblems).size,20);
 await save('sommaire');
 await ctx.setOffline(true);
 await l('#librarySearch').fill('plaie alginate');
 assert.equal(await l('.ws-library .ws-chapter-open').count(),1);
 await l('[data-chapter=ch13] .ws-chapter-open').press('Enter');
 assert.match(p.url(),/chapitre=ch13/);
 for(const i of [1,0]){
   await l('#vCh .guideCompare button').nth(i).tap();
   assert.equal(await l('#vCh .guideFigure[data-heel]').getAttribute('data-heel'),String(i));
   const img=await l('#vCh [data-heel] .guideDrawing image').getAttribute('href');
   assert(img.endsWith('-'+i+'.webp'));
   assert.deepEqual(await p.evaluate(async url=>{
     const x=new Image();x.src=url;await x.decode();return [x.naturalWidth,x.naturalHeight];
   },img),[864,600]);
 }
 await l('#vCh [data-heel] .guideZoom').press('Enter');
 const zoom=l('.guideDialog');
 assert.equal(await zoom.locator('output').innerText(),'150 %');
 for(let i=0;i<3;i++)await zoom.locator('button[aria-label="Agrandir le schéma"]').press('Enter');
 assert.equal(await zoom.locator('output').innerText(),'300 %');
 assert.equal(await zoom.locator('.guideCanvas').evaluate(el=>el.scrollWidth/el.clientWidth>2.9),true);
 await zoom.locator('.guideCompare button').nth(1).tap();await save('zoom');
 await p.keyboard.press('Escape');
 await zoom.waitFor({state:'detached'});
 assert(await l('#vCh [data-heel] .guideZoom').evaluate(el=>el===document.activeElement));
 assert.equal(await l('#vCh .guideFigure[data-heel]').getAttribute('data-heel'),'1');
 await save('talon');
 const slices=[];
 for(const [i,expected] of [/Peau intacte/,/Derme/,/Graisse visible/,/Structure profonde/,/Profondeur masquée/].entries()){
   const control=l('.guideGrades button').nth(i);
   await control.tap();
   assert.equal(await control.getAttribute('aria-pressed'),'true');
   assert.match(await l('#guideStage h3').innerText(),expected);
   slices.push(await l('#guideStage svg').innerHTML());
   if(i===3){assert.match(await l('#guideStage').innerText(),/avis|équipe spécialisée/);await save('stade4')}
 }
 assert.equal(new Set(slices).size,5);
 const examples=l('.guideSituations details');assert.equal(await examples.count(),10);
 for(let i=0;i<10;i++){
  const item=examples.nth(i);
  await item.locator('summary').press('Enter');
  assert(await item.locator('p').isVisible());
  assert.equal(await l('.guideSituations details[open]').count(),1);
 }
 assert.match(await l('.guidePractical a').getAttribute('href'),/#play:dressing/);
 await l('.guideOutline summary').tap();
 await l('.guidePlan [data-part="2"]').tap();
 assert(await l('#etape-2').evaluate(el=>el===document.activeElement));
 await p.reload();
 await l('.continueReading[data-part="2"]').tap();
 assert(await l('#etape-2').evaluate(el=>el===document.activeElement&&el.getBoundingClientRect().top>=68&&el.getBoundingClientRect().top<140));
 await p.goto(new URL('?chapitre=ch14',root).href);
 for(const [i,f] of ['3,3 %','5 %','6,7 %','10 %'].entries()){
   await l('.guideWeights button').nth(i).press('Enter');
   assert((await l('#weightResult b').innerText()).endsWith(f));
 }
 await p.goto(new URL('?chapitre=ch3',root).href);
 const abbr=l('.guideChapter .guideTerm').first();
 await abbr.tap();
 assert.equal(await abbr.getAttribute('aria-expanded'),'true');
 assert(await l('.guideDefinition').first().isVisible());
 await abbr.press('Enter');assert.equal(await abbr.getAttribute('aria-expanded'),'false');
 for(let i=0;i<7;i++)await l('.guideSizer button').last().tap();
 assert.equal(await l('.guideChapter').evaluate(el=>getComputedStyle(el).fontSize),'26px');
 assert(await l('.guideSizer button').last().isDisabled());
 await p.reload();
 assert.equal(await l('.guideChapter').evaluate(el=>getComputedStyle(el).fontSize),'26px');
 for(const [width,height] of [[320,568],[360,780],[720,390],[1340,845]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>{toggleTheme();document.fonts.ready});
   const list=await p.evaluate(()=>{
    const out=[];
    for(let i=1;i<=20;i++){
     showCh('ch'+i);
     const ch=document.querySelector('#vCh');
     const picture=ch.querySelector('.guideDrawing>svg');
     const asks=Array.from(ch.querySelectorAll('.guideExercise details'));
     const folded=asks.every(ask=>!ask.open);asks.forEach(ask=>ask.open=true);
     const course=!!ch.querySelector('.longLesson');
     const vignette=!!ch.querySelector('.guideCase,.guideIntro');
     const table=ch.querySelectorAll('.courseTable').length;
     const words=Array.from(ch.querySelectorAll('.guidePart')).map(p=>p.textContent).join(' ').split(/\s+/).length;
     const nav=ch.querySelector('.guideChoices a');
     const count=ch.querySelectorAll('.guidePart').length;
     const dx=document.documentElement.scrollWidth-innerWidth;
     const inside=[...picture.querySelectorAll('text')].every(e=>{const b=e.getBBox();return b.x>=0&&b.x+b.width<=picture.viewBox.baseVal.width});
     const title=ch.querySelector('h1').textContent;
     const answer=asks.every(a=>a.innerText.length>40);
     const source=ch.querySelector('.guideSources a[href^="https:"]');
     out.push({i,title,dx,inside,count,source:!!source,folded,answer,course,vignette,table,words,questions:asks.length,game:nav.hash.split(':')[1]});
    }return out;
   });
   assert.equal(new Set(list.map(x=>x.title)).size,20);
   for(const r of list){
     const format=r.i<=17?r.course&&r.words>710&&r.count>=6&&!r.vignette&&r.questions===0&&r.table>=1:
      r.vignette&&r.questions===3&&r.folded&&r.answer&&r.count===3;
     assert(r.source&&format&&r.dx<=1&&r.inside&&ids[r.game],width+'px '+JSON.stringify(r));
   }
   console.log(width+' px · 20 chapitres, graphiques, liens, corrigés, texte 26 px OK');
 }
 assert.deepEqual(errors,[]);
 console.log('Hors ligne · 2 vues Blender, zoom, 5 coupes, 10 situations, suivi du poids, reprise, définitions et touche Échap OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
