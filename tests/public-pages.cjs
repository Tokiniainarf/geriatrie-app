/* Test the actual published paths, including a subdirectory and an empty cache.
   A fresh browser context only. No account or real health data. */
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
const shots=process.env.SHOTS;
async function test(browser){
 const ctx=await browser.newContext({viewport:{width:360,height:770},isMobile:true,hasTouch:true,locale:'fr-FR'});
 const page=await ctx.newPage(),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>requests.push(r.url()));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(root.origin))errors.push(r.status()+' '+r.url())});
 const loc=q=>page.locator(q);
 const tap=q=>loc(q).tap();
 const shot=async n=>{if(shots)await page.screenshot({path:path.join(shots,'public-'+n+'.png')})};
 const go=async url=>{
   await page.goto(new URL(url,root).href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.EvcPublic&&window.__geriBooted);
 };
 const width=async v=>{
   const dx=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert(dx<=1,v+' · débordement de '+dx+' px');
 };
 page.setDefaultTimeout(12000);
 await go('');
 assert.equal(await loc('[data-practice=annales]').count(),1);
 assert.equal(await loc('[data-practice=sujets]').count(),1);
 assert.equal(await loc('.ng-play').count(),1);
 await page.waitForFunction(()=>navigator.serviceWorker.controller,undefined,{timeout:75000});
 await shot('accueil');await width('home');
 const names=await page.evaluate(async()=>await caches.keys());
 assert.equal(names.length,1);assert.match(names[0],/^geriatrie-public-/);
 const stored=await page.evaluate(async k=>(await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname),names[0]);
 assert(!stored.some(p=>/(?:data-bundle|\/audio\/|\/images\/|\.pdf$|\/assets\/|\/data\.js)/i.test(p)));
 assert(stored.some(p=>p.endsWith('/neurogarde/game.js')));
 await tap('[data-practice=sujets]');
 await loc('#paperList select[data-select=session]').selectOption('blanc-2');
 const cards=loc('#paperList .wrArticle');
 assert.equal(await cards.count(),55);
 assert.equal(await loc('#paperList .wrAnswer[open]').count(),0);
 assert.equal(await loc('#paperList .wrFig img').count(),1);
 await page.waitForFunction(()=>document.querySelector('#paperList .wrFig img').naturalWidth>0);
 assert.equal(await loc('#paperList a[href^="assets/"]').count(),0);
 await loc('#paperList select[data-select=jump]').selectOption('55');
 await tap('#paperList [data-rank="55"] .wrDraft summary');
 await loc('#paperList [data-rank="55"] textarea').fill('Reprise · cas fictif');
 await tap('#paperList [data-rank="55"] .wrAnswer summary');
 await tap('#paperList [data-rank="55"] [data-mark=retry]');
 await page.reload();
 assert.equal(await loc('#paperList [data-rank="55"] textarea').inputValue(),'Reprise · cas fictif');
 await tap('[data-practice=erreurs]');
 await tap('#evcReviewQueue [data-session="blanc-2"]');
 assert.equal(await loc('#paperList select[data-select=jump]').inputValue(),'55');
 await tap('[data-practice=annales]');
 await loc('#vAnnales .wrArticle').first().waitFor();
 assert.match(await loc('.publicArchive a').getAttribute('href'),/^https:\/\/www\.cng\.sante\.fr\//);
 assert.equal(await loc('#vAnnales .wrArticle img').count(),0);
 await loc('#vAnnales .wrAnswer summary').first().tap();
 assert.equal(await loc('#vAnnales .wrAnswer[open]').count(),1);
 const counts=await page.evaluate(()=>[EvcAnnals.catalogue().length,EvcAnnals.trainingCatalogue().length]);
 assert.deepEqual(counts,[438,276]);
 console.log('Écrits',counts,'· 55 questions, ECG, brouillon et retour par les erreurs');
 await go('?fiche=14');
 await tap('#noteKnow');
 assert.equal(await loc('#noteKnow').getAttribute('aria-pressed'),'true');
 await tap('.sheetShortcuts button:last-child');await tap('.noteAsk summary');await tap('.judgeNote button:first-child');
 const first=await page.evaluate(()=>JSON.parse(localStorage['evc.parcours.1']).notes[14]);
 assert(first&&!first.ok);
 await go('?fiche=9');
 await tap('.studyNote footer button[onclick^="showCh"]');
 assert.match(page.url(),/chapitre=ch9/);await page.goBack();
 await loc('#vSynth.active .studyNote[data-ch=ch9]').waitFor();
 await tap('.chapterNav button');
 await loc('#synthSearch').fill('dénutrition');
 assert(await loc('[data-note="14"]').isVisible());
 await tap('#bnav [data-v=library]');
 await loc('#librarySearch').fill('escarres');
 await tap('[data-chapter=ch13] .ws-chapter-open');
 await tap('#guideBookmark');
 await tap('button[aria-label="Agrandir le texte"]');
 await tap('.guideNotes summary');await loc('#guideNotes').fill('Mon rappel de révision.');
 await loc('#vCh .guideFigure[data-heel]').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot('talon');
 await loc('#vCh [data-heel] .guideZoom').press('Enter');await loc('.guideDialog').waitFor();
 await page.keyboard.press('Escape');
 assert.equal(await loc('dialog[open]').count(),0);
 await ctx.setOffline(true);
 await page.reload();
 await loc('#vCh.active .guideFigure[data-heel]').waitFor();
 assert.equal(await loc('#guideNotes').inputValue(),'Mon rappel de révision.');
 assert.equal(await loc('#guideBookmark').getAttribute('aria-pressed'),'true');
 for(let i=1;i<=20;i++){
  const result=await page.evaluate(n=>{
    showCh('ch'+n);
    const v=document.querySelector('#vCh');
    const g=v.querySelector('.guideFigure .guideDrawing>:is(svg,img)');
    const lesson={n,fig:g.tagName==='IMG'&&g.getAttribute('alt')?2:g.children.length,steps:v.querySelectorAll('.guidePart').length,source:v.querySelectorAll('.guideSources a[href^="https://"]').length,dx:document.body.scrollWidth-innerWidth};
    Fiches.choose(n);
    return {...lesson,dx2:document.body.scrollWidth-innerWidth,fiche:document.querySelector('.studyNote')?.dataset.ch};
  },i);
  assert(result.fig>1&&(i<=17?result.steps>=6:result.steps===3)&&result.source&&result.dx<=1&&result.dx2<=1&&result.fiche==='ch'+i,JSON.stringify(result));
 }
 console.log('Lecture hors ligne · 20 schémas, 20 fiches, clavier, notes et favoris');
 await go('?fiche=14');
 assert.equal(await loc('#noteKnow').getAttribute('aria-pressed'),'true');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['evc.parcours.1']).notes[14]),first);
 for(const mode of ['library','quiz','synth','presentations','feed','meds','scores','dash','podcasts','dict','set','proto','clinique','annales','sujets']){
   await page.evaluate(m=>sw(m),mode);
   await width(mode);assert((await loc('main .view.active').innerText()).trim().length>20,mode);
 }
 await page.evaluate(()=>sw('presentations'));
 await tap('#vPresentations .guideGrid button:first-child');await tap('.studyPanel nav:last-child button:last-child');
 await loc('#slideText .guideDrawing > svg[role="img"]').waitFor();
 await page.evaluate(()=>sw('scores'));
 await loc('form[data-calc="0"] input').nth(0).fill('60');await loc('form[data-calc="0"] input').nth(1).fill('150');await tap('form[data-calc="0"] button');
 assert.match(await loc('form[data-calc="0"] output').innerText(),/26,67/);
 await page.keyboard.press('/');await loc('#searchInput').fill('sarcopénie');await loc('#searchResults button').first().waitFor();
 await page.keyboard.press('Escape');
 await tap('#bnav [aria-controls="workspaceSidebar"]');
 assert(await loc('body.ws-menu-open').count());
 await page.setViewportSize({width:980,height:800});
 await loc('body.ws-menu-open').waitFor({state:'detached'});
 await page.setViewportSize({width:360,height:770});
 await go('?sujet=blanc-2');
 assert.equal(await loc('#paperList [data-rank="55"] textarea').inputValue(),'Reprise · cas fictif');
 await page.goto(new URL('neurogarde/index.html#play:floor',root).href);
 await loc('#pins button').first().waitFor();
 assert.match(await loc('#room').innerText(),/Salon/);
 await shot('elise');
 assert(!requests.some(url=>/\/(?:images|audio|assets)\/|data-bundle\.js|drive\.google\.com/.test(url)));
 assert.deepEqual(errors,[]);
 console.log('Hors ligne ·',stored.length,'fichiers · 15 vues, recherche, menu, quiz, reprise et jeu OK');
 await ctx.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{await test(browser)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
