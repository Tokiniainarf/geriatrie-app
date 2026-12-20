/* Original entry on GitHub Pages. Isolated browser, fictional input, no remote Coach request. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL);
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl']});
 try{
  const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:780},locale:'fr-FR'});
  const p=await c.newPage(),l=s=>p.locator(s),errors=[],requests=[];
  p.setDefaultTimeout(12500);p.on('pageerror',err=>errors.push(err.message));
  p.on('request',req=>requests.push(req.url()));
  const go=async path=>{await p.goto(new URL(path,root).href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__geriBooted,null,{timeout:60000})};
  const width=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width');
  const snap=async label=>{await width();if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/acc-'+label+'.png',animations:'disabled'})};
  await go('');
  await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
  await l('.ws-menu').first().tap();
  await l('[data-workspace-view="clinique"]').tap();
  const field=l('#clinicalApp textarea'),send=l('#clinicalApp .it-send');
  await field.waitFor();assert.equal(new URL(p.url()).search,'?mode=clinique');
  assert.equal(await l('#clinicalApp :is(input,textarea,select)').count(),1);
  assert.equal(await l('.clinical-context-card,.patientLink,.clinical-stepper').count(),0);
  await snap('accueil');assert.equal(await field.inputValue(),'');
  const say=async s=>{await field.fill(s);await send.tap();await p.waitForFunction(()=>document.querySelector('.it-thread>div:last-child :is(.it-answer,.it-alarm)'));await width()};
  const question=()=>l('.it-answer strong').last().innerText();
  await say('84 ans, chute en EHPAD ce matin. Sous apixaban. TA 12/7.');
  assert.match(await question(),/tête/);assert.match(await l('.it-info').innerText(),/120\/70/);
  await snap('chute');
  await say('Non');assert.match(await question(),/connaissance/);
  await say('Je ne sais pas');assert.doesNotMatch(await question(),/connaissance|anticoagulant|tête/);
  await l('.it-bilan').tap();assert.match(await l('.it-summary').innerText(),/Je ne sais pas/);
  assert.match(await l('.it-summary').innerText(),/tête.*Non/);
  await l('[data-dismiss]').tap();
  await l('.it-own button').last().tap();await say('Oui, deux minutes.');
  assert.match(await l('.it-alarm').innerText(),/15 ou le 112/);await snap('alerte');
  await p.evaluate(()=>sw('synth'));await p.evaluate(()=>sw('clinique'));
  assert.equal(await l('.it-own').count(),3);
  assert(!await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href]).includes('apixaban')));
  assert(!requests.some(url=>url.includes('apixaban')||!url.startsWith(root.origin)));
  await c.setOffline(true);
  await go('?mode=clinique');
  assert.equal(await field.inputValue(),'');assert.equal(await l('.it-own').count(),0);
  await say('Elle est passée de 70 à 63 kg en un mois, mesure 1m70.');
  assert.match(await l('.it-info').innerText(),/10 %/);assert.match(await l('.it-info').innerText(),/21,8/);
  assert.match(await question(),/repas/);await snap('poids');
  await go('?mode=clinique');await say('SpO₂ à 87 %, elle est essoufflée.');
  assert.equal(await l('.it-answer').count(),0);assert.match(await l('.it-alarm').innerText(),/saturation/);
  await l('.it-own button').tap();await say('SpO₂ à 97 %, talon rouge en appui sur le matelas.');
  assert.equal(await l('.it-alarm').count(),0);assert.doesNotMatch(await question(),/encore en appui/);
  for(const x of [320,390,800,1280]){await p.setViewportSize({width:x,height:820});await snap(String(x))}
  await go('?mode=clinique');await field.fill('test@example.invalid');await send.tap();
  assert.equal(await l('.it-own').count(),0);assert.match(await l('.it-live').innerText(),/identifiants/);
  assert.deepEqual(errors,[]);
  console.log('Bouton original, saisie unique, chute et négation, correction, transmission, urgence, poids et IMC, marche hors ligne, aucune persistance, 320–1280 px.');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,340),err.stack.split('\n').slice(-2));process.exitCode=1});
