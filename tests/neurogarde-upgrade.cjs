// Passage réel du jeu 311 ou 314 au paquet servi.
// PREVIOUS_DIR désigne l'ancienne édition personnelle v314 (avec son cache). Aucun objet de progression n'est injecté.
// APP_URL=http://127.0.0.1:4175/ node tests/neurogarde-upgrade.cjs
// LEGACY_WORKER=1 ne s'utilise que sur la compilation intégrale servie en local.
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const http=require('node:http'),path=require('node:path'),os=require('node:os'),fs=require('node:fs');
const {createHash}=require('node:crypto'),assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4174/');
assert(['localhost','127.0.0.1','[::1]'].includes(root.hostname));
const rev='9c290e118d7eaee9fde3b968a5fc8e82bdd70fab';
const publicEdition=!!process.env.PUBLIC_PAGES;
const legacyWorker=!!process.env.LEGACY_WORKER||publicEdition,previous=process.env.PREVIOUS_DIR;
assert(!(previous&&legacyWorker));
const edition=previous&&path.resolve(previous);
if(edition){
 const manifest=JSON.parse(fs.readFileSync(path.resolve(edition,'../manifest.json')));
 assert.equal(manifest.key,'4ae807b67efe34f8','édition personnelle v314 attendue');
 assert(!manifest.files.some(f=>/data(-bundle)?\.js|\.pdf$|^images/.test(f)));
}
const digest=b=>createHash('sha256').update(b).digest('hex');
const original=file=>execFileSync('git',['show',rev+':'+file],{cwd:path.resolve(__dirname,'..'),maxBuffer:3000000});
// Seuls les fichiers qui diffèrent entre les deux versions sont substitués.
// Ni le manuel ni les images ne sont exportés. Le serveur reste en boucle locale.
const oldApp=['sw.js','index.html','app.js','appsearch.js','essentiels-a.js','essentiels-b.js','essentiels.css',
 'evc-annales.css','evc-annales.js','evc-series.js','fiches.js','workspace.js','clinical-assistant.js'];
const oldFiles=new Map(['neurogarde/index.html','neurogarde/style.css','neurogarde/game.js',
 ...(legacyWorker?oldApp:previous?JSON.parse(fs.readFileSync(path.resolve(edition,'../manifest.json'))).files:[])].map(file=>{
  if(edition)assert(!file.includes('..')&&!path.isAbsolute(file));
  return [file,edition?fs.readFileSync(path.resolve(edition,file)):original(file)]
 }));
