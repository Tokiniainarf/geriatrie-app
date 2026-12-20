/* Mobile QA for the public entry points only. No outgoing request to the
   revision space. Its address is supplied at test time by the owner. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4196/geriatrie-app/');
const partner=process.env.REVISION_ORIGIN;
const shots=process.env.SHOTS;
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
assert(partner&&new URL(partner).origin===partner);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{
 const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:780},locale:'fr-FR'});
 // Le cadre est doublé localement avant toute navigation, sans charger le site privé.
 await c.addInitScript(()=>{
   const proto=HTMLIFrameElement.prototype,src=Object.getOwnPropertyDescriptor(proto,'src');
   Object.defineProperty(proto,'src',{...src,set(url){
     if(!this.classList.contains('it-host'))return src.set.call(this,url);
     this.testTarget=url;
     return src.set.call(this,'about:blank');
   }});
 });
 const page=await c.newPage(),errors=[],l=s=>page.locator(s);
 page.setDefaultTimeout(10500);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',req=>{if(!req.url().startsWith(root.origin))errors.push('unexpected request')});
 const go=async path=>{
   await page.goto(new URL(path,root).href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__geriBooted,null,{timeout:65000});
 };
 const width=async label=>assert(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1),label);
 const snap=async label=>{if(shots)await page.screenshot({path:shots+'/liaison-'+label+'.png',animations:'disabled'})};
 await go('?mode=clinique#revisions=https%3A%2F%2Fexemple.invalid');
 await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
 assert.equal(await l('.linkedPractice').count(),0);
 await go('actualiser.html?mode=clinique#revisions='+encodeURIComponent(partner));
 await l('.it-access').waitFor();
 assert(!new URL(page.url()).hash);
 assert(await l('[aria-label="Thème"]').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
 await snap('accueil');await width('landing');
 const handshake=()=>page.evaluate(origin=>{
   const f=document.querySelector('.it-host'),url=new URL(f.testTarget),nonce=url.hash.slice(1);
   const ack=(from,key,source)=>window.dispatchEvent(new MessageEvent('message',{source,origin:from,data:{type:'evc.accueil',nonce:key,height:512}}));
   ack('https://invalid.example',nonce,f.contentWindow);ack(origin,nonce+'a',f.contentWindow);ack(origin,nonce,window);
   const ignored=f.hidden&&!f.style.height;
   ack(origin,nonce,f.contentWindow);
   return {ignored,visible:!f.hidden,local:!document.querySelector('.it-local').hidden,clean:url.pathname==='/entretien'&&!url.search&&url.origin===origin&&nonce.length===36,height:f.style.height};
 },partner);
 assert.deepEqual(await handshake(),{ignored:true,visible:true,local:false,clean:true,height:'524px'});
 await width('conversation intégrée');
 await page.evaluate(()=>sw('synth'));await page.evaluate(()=>sw('clinique'));
 assert.equal(await l('.it-host').count(),1);
 await l('.it-access summary').tap();await l('.it-swap').tap();
 await l('.it-local textarea').fill('TESTFICTIF');
 await l('.it-send').tap();await l('.it-own').waitFor();
 assert(!await l('.it-host').evaluate(f=>f.testTarget.includes('TESTFICTIF')));
 await go('?mode=clinique');
 await l('.it-access').waitFor();
 await l('.it-local textarea').fill('Récit sur cet appareil');
 assert.deepEqual(await handshake(),{ignored:true,visible:false,local:true,clean:true,height:'524px'});
 assert.equal(await l('.it-local textarea').inputValue(),'Récit sur cet appareil');
 await snap('entretien');
 await go('?mode=clinique');
 await l('.it-connect').waitFor();
 assert.equal(new URL(await l('.it-connect').getAttribute('href')).search,'?mode=clinique');
 assert(await l('.it-local textarea').isVisible());
 console.log('Intégration simulée. Origine, cadre, identifiant, absence de transfert, saisie en cours et repli contrôlés.');
 await go('?mode=quiz&n=13');
 await l('#vQuiz .linkAnswer button').first().waitFor();
 for(const x of [320,360,768,1280]){
   await page.setViewportSize({width:x,height:780});await width('quiz '+x);
   if(x===360)await snap('quiz');
 }
 await page.setViewportSize({width:360,height:780});
 // Simule seulement la destination. Le test vérifie ce que la page publique
 // envoie après vérification de l’onglet, de l’origine et de l’identifiant.
 for(const [path,id,sel] of [['?mode=quiz&n=13','test-13','#vQuiz .guideQuiz'],['?mode=quiz&n=12','cas-12-1','.chapterPractice'],['?chapitre=ch19','cas-19-2','.guideExercise'],['?fiche=14&rappel=1','memo-14-0','.noteAsk'],['?sujet=blanc-2&question=11','b2F-1-11','#written-b2F-1-11'],['?sujet=evcf-2025&question=2','q2025-1-2','#written-q2025-1-2']]){
    await go(path);
    const group=l(sel).nth(id==='cas-19-2'?1:0);
    if(await group.locator('details.wrDraft:not([open])').count())await group.locator('.wrDraft summary').tap();
    const area=group.locator('textarea').first(),btn=group.locator('.linkAnswer button').first();
    await area.fill('Exemple fictif.');
    await page.evaluate(()=>{
       window.record=[];window.open=(url)=>{window.link=new URL(url);return window};
       window.postMessage=(msg,origin)=>record.push({msg,origin});
    });
    await btn.tap();await width(id);
    if(id==='b2F-1-11')await snap('blanc');
    const seen=await page.evaluate(({origin,id})=>{
       const nonce=link.hash.slice(7);
       const ack=(from,ref,key)=>window.dispatchEvent(new MessageEvent('message',{source:window,origin:from,data:{type:'evc.pret',id:ref,nonce:key}}));
       ack('https://invalid.example',id,nonce);ack(origin,'incorrect',nonce);ack(origin,id,nonce+'a');
       const count=record.length;ack(origin,id,nonce);ack(origin,id,nonce);
       return {count,record,path:link.search,leak:link.href.includes('fictif')};
    },{id,origin:partner});
    assert.equal(seen.count,0);assert.equal(seen.record.length,1,id);assert(!seen.leak);
    assert.equal(seen.record[0].msg.value,'Exemple fictif.');assert.equal(seen.record[0].msg.id,id);
    assert.equal(seen.record[0].origin,partner);
    assert.equal(seen.path,path.startsWith('?sujet=')?path:'?exercice='+id);
    assert.equal(await area.inputValue(),'Exemple fictif.');
    console.log(id,'un seul envoi, bon destinataire, aucune copie dans le lien');
 }
 await c.setOffline(true);
 await go('?mode=quiz&n=13');
 await page.waitForFunction(()=>!navigator.onLine);
 const offlineButton=l('#vQuiz .linkAnswer button').first();
 await offlineButton.evaluate(el=>el.scrollIntoView({block:'center'}));
 await offlineButton.tap();
 await page.waitForFunction(()=>document.querySelector('#vQuiz .linkAnswer small').textContent.includes('Hors ligne'));
 assert.match(await l('#vQuiz .linkAnswer small').first().innerText(),/Hors ligne/);
 assert.equal(await l('#practiceDraft').inputValue(),'Exemple fictif.');
 await l('#vQuiz .guideQuiz details summary').first().tap();
 assert(await l('#vQuiz .guideQuiz details[open]').count());
 await go('?mode=clinique');
 await l('.it-access').waitFor();
 assert.equal(await l('.it-host').count(),0);
 await l('.it-access summary').tap();await l('.it-unpair').tap();
 assert.equal(await l('.linkedPractice').count(),0);
 await c.setOffline(false);
 await go('?mode=quiz&n=13');assert.equal(await l('.linkedPractice').count(),0);
 assert.equal(await l('#practiceDraft').inputValue(),'Exemple fictif.');
 assert.deepEqual(errors,[]);
 console.log('Déconnexion, accès classique, dissociation sans perte de brouillon OK.');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,390),err.stack.split('\n').slice(-2));process.exitCode=1});
