/* Depuis l'entrée publique, dans un profil fictif et sans requête au Coach. */
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:3849/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:800},locale:'fr-FR'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(25000);
 const l=s=>page.locator(s),tap=s=>l(s).tap(),here='.eaHere ';
 const go=async params=>{
   await page.goto(new URL('index.html?'+params,root).href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__geriBooted);
 };
 try{
   await go('mode=feed');
   await tap('[data-session=annales]');
   const time=l('.eaTools [data-time]'),session=l('.eaTools [data-subject]');
   assert.equal(await session.locator('option').count(),31);
   assert.equal(await l('.eaSolution .wrBody').count(),0);
   await time.selectOption('10');
   assert.equal(await l('.eaPage[data-index="1"] .eaClock b').textContent(),'10');
   await tap(here+'.eaClock');
   const sec=await l(here+'.eaClock b').innerText();
   await page.waitForTimeout(1150);
   assert.equal(await l(here+'.eaClock b').innerText(),sec);
   await tap(here+'.eaClock');
   await l(here+'.wrPlan').waitFor();
   await tap(here+'[data-mark=retry]');
   await time.selectOption('0');
   assert.equal(await l('.eaPage[data-index="1"] .eaClock b').textContent(),'Libre');
   await tap(here+'[data-exam=next]');
   await l('.eaHere[data-index="1"]').waitFor();
   assert.equal(await l('.eaSolution .wrBody').count(),0);
   await tap(here+'[data-exam=answer]');
   const fried=l(here+'.edTest');
   assert.match(await fried.locator('output').innerText(),/Robuste/);
   for(const i of [0,2,4])await fried.locator('[data-criterion="'+i+'"]').tap();
   assert.match(await fried.locator('output').innerText(),/3 .*Fragile/);
   await session.selectOption('evcp-2024');
   await time.selectOption('30');
   const dossier=l(here+'.eaStory'),reading=l(here+'.eaReading');
   assert.equal(await l(here+'.eaReading .eaStory + .eaAsk').count(),1);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await dossier.locator('.eaDose').count(),6);
   assert.match(await l(here+'.eaAsk h2').innerText(),/prescription de metformine/);
   assert.match(await l(here+'.eaFolio').innerText(),/Adapté du CNG/);
   assert(await reading.evaluate(el=>{
     const ask=el.querySelector('.eaAsk');
     return !el.scrollTop&&el.scrollHeight<=el.clientHeight&&parseFloat(getComputedStyle(ask).borderLeftWidth)>=3;
   }),'Q1 et l’ordonnance tiennent sur 360 × 800');
   await tap(here+'[data-exam=next]');
   await l('.eaHere[data-index="1"]').waitFor();
   assert(await reading.evaluate(el=>!el.scrollTop&&el.scrollHeight<=el.clientHeight));
   await page.setViewportSize({width:340,height:640});
   await tap(here+'[data-exam=prev]');
   await l('.eaHere[data-index="0"]').waitFor();
   assert.equal(await l(here+'.eaClock b').innerText(),'Lire');
   assert.match(await dossier.innerText(),/Metformine/);
   assert.doesNotMatch(await dossier.innerText(),/Premier bilan|Examen respiratoire/);
   await dossier.evaluate(el=>window.initial=el.firstElementChild);
   assert(await l('.eaHere.eaPinned .eaAsk').isVisible());
   assert.match(await l(here+'[data-exam=answer]').innerText(),/Voir le corrigé/);
   await tap(here+'[data-exam=jump]');
   await page.waitForFunction(()=>!document.querySelector('.eaHere.eaPinned'));
   assert.equal(await l(here+'.eaSolution .wrPlan').count(),0);
   await page.waitForFunction(()=>/^\d+$/.test(document.querySelector('.eaHere .eaClock b').textContent));
   const position=await reading.evaluate(el=>el.scrollTop);
   assert(position>0);
   await tap(here+'[data-exam=next]');
   await l('.eaHere[data-index="1"]').waitFor();
   assert(await dossier.evaluate(el=>el.firstElementChild===window.initial));
   const second=await reading.evaluate(el=>el.scrollTop);
   assert(second>=position&&second<=position+32);
   assert.equal(await l(here+'[data-exam=answer]').getAttribute('data-read'),'no');
   await tap(here+'[data-exam=answer]');
   assert.equal(await l(here+'.wrPlan').count(),1);
   await tap(here+'[data-exam=answer]');
   assert.equal(await reading.evaluate(el=>el.scrollTop),second);
   await tap(here+'[data-exam=next]');
   assert.match(await dossier.innerText(),/Premier bilan/);
   assert.equal(await dossier.locator('.eaMeasure').count(),14);
   assert.doesNotMatch(await dossier.innerText(),/Examen respiratoire/);
   await reading.focus();
   await page.keyboard.press('ArrowLeft');
   assert.doesNotMatch(await dossier.innerText(),/Premier bilan/);
   await tap('[data-session=mix]');assert.equal(await l('.eaWrap').count(),0);
   await page.setViewportSize({width:360,height:800});
   await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:150000});
   await ctx.setOffline(true);
   await go('sujet=evcf-2025&question=1');
   assert.equal(await l('#written-q2025-1-1 [data-mark=retry]').getAttribute('aria-pressed'),'true');
   await go('mode=meds&med=Laroxyl');
   await tap('.med-card[open] [data-evc-id=q2024-1-7]');
   assert.equal(ctx.pages().length,1);
   await tap('#written-q2024-1-7 .wrAnswer>summary');
   assert.equal(await l('#written-q2024-1-7 .wrCaption').count(),5);
   await go('sujet=evcp-2024&question=6');
   await tap('#written-p2024-1-6 .wrStepLink');
   await l('.eaHere[data-index="5"]').waitFor();
   assert.match(await dossier.innerText(),/Examen respiratoire/);
   assert.equal(await l(here+'h2').count(),1);
   await go('mode=feed&serie=evcf-2024&question=7');
   await tap(here+'[data-exam=answer]');
   assert.equal(await l(here+'.edMini').count(),5);
   await tap(here+'.edReplay');
   await page.emulateMedia({reducedMotion:'reduce'});
   await go('mode=feed&serie=evcf-2024&question=7');
   await l('.eaHere[data-index="6"]').waitFor();
   await time.selectOption('0');
   await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('ArrowDown');
   await l('.eaHere[data-index="7"]').waitFor();
   assert.equal(await l(here+'.eaAsk').evaluate(el=>el.getAnimations().length),0);
   await page.keyboard.press('Enter');await l(here+'.edReceptor').waitFor();
   assert.equal(await l(here+'.eaSolution').evaluate(el=>el.getAnimations({subtree:true}).length),0);
   // Vérifier le lecteur sur chaque millésime et tous les débuts de dossiers.
   const figures=await page.evaluate(()=>{
     const picker=document.querySelector('[data-subject]'),sessions=EvcAnnals.feed.subjects();
     const annees=new Set(),cols=new Set();
     const seen={P:0,F:0,dossiers:0,fixes:0,questions:0,autres:0},problems=[];
     for(const s of sessions){
       localStorage.setItem('evc.feed.position.'+s.id,'1');
       localStorage.setItem('evc.reprise.position.'+s.id,'1');
       picker.value=s.id;picker.dispatchEvent(new Event('change'));
       seen[s.code]++;
       let prev=null;
       for(const [i,row] of s.rows.entries()){
         const current=document.querySelector('.eaHere');
         const area=current.querySelector('.eaReading'),story=area.querySelector('.eaStory');
         const title=area.querySelector('.eaAsk h2'),frame=story?title.parentElement:title;
         const id=row.item.id;
         if(+current.dataset.index!==i||!title||parseFloat(getComputedStyle(frame).borderLeftWidth)<3)problems.push(id+' cadre');
         if(area.scrollWidth>area.clientWidth+2||area.querySelector('.wrBody'))problems.push(id+' largeur ou solution');
         if(story){
           if(!row.k)seen.dossiers++;
           else if(prev!==story)problems.push(id+' nouveau récit');
           const rect=area.getBoundingClientRect(),where=frame.getBoundingClientRect();
           if(current.classList.contains('eaPinned'))seen.fixes++;
           if((where.bottom>rect.bottom+3||where.top<rect.top-3)&&current.querySelector('[data-exam=answer]').dataset.read!=='yes')problems.push(id+' position');
           if(frame.scrollHeight>frame.clientHeight+1||area.querySelectorAll('h2').length!==1)problems.push(id+' répétition');
           prev=story;
         }
         const correction=document.createElement('template');
         correction.innerHTML=EvcAnnals.feed.correction(row.item);
         const inner=correction.content,alt=inner.querySelector('.wrOther');
         if(alt){
           seen.autres++;annees.add(id.slice(1,5));cols.add(id[0]);
           if(!alt.open||alt.closest('.wrLines')||!alt.querySelector('a[href^="https:"]')||alt.querySelector('summary').textContent!=='Autre')problems.push(id+' variante');
           const lead=['q2021-1-13','p2025-2-7'].includes(id);
           if(lead&&inner.querySelector('.wrLead')?.textContent!==row.item.a[0])problems.push(id+' nom de l’outil');
           if(inner.querySelectorAll('.wrText').length!==row.item.a.length-Number(lead))problems.push(id+' nombre attendu');
         }
         if(id==='q2023-1-1'&&[...inner.querySelectorAll('.wrNo')].map(e=>e.textContent).join()!=='1,2,3')problems.push(id+' numérotation');
         seen.questions++;
         if(i+1<s.rows.length)current.querySelector('[data-exam=next]').click();
       }
     }
     return {seen,problems,annees:[...annees].sort(),collections:[...cols].sort()};
   });
   assert.deepEqual(figures.problems,[]);
   assert.equal(figures.seen.P,15);
   assert.equal(figures.seen.F,16);
   assert.equal(figures.seen.questions,438);
   assert.equal(figures.seen.dossiers,43);
   assert(figures.seen.fixes>0);
   assert.equal(figures.seen.autres,46);
   assert.equal(figures.annees.length,16);
   assert.deepEqual(figures.collections,['p','q']);
   console.log('Couverture des annales',figures.seen);

   assert.deepEqual(errors,[]);
   console.log('Feed · 31 épreuves, minuteur, énoncé long, progression, Laroxyl, hors ligne et clavier OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