const previousFiles=new Set();
if(publicEdition){
 const worker=oldFiles.get('sw.js').toString();
 for(const f of require('node:vm').runInNewContext(worker.slice(0,worker.indexOf('const coreURLs'))+';CORE')){
  assert(!f.includes('..')&&f.startsWith('./'));
  previousFiles.add(f.slice(2));
 }
}
let legacy=true;
const server=http.createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://127.0.0.1/').pathname.slice(1)||'index.html';
  if(process.env.DEBUG_UPGRADE && (path==='sw.js'||path.includes('neurogarde/index')||path.includes('neurogarde/game')))console.log('Servi',legacy?'old':'new',req.url);
  res.setHeader('Cache-Control','no-store');
  if(legacy&&oldFiles.has(path)){
   res.setHeader('Content-Type',path.endsWith('.html')?'text/html':path.endsWith('.css')?'text/css':path.endsWith('.woff2')?'font/woff2':path.endsWith('.jpg')?'image/jpeg':path.endsWith('.png')?'image/png':'text/javascript');
   return res.end(oldFiles.get(path));
  }
  if(legacy&&publicEdition&&previousFiles.has(path)){
   const mime={css:'text/css',js:'application/javascript',webp:'image/webp',woff2:'font/woff2',png:'image/png',jpg:'image/jpeg',json:'application/json',pdf:'application/pdf'};
   res.setHeader('Content-Type',mime[path.split('.').at(-1)]||'text/plain');
   return fs.createReadStream(require('node:path').resolve(__dirname,'..',path)).pipe(res);
  }
  // L'édition personnelle exclut l'ancien cache du manuel, même pour le test.
  if(legacy&&path==='sw.js'){res.writeHead(404);return res.end()}
  const source=new URL(req.url.slice(1),root);
  assert.equal(source.origin,root.origin);
  const r=await fetch(source);
  res.writeHead(r.status,{'Content-Type':r.headers.get('content-type')||'application/octet-stream'});
  res.end(Buffer.from(await r.arrayBuffer()));
 }catch(e){res.writeHead(500);res.end(e.message)}
});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'garde-upgrade-'));
const cmd=k=>'[data-cmd="'+k+'"]',obj=n=>'[data-object="'+n+'"]';
let ctx,page;
const errors=[];
async function launch(){
 ctx=await chromium.launchPersistentContext(profile,{
  executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl'],
  viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 page=ctx.pages()[0]||await ctx.newPage();
 // Certains Chromium restaurent le dernier onglet du profil avant que
 // Playwright ne puisse observer son script. Forcer une navigation complète.
 await page.goto('about:blank');
 page.setDefaultTimeout(25000);
 page.on('pageerror',err=>errors.push(err.message));
 if(process.env.DEBUG_UPGRADE)page.on('response',r=>console.log('Reçu',r.status(),r.url()));
}
const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('evc.garde30.1')));
const points=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('evc.parcours.1')));
const tap=q=>page.locator(q).tap();
const act=k=>tap(cmd(k));
const room=()=>page.locator('#room').innerText();
const checkScene=require('./neurogarde-frame.cjs');
const shot=async n=>{await page.waitForTimeout(600);await checkScene(page,n)};
async function answer(text){
 await page.locator('#panel .eChoice').filter({hasText:text}).first().tap();
 await page.locator('#verdict').waitFor();
 await act('continue')
}
async function script(url){
 const [response]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname==='/neurogarde/game.js'),url()]);
 const bytes=await response.body();
 console.log('game.js',response.url().split('?').at(-1),'cache',response.fromServiceWorker(),digest(bytes));
 return digest(bytes)
}
async function main(){
 const {ids}=await import('../neurogarde/src/programme.js');
 const freshHash=digest(Buffer.from(await (await fetch(new URL('neurogarde/game.js',root))).arrayBuffer()));
 const oldHash=digest(oldFiles.get('neurogarde/game.js'));
 if(legacyWorker)assert.match(await (await fetch(new URL('sw.js',root))).text(),publicEdition?/geriatrie-public-/:/geriatrie-v315/);
 assert.notEqual(freshHash,oldHash);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const game='http://127.0.0.1:'+server.address().port+'/neurogarde/index.html';
 await launch();
 assert.equal(await script(()=>page.goto(game+'#play:p4')),oldHash);
 let priorSheet;
 const study=async query=>{
  await page.goto(new URL('../index.html?'+query,game).href);
  if(publicEdition&&!legacy)await page.waitForFunction(()=>window.EvcPublic&&window.__geriBooted);
  else await page.locator('#appPreloader.hide').waitFor({state:'attached'});
 };
 const savedStudy=()=>page.evaluate(()=>['gsynth_mastered','evc.ecrits.draft.q2025-1-2']
  .map(k=>localStorage.getItem(k)).concat(JSON.parse(localStorage['evc.parcours.1']).notes[14]));
 if(legacyWorker){
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:60000});
  await study('fiche=14');
  assert((await page.evaluate(()=>caches.keys())).includes('geriatrie-v311'));
  await tap('#noteKnow');await tap('.testNote');await tap('.noteAsk summary');await tap('.judgeNote button:first-child');
  await study('sujet=evcf-2025&question=2');
  await tap('#written-q2025-1-2 .wrDraft summary');
  await page.locator('#written-q2025-1-2 textarea').fill('Reprise de la version 311');
  priorSheet=await savedStudy();
  assert(priorSheet.every(Boolean));
  await page.goto(game+'#play:p4');
 }
 if(previous)await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 for(let j=0;j<3;j++)await tap((previous?'#pins ':'#panel ')+cmd('observe:'+j));
 if(!previous)await act('collected');
 await act('continue');
 // Le texte et le nombre des choix sont ceux des moteurs 311 et 314.
 // L'édition actuelle a reformulé notamment la question d'orthostatisme.
 for(const label of [
  'Organiser une réduction progressive',
  'Relever les doses réelles et convenir de petits paliers avec suivi',
  'Réévaluer et ralentir la décroissance',
  'Benzodiazépine anxiolytique',
  'Pression et pouls couché puis debout si possible'
 ])await answer(label);
 await page.locator('.eFinish').waitFor();
 const witness=(await data()).done.p4;
 assert.equal(witness.n,5);
 await page.goto(game+'#play:floor');
 if(previous){
   for(let i=0;i<2;i++){await tap(obj(0));await act('continue')}
   await tap(obj(0));
   assert.match(await page.locator('#panel').innerText(),/Vérifier le récit/);
   assert((await page.evaluate(()=>caches.keys())).includes('garde-privee-4ae807b67efe34f8'));
 }else{
   await tap('#pins '+cmd('intro:0'));await tap('#pins '+cmd('intro:1'));await act('begin');
   await answer('Évaluer fonctions vitales, douleur et traumatisme');
   await answer('Heure possible, mécanisme, douleur, traitement et temps au sol');
   await tap('#pins '+cmd('observe:0'));await tap('#pins '+cmd('observe:2'));
 }
 const run=(await data()).runs.floor,previousXP=await points();
 assert.equal(run.i,2);
 assert.deepEqual(run.collection.seen,previous?[0]:[0,2]);
 if(!previous)assert(!run.storyPath);
 await shot('ancienne-partie');
 console.log('Version '+(previous?314:311)+' · cas p4 terminé',witness.n,'sur',witness.total,'· Élise, examen au sol',run.collection.seen,'· XP',run.xp);
 await ctx.close();ctx=null;
 legacy=false;
 await launch();
 const first=await script(()=>page.goto(previous?new URL('../actualiser.html',game).href:game+'#play:floor'));
 if(previous)assert.equal(page.url(),game+'#play:floor');
 if(legacyWorker&&first===oldHash){
   await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
   // Un cache ouvert peut encore être vide pendant l’installation. Attendre
   // une vraie prise de contrôle, avec le nouveau jeu déjà présent hors ligne.
   await page.evaluate(async(pub)=>{
    const limit=performance.now()+70000;
    while(performance.now()<limit){
      const keys=await caches.keys(),reg=await navigator.serviceWorker.getRegistration();
      if((pub?keys.some(k=>k.startsWith('geriatrie-public-'))&&keys.includes('geriatrie-v311'):keys.includes('geriatrie-v315')&&!keys.includes('geriatrie-v311'))&&
        reg.active?.state==='activated'&&navigator.serviceWorker.controller===reg.active&&
        await caches.match('/neurogarde/game.js')){
          if(!pub)return;
          // The old worker remains active while the public release is downloading.
          // Ask the controller to identify its release before testing the reload.
          const reply=await new Promise(ok=>{
            const channel=new MessageChannel();
            channel.port1.onmessage=e=>ok(e.data);
            reg.active.postMessage({type:'edition'},[channel.port2]);
            setTimeout(()=>ok(null),350);
          });
          if(reply?.version&&reply.personal&&keys.some(k=>k.endsWith(reply.version)))return;
        }
      await new Promise(resolve=>setTimeout(resolve,125))
    }
    throw Error('Mise à jour incomplète du cache local');
   },publicEdition);
   if(process.env.DEBUG_UPGRADE&&!publicEdition)console.log(await page.evaluate(async()=>{
    const c=await caches.open('geriatrie-v315'),r=await c.match('/neurogarde/index.html'),js=await c.match('/neurogarde/game.js');
    return [await caches.keys(),(await r?.text())?.slice(-85),(await js?.arrayBuffer())?.byteLength]
   }));
   assert.equal(await script(()=>page.reload()),freshHash)
 }else assert.equal(first,freshHash);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:65000});
 const ask='[data-cmd^="ask:"]',out='[data-cmd^="overview:"]';
 await page.locator(ask).waitFor();
 assert.deepEqual((await data()).done.p4,witness);
 assert.deepEqual((await data()).runs.floor,run);
 assert.deepEqual(await points(),previousXP);
 assert.match(await room(),/Examen.*Élise/);
 assert.match(await page.locator('.visitCard').innerText(),/Pas de plaie/);
 assert.equal(await page.locator('.speech').count(),0);
 await page.waitForTimeout(1570);await shot('reprise');
 await tap(ask);await tap(ask);
 await page.locator('.speech').waitFor();
 await shot('question-reprise');
 const paused=(await data()).runs.floor;
 assert.deepEqual(paused.collection.seen,run.collection.seen);
 assert.equal(paused.asked[2][0],2);assert.equal(paused.xp,run.xp);
 await ctx.setOffline(true);
 assert.equal(await script(()=>page.reload()),freshHash);
 assert.deepEqual((await data()).runs.floor,paused);
 assert.match(await page.locator('.speech').innerText(),/je ne sais pas/);
 await tap(ask);await tap(out);
 if(previous){
   await tap(obj(2));await tap(ask);await tap(out);
 }
 await page.locator(obj(1)).waitFor();
 assert.match(await room(),/Salon.*Examen/);
 assert.equal(await page.locator('#pins :disabled').count(),2);
 await shot('apres-entretien');
 await page.waitForFunction(()=>!!document.querySelector('[data-object="1"]').style.getPropertyValue('--line'));
 const coords=await page.locator(obj(1)).evaluate(b=>{
  const r=b.getBoundingClientRect(),a=parseFloat(b.style.getPropertyValue('--angle')),d=parseFloat(b.style.getPropertyValue('--line'));
  const x=r.left+r.width/2+d*Math.cos(a),y=r.top+r.height/2+d*Math.sin(a);
  return {x,y,id:document.elementFromPoint(x,y).id}
 });
 assert.equal(coords.id,'world');
 await page.touchscreen.tap(coords.x,coords.y);
 await page.touchscreen.tap(coords.x,coords.y);
 const interim=(await data()).runs.floor;
 assert.deepEqual(interim.collection.seen,[0,2,1]);assert.equal(interim.xp,run.xp);
 await act('file');
 assert.equal(await page.locator('#modal').getByText(/Respiration libre et pouls radial/).count(),1);
 await tap('#modal .mHead '+cmd('close'));
 await ctx.setOffline(true);
 assert.equal(await script(()=>page.reload()),freshHash);
 assert.deepEqual((await data()).runs.floor,interim);
 assert.deepEqual((await data()).done.p4,witness);
 assert.match(await room(),/Examen.*Élise/);
 assert.match(await page.locator('.visitCard').innerText(),/Respiration libre/);
 await tap(out);
 assert.equal(await page.locator('#pins :disabled').count(),3);
 await shot('hors-ligne');
 await tap(obj(3));await tap(ask);await tap(out);
 await page.locator('#verdict').waitFor();
 assert.match(await room(),/Salon.*Examen/);
 const confirmed=(await data()).runs.floor;
 assert.equal(confirmed.i,2);assert.equal(confirmed.xp,run.xp+2);
 assert.equal(confirmed.answer.ok,true);
 assert.equal(await page.locator('#pins button').count(),0);
 assert.equal(await script(()=>page.reload()),freshHash);
 assert.deepEqual((await data()).runs.floor,confirmed);
 await act('continue');
 await page.locator(obj(0)).waitFor();
 assert.match(await room(),/Urgences.*Imagerie/);
 assert.equal((await data()).runs.floor.i,3);
 assert.deepEqual((await data()).done.p4,witness);
 await shot('arrivee-urgences');
 await page.goto(game+'#finish:p4');
 await page.locator('.eFinish').waitFor();
 const oldReview=await page.locator('#eHub').textContent();
 assert(oldReview.includes(witness.n+' / '+witness.total));
 assert.match(oldReview,/Bilan de la partie précédente conservé/);
 for(const step of ids.p4.steps.slice(ids.p4.extraStart)){
   assert(!oldReview.includes(step.ask));
   assert(!oldReview.includes(step.evc[0]))
 }
 assert.deepEqual((await data()).done.p4,witness);
 console.log('Jeanne · bilan de l’ancienne partie conservé, sans le corrigé des '+(ids.p4.steps.length-ids.p4.extraStart)+' nouvelles visites.');
 if(legacyWorker){
  for(const n of [9,14,16]){
   await study('fiche='+n);
   await page.locator('.studyNote[data-ch=ch'+n+'] .chapterPoints').waitFor();
   if(n===14)assert.equal(await page.locator('#noteKnow').getAttribute('aria-pressed'),'true');
  }
  await study('sujet=evcf-2025&question=2');
  assert.equal(await page.evaluate(()=>localStorage.getItem('evc.ecrits.draft.q2025-1-2')), 'Reprise de la version 311');
  assert.deepEqual(await savedStudy(),priorSheet);
  assert.deepEqual((await data()).done.p4,witness);
  assert.equal((await data()).runs.floor.i,3);
  if(publicEdition){
   await study('mode=library');
   await tap('#vLibrary a.personalLink');
   await page.locator('#appPreloader.hide').waitFor({state:'attached'});
   await page.waitForFunction(()=>!!window.__geriBooted&&!window.EvcPublic);
   await page.evaluate(()=>showCh('ch13'));
   await page.locator('.personalPages:visible').waitFor();
   assert.equal(await page.locator('#chContent .readPart').count()>0,true);
   const count=await page.locator('#chContent .readMedia').count();
   assert(count>0);
   await tap('#findVisuals');await page.locator('.personalVisuals[open]>button').first().tap();
   await page.locator('#chContent .readMedia:visible').first().waitFor();
   assert.deepEqual(await savedStudy(),priorSheet);
   const inventory=await page.evaluate(async()=>Promise.all((await caches.keys()).map(async key=>[key,(await (await caches.open(key)).keys()).map(r=>new URL(r.url).pathname)])));
   assert(inventory.find(([name])=>name==='geriatrie-v311')[1].includes('/data-bundle.js'));
   assert(!inventory.find(([name])=>name.startsWith('geriatrie-public-'))[1].some(p=>p.includes('data-bundle')||p.includes('images/')));
   console.log('Édition 311 conservée hors connexion ·',count,'repères visuels au chapitre 13. Caches cloisonnés.');
  }
  console.log('Fiches 9, 14 et 16, maîtrise, rappel et réponse d’annale conservés hors ligne.');
 }
 assert.deepEqual(errors,[]);
 console.log('Reprise réelle après fermeture, double toucher sans doublon, recharges hors ligne, +2 XP une fois, transfert aux urgences après transition et cas témoin intact.');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
 await ctx?.close();server.close();
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});
});
