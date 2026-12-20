// Chromium en profil neuf. Les actions passent par les commandes affichées du jeu.
// APP_URL=http://127.0.0.1:4174/ ONLY=cases|labs|lessons|quiz GL=1
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4174/');
assert(['localhost','127.0.0.1','[::1]'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const only=process.env.ONLY;
const clean=t=>t.replace(/\s+/gu,' ').trim();
const a=k=>'[data-a="'+k+'"]';
async function run(browser){
 const {cases}=await import('../neurogarde/src/cases.js');
 const {wardAnswers}=await import('../neurogarde/src/ward-answers.js');
 assert.equal(wardAnswers.length,cases.length);
 const {book,drills}=await import('../neurogarde/src/data.js');
 const {model}=await import('../neurogarde/src/synapse.js');
 const {lessons}=await import('../neurogarde/src/lessons.js');
 const width=+(process.env.WIDTH||360);
 const ctx=await browser.newContext({viewport:{width,height:760},isMobile:width<=850,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 const p=await ctx.newPage(),bugs=[];
 p.on('pageerror',err=>bugs.push(err.message));
 p.setDefaultTimeout(15500);
 let tag='';
 const loc=s=>p.locator(s),tap=k=>loc(a(k)).first().tap();
 const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,n+'.png')})};
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['neurogarde.v1']));
 const no=async s=>assert.equal(await loc(s).count(),0,tag+' · '+s);
 const inside=async (s,t)=>assert(clean(await loc(s).innerText()).includes(clean(t)),tag+' · '+t);
 const absent=async (s,t)=>assert(!clean(await loc(s).innerText()).includes(clean(t)),tag+' · divulgation de '+t);
 const byText=(s,t)=>loc(s).filter({hasText:t}).first();
 try{
 if(!only||only==='cases'){
  await p.goto(game+'?mode=mission');
  for(const c of cases){
   tag='Chambre '+c.i;
   const [decision,control]=wardAnswers[c.i];
   await tap('cases');await tap('goto:'+c.i);
   for(const k of ['chat','rx','obs']){
    await tap('spot:'+k);
    if(k==='chat'){
     await inside('.speech',c.i===12?'Sa fille':c.name.split(' ')[0]);
     if([0,12].includes(c.i)){await p.waitForTimeout(340);await shot('interlocuteur-'+c.i)}
     await tap('overview');
    }
   }
   assert.equal(await loc('.readFact').count(),3);
   await tap('decide');
   const selector=c.dose?'#pins .packPin':'#panel .opt';
   const label=n=>c.dose?book[c.choices[n]].brand:c.choices[n];
   for(const n of [1,2]){
    await byText(selector,label(n)).tap();
    await inside('#panel','Choix incorrect');
    await absent('#panel',label(0));await absent('#panel',c.why);
    await absent('#panel',decision);await absent('#panel',control);
    await no('#panel '+a('give')+',#panel '+a('follow')+',#panel '+a('clue'));
    await tap('retry');
    assert(await byText(selector,label(n)).isDisabled(),tag+' · essai écarté');
   }
   await byText(selector,label(0)).tap();
   if(c.dose){
    await loc('#amount').fill('119');await tap('give');
    await inside('#panel','Choix incorrect');await absent('#panel',c.dose[3]);await absent('#panel',decision);
    await tap('retry');await loc('#amount').fill(String(c.dose[1]).replace('.',','));
    await tap('give');
   }
   await inside('#panel',decision);await absent('#panel',control);
   await tap('follow');
   await byText('#panel .opt',c.follow[1]).tap();
   await absent('#panel',c.follow[0]);await absent('#panel',c.why);await absent('#panel',control);
   await tap('retry');assert(await byText('#panel .opt',c.follow[1]).isDisabled());
   await byText('#panel .opt',c.follow[0]).tap();
   await inside('#panel','Réponse type EVC');await inside('#panel',decision);await inside('#panel',control);
   await loc('#panel .eFold summary').tap();await inside('#panel',c.why);
   await loc('#panel .eFold summary').tap();
   assert.equal((await data()).stars[c.i],1);
   if(c.i===0)await shot('fin-avance');
  }
  assert.equal((await data()).xp,140);
  console.log('14 chambres · deux erreurs de choix, calculs, surveillance, bilan EVC et score unique OK');
 }
 if(!only||only==='labs'){
  await p.goto(game+'?mode=labo');
  const start=(await data()).xp;
  for(const id of ['syn',...Object.keys(book)]){
   tag='Labo '+id;
   const m=model(id);
   await loc('#modal '+a('lab:'+id)).first().tap();
   for(const j of [0,1,m.target]){
    await no('.synPin.shine');
    await tap('site:'+((j+1)%3));await inside('.synHint','Essaie une autre cible');
    await no('.synPin.shine');
    await tap('site:'+j);
   }
   await no('.learnGood');await absent('.labTask',m.explain);
   const answer=t=>byText('.labTask .learnAnswer',t);
   await answer(m.q[2]).tap();await inside('.synHint','Réponse incorrecte');
   await no('.learnGood');await absent('.labTask',m.explain);assert(await answer(m.q[2]).isDisabled());
   await tap('compare:0');assert(await answer(m.q[2]).isDisabled());
   await tap('compare:1');await answer(m.q[1]).tap();await inside('.learnGood','Mission réussie');
   await inside('.labTask',m.explain);
   assert.equal((await data()).labs[id],1);
   await tap('lablist');
  }
  assert.equal((await data()).xp,start);
  console.log('13 missions · cibles, prédiction, comparaison après erreur, nouveau choix et explication différée OK');
 }
 if(!only||only==='lessons'){
  await p.goto(game+'?mode=theorie');
  const start=(await data()).xp;
  let tested=0;
  for(const l of lessons){
   tag='Cours '+l.id;await loc('#modal '+a('lesson:'+l.id)).first().tap();
   for(const [i,step] of l.pages.entries()){
    if(i)await tap('page:'+i);
    if(step[5]){
     for(const wrong of step[5].slice(1)){
      const idx=(await loc('.learnAnswer').allTextContents()).findIndex(t=>clean(t.slice(1))===clean(wrong));assert(idx>=0,wrong);const answer=loc('.learnAnswer').nth(idx);await answer.tap();assert(await answer.isDisabled());
      await no('.learnGood,'+a('pageNext'));await absent('.learnResult',step[6]);
     }
     await loc('.learnAnswer:not(:disabled)').tap();
    }else{
     await loc('#learnNum').fill('991');await loc('#learnCalc button').tap();
     await inside('.learnResult','incorrecte');await no(a('pageNext'));
     await loc('#learnNum').fill(String(step[7][1]).replace('.',','));await loc('#learnCalc button').tap();
    }
    await inside('.learnGood',step[6]);tested++;
   }
   await loc('#modal '+a('school')).first().tap()
  }
  assert.equal(tested,67);
  assert.equal((await data()).xp,start);
  console.log('20 leçons · 67 questions dont 12 calculs, reprise et correction uniquement après réussite OK');
 }
 if(!only||only==='quiz'){
  await p.goto(game+'?mode=mission');
  const b=await data();
  for(const kind of ['number','names']){
   tag='Défi '+kind;
   await loc('#head '+a('train')).tap();
   await tap('quiz:'+kind);
   const title=clean(await loc('.question').innerText());
   if(kind==='number'){
    const d=Object.values(drills).find(row=>clean(row[0])===title);
    assert(d,title);
    await loc('#numAnswer').fill('991');await tap('confirmNumber');
    await inside('.quizRetry','incorrecte');await no(a('nextq'));await absent('#modal',d[3]);
    await loc('#numAnswer').fill(String(d[1]).replace('.',','));await tap('confirmNumber');
    await inside('#modal',d[3]);
   }else{
    const med=Object.values(book).find(m=>title==='Quelle est la DCI de '+m.brand+' ?');
    assert(med,title);
    const choices=await loc('#modal .opt b').allTextContents();
    for(const [j,c] of choices.entries())if(c!==med.dci){
     await tap('answer:'+j);await no('.correct,'+a('nextq'));await inside('.quizRetry','incorrecte')
    }
    await tap('answer:'+choices.indexOf(med.dci));
   }
   await inside('#modal','Validé après reprise');
   await tap('nextq');await no(a('nextq'));await loc('#modal '+a('train')).tap();
   await loc('#modal '+a('close')).first().tap();
  }
  const done=await data();
  assert.equal(done.quiz,b.quiz+2);assert.equal(done.correct,b.correct);assert.equal(done.xp,b.xp);
  console.log('Défis · calcul à la virgule, choix multiples, premier essai et absence de double crédit OK')
 }
 assert.deepEqual(bugs,[])
 }catch(e){console.error(tag,bugs);await shot('erreur-reprise');throw e}
 finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{await run(browser)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
