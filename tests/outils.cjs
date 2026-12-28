/* Parcours public sur profil vierge puis sur stockage prérempli. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4327/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const c=await b.newContext({locale:'fr-FR',hasTouch:true,isMobile:true,viewport:{width:360,height:780}});
  const p=await c.newPage(),l=s=>p.locator(s),errors=[];
  p.setDefaultTimeout(10500);
  p.on('pageerror',e=>errors.push(e.message));
  const go=async q=>{
    await p.goto(new URL(q,root).href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.__geriBooted,null,{timeout:45000});
    await p.evaluate(()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))));
  };
  const shot=async n=>{
    await p.waitForTimeout(330);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/outils-'+n+'.png',animations:'disabled'});
  };
  await go('');
  await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
  await p.evaluate(()=>{
    localStorage.medicalcul_favorites='["mms"]';localStorage.medicalcul_recent='["braden","mna_sf"]';
    localStorage.pod_positions='{"pod-01":35}';localStorage['gDeck.nb-ch02-architecture']='3';
    localStorage.gsynth_mastered='["ch14"]';
  });
  await l('.directMedia button:has-text("Scores")').tap();
  assert.equal(await l('[data-score]').count(),72);
  await shot('liste');
  await l('[data-group="pinned"]').tap();
  assert.equal(await l('[data-score]').count(),1);
  assert(await l('[data-score="mms"]').isVisible());
  await l('[data-group="recent"]').tap();
  await l('[data-pin=braden]').tap();
  await l('[data-group=""]').tap();
  await l('.scoreSearch').fill('escarre');
  assert.equal(await l('[data-score]').count(),2);
  await l('[data-score=braden]').press('Enter');
  assert.equal(new URL(p.url()).search,'?mode=scores&score=braden');
  await shot('braden');
  const submit=()=>l('#vScores [type=submit]').tap();
  await submit();await l('.scWarn').waitFor();
  const fill=async v=>{
    for(const [i,x] of v.entries()){
      const input=l('#vScores input[name=p'+i+'][value="'+x+'"]');
      await input.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await input.tap();
      assert(await input.isChecked(),'Saisie tactile indisponible sur le champ '+i);
    }
    assert(await l('.scDetail output strong').count(),'Calcul automatique avant toute demande');
    await submit();
  };
  await fill([4,3,2,2,1,1]);
  assert.match(await l('.scDetail output').innerText(),/13 \/ 23/);
  assert.equal(await l('.scReview button[data-edit]').count(),6);
  assert.match(await l('.scReview [data-edit="0"] b').innerText(),/4 pts/);
  await shot('resultat');
  await l('.scReview [data-edit="5"]').tap();
  assert.equal(await l('#vScores input[name=p5][value="1"]').evaluate(e=>e===document.activeElement),true);
  await l('#vScores input[name=p5][value="3"]').tap();
  assert.match(await l('.scDetail output').innerText(),/15 \/ 23/);
  await p.goBack();await l('.scoreSearch').waitFor();
  assert.equal(await l('.scoreSearch').inputValue(),'escarre');
  await l('.scoreSearch').fill('4AT');
  await l('[data-score="four_at"]').tap();
  await p.reload({waitUntil:'domcontentloaded'});
  assert.equal(await l('.scDetail h1').innerText(),'4AT');
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.medicalcul_favorites)),['mms','braden']);
  await go('?onglet=scores&score=tug');
  await l('#vScores input[name=p0]').fill('12,5');
  await p.keyboard.press('Enter');
  assert.match(await l('.scDetail output').innerText(),/12,5 s/);
  await p.keyboard.press('/');await l('#searchInput').fill('MMSE');
  await l('#searchResults button').filter({hasText:'Score · MMSE'}).tap();
  assert.equal(new URL(p.url()).searchParams.get('score'),'mms');
  await p.keyboard.press('/');await l('#searchInput').fill('PowerPoint');
  assert.equal(await l('#searchResults button').filter({hasText:'Présentation ·'}).count(),27);
  await p.keyboard.press('Escape');
  await go('?mode=clinique');
  await p.evaluate(()=>{
    ClinicalAssistant.start({setting:'admission',pathwayId:'skin'});
    ClinicalAssistant.openScore('braden');
  });
  await l('#clinicalScoreReturn').waitFor();
  await fill([3,3,3,3,3,2]);
  const banner=await l('#clinicalScoreReturn').boundingBox();
  const meter=await l('#vScores .scMeter').boundingBox();
  assert(meter.y>=banner.y+banner.height-1,'Le bandeau de retour masque le compteur');
  assert(await l('#vScores .scJump').isVisible());
  await shot('consultation');
  await l('.scImport').tap();
  await p.waitForFunction(()=>ClinicalAssistant.inspect().scoreCount===1&&S.view==='clinique');
  console.log('360 px · favoris et récents, clavier, tactile, Braden, 4AT, TUG, retour en consultation OK.');
  await c.setOffline(true);
  await go('?mode=scores');
  const results=await p.evaluate(()=>{
    const formIds=[],links=[],bad=[];
    for(const d of CALCULATEURS){
      sw('scores',{score:d.id,replace:true});
      const v=document.getElementById('vScores');
      if(!v.querySelector('h1')||document.documentElement.scrollWidth>innerWidth+1)bad.push(d.id);
      if(!d.automatic){links.push(v.querySelector('.scSource').href);continue}
      const f=v.querySelector('form');
      for(const [i,o] of d.fields.entries()){
        const input=f.querySelector('[name=p'+i+']');
        if(input.matches(':disabled'))continue;
        if(input.type==='radio'||input.type==='checkbox')input.checked=true;
        else if(input.tagName==='SELECT')input.selectedIndex=1;
        else input.value=String(o.min);
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }
      if(!f.querySelector('output').textContent)bad.push(d.id+' sans calcul automatique');
      f.requestSubmit();
      const out=f.querySelector('output').textContent;
      if(!out||/NaN|undefined|Infinity/.test(out)||document.documentElement.scrollWidth>innerWidth+1)bad.push(d.id);
      formIds.push(d.id);
    }
    return {bad,links,formIds};
  });
  assert.deepEqual(results.bad,[]);assert.equal(results.formIds.length,70);assert.equal(results.links.length,2);
  assert(results.links.every(href=>href.startsWith('https://')));
  await go('?mode=scores&score=lequesne');
  const select=async(i,n)=>{
    const el=l('#vScores input[name=p'+i+'][value="'+n+'"]');
    await el.evaluate(input=>input.scrollIntoView({block:'center',behavior:'instant'}));
    await el.tap();
    await p.waitForFunction(([id,value])=>document.querySelector('#vScores input[name=p'+id+'][value="'+value+'"]').checked,[i,n]);
    assert(await el.isChecked(),p.url()+' · champ '+i+' · choix '+n);
  };
  await select(0,0);
  assert(await l('#vScores input[name=p5]').first().isVisible());
  await select(5,1);
  await select(0,1);
  assert(await l('#vScores input[name=p5]').first().isHidden());
  assert.equal(await l('#vScores input[name=p5]:checked').count(),0);
  assert(await l('#vScores input[name=p6]').first().isVisible());
  await go('?mode=scores&score=npi');
  assert.equal(await l('#vScores fieldset:visible').count(),12);
  await select(0,3);await select(1,2);
  assert.equal(await l('#vScores fieldset:visible').count(),13);
  for(let i=2;i<24;i+=2)await select(i,0);
  assert.match(await l('.scDetail output').innerText(),/6 \/ 144/);
  await select(0,0);
  assert.match(await l('.scDetail output').innerText(),/0 \/ 144/);
  await select(0,2);
  assert.equal(await l('.scDetail output').innerText(),'');
  await l('#vScores button[type=reset]').tap();
  assert.equal(await l('#vScores :checked').count(),0);
  await go('?mode=scores&score=acb');
  await l('#vScores label').filter({hasText:'Oxybutynine'}).tap();await select(1,0);
  assert.match(await l('.scDetail output').innerText(),/3 points/);
  await l('#vScores label').filter({hasText:'Carbamazépine'}).tap();
  assert.match(await l('.scDetail output').innerText(),/5 points/);
  await select(0,0);
  assert.match(await l('.scDetail output').innerText(),/0 points/);
  await go('?mode=scores&score=braden');await p.reload();
  assert.equal(await l('#vScores :checked').count(),0);
  assert.deepEqual(await p.evaluate(()=>[localStorage.pod_positions,localStorage['gDeck.nb-ch02-architecture'],localStorage.gsynth_mastered]),['{"pod-01":35}','3','["ch14"]']);
  console.log('Hors ligne · 70 formulaires et 2 liens externes, aucune valeur résiduelle, progression conservée.');
  await c.setOffline(false);
  for(const w of [320,1280]){
    await p.setViewportSize({width:w,height:820});
    for(const mode of ['scores','presentations','podcasts']){
      await go('?mode='+mode);
      if(mode==='presentations')await l('.nbBook img').first().evaluate(img=>img.decode());
      await shot(mode+w);
    }
  }
  await p.evaluate(()=>{localStorage.gth='dark'});
  await go('?mode=podcasts');await shot('dark');
  await go('?mode=scores&score=aggir');await shot('aggir');
  assert.deepEqual(errors,[]);
  console.log('320 et 1280 px · présentations, podcasts et scores, sans débordement.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
