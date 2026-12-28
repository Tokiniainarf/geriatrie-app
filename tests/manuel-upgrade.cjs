/* Activer la nouvelle édition depuis la version publique qui précédait le Manuel illustré.
   Après npm run build:pages, lancer node tests/manuel-upgrade.cjs à la racine du dépôt.
   Nécessite le commit historique ci-dessous. Profil et serveur en boucle locale uniquement. */
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const digest=b=>createHash('sha256').update(b).digest('hex');
const previous='485ce7bbc15999d4d5146b045ded7601e3518c5a';
const read=f=>execFileSync('git',['show',previous+':'+f],{maxBuffer:3000000});
const pages={'sw.js':'cache.js','actualiser.html':'maj.html','index.html':'accueil.html','neurogarde/index.html':'jeu.html'};
const old=f=>Object.hasOwn(pages,f)?Buffer.from(read('diffusion/evc-pub-'+pages[f]).toString().split('\n').slice(4).join('\n')):read(f);
function from(get){
 const sw=get('sw.js');
 const manifest=JSON.parse(sw.toString().match(/const manifest=(\{[^;]*\});/)[1]);
 const ver=sw.toString().match(/const version="([a-f0-9]+)"/)[1];
 const map=new Map([['sw.js',sw]]);
 for(const [f,h] of Object.entries(manifest)){
  if(f.startsWith('/')||f.includes('..')||/^(images|assets|audio|data(-bundle)?\.js|annales-texte\.js)/.test(f))throw Error(f);
  const bytes=get(f);
  assert.equal(digest(bytes),h,f);
  map.set(f,bytes);
 }
 return {get:file=>map.get(file),size:map.size,ver};
}
const older=from(old),recent=from(f=>fs.readFileSync(path.join('dist-public',f)));
let published=older;
const site=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1/');
 const file=url.pathname.replace(/^\/geriatrie-app\//,'')||'index.html';
 const bytes=published.get(file);
 if(!bytes){res.writeHead(404);res.end();return}
 const mime={css:'text/css',js:'application/javascript',webp:'image/webp',woff2:'font/woff2',png:'image/png',jpg:'image/jpeg',webmanifest:'application/manifest+json',svg:'image/svg+xml',html:'text/html'};
 res.writeHead(200,{'Content-Type':mime[file.split('.').at(-1)]||'application/octet-stream','Cache-Control':'no-store'});
 res.end(bytes);
});
(async()=>{
 await new Promise(ok=>site.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+site.address().port+'/geriatrie-app/';
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl']});
 try{
  const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:740},locale:'fr-FR'});
  const p=await c.newPage(),l=s=>p.locator(s),errors=[];
  p.setDefaultTimeout(15500);
  p.on('pageerror',err=>errors.push(err.message));
  async function nav(s){
   await p.goto(base+'?'+s);
   await p.waitForFunction(()=>window.__geriBooted&&navigator.serviceWorker.controller,null,{timeout:55000});
  }
  await nav('chapitre=ch13');
  assert.equal(await l('.atlasFrame').count(),0);
  await l('#guideBookmark').tap();
  await l('.guideNotes summary').tap();
  await l('#guideNotes').fill('Revoir la décharge du talon.');
  await l('.guideOutline summary').tap();
  await l('button[data-part="7"]').tap();
  await p.waitForFunction(()=>localStorage['evc.guide.ch13']==='7');
  await nav('fiche=14');await l('#noteKnow').tap();
  await l('.sheetShortcuts button:last-child').tap();await l('.noteAsk summary').tap();await l('.judgeNote button:first-child').tap();
  await nav('sujet=blanc-2&question=55');
  await l('#paperList [data-rank="55"] .wrDraft summary').tap();
  await l('#paperList [data-rank="55"] textarea').fill('Essai antérieur du Blanc 2.');
  await nav('sujet=evcf-2025&question=2');
  await l('#written-q2025-1-2 .wrDraft summary').tap();
  await l('#written-q2025-1-2 textarea').fill('Essai antérieur de l’annale.');
  // Les réponses, le rappel, la maîtrise et la progression viennent des actions ci-dessus.
  const prev=await p.evaluate(()=>Object.fromEntries(['gbm','grd_notes_ch13','gsynth_mastered','evc.guide.ch13','evc.parcours.1',...Object.keys(localStorage).filter(k=>k.startsWith('evc.ecrits.draft.'))].map(k=>[k,localStorage.getItem(k)])));
  assert.equal(Object.keys(prev).length,7);assert(Object.values(prev).every(Boolean));
  assert.equal((await p.evaluate(()=>caches.keys())).filter(k=>k.endsWith(older.ver)).length,1);
  console.log('Édition publique',older.ver,older.size,'ressources. Sept valeurs créées par les écrans historiques.');
  published=recent;
  await p.goto(base+'actualiser.html?chapitre=ch9&figure=tnc-hpn&vue=2');
  await p.waitForURL(u=>u.pathname.endsWith('/index.html')&&u.search==='?chapitre=ch9&figure=tnc-hpn&vue=2',{timeout:66000});
  await l('#figure-tnc-hpn img').evaluate(img=>img.decode());
  assert.equal(await l('#figure-tnc-hpn').getAttribute('data-view'),'1');
  await c.setOffline(true);
  await p.reload();await l('#figure-tnc-hpn img').evaluate(img=>img.decode());
  await nav('chapitre=ch13');
  assert.equal(await l('#guideBookmark').getAttribute('aria-pressed'),'true');
  await l('#guideBookmark').tap();await l('#guideBookmark').tap();
  await l('#chapterPosition').tap();
  assert(await l('#chapterOutline').evaluate(el=>el.open));
  await p.keyboard.press('Escape');
  assert(await l('#chapterOutline').evaluate(el=>!el.open));
  assert.equal(await l('#guideNotes').inputValue(),prev.grd_notes_ch13);
  await l('.continueReading[data-part="7"]').tap();
  assert.match(await l('#etape-7').innerText(),/stade 4/);
  await nav('fiche=14');assert.equal(await l('#noteKnow').getAttribute('aria-pressed'),'true');
  await nav('sujet=blanc-2&question=55');assert.equal(await l('#paperList [data-rank="55"] textarea').inputValue(),'Essai antérieur du Blanc 2.');
  await nav('sujet=evcf-2025&question=2');assert.equal(await p.evaluate(()=>localStorage.getItem('evc.ecrits.draft.q2025-1-2')),'Essai antérieur de l’annale.');
  const current=await p.evaluate(names=>Object.fromEntries(names.map(k=>[k,localStorage.getItem(k)])),Object.keys(prev));
  assert.deepEqual(current,prev);assert.deepEqual(errors,[]);
  await l('#bnav [data-v=library]').tap();
  const bookmark=l('[data-chapter=ch13] .ws-bookmark');
  assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
  await bookmark.tap();assert.equal(await bookmark.getAttribute('aria-pressed'),'false');
  await bookmark.press('Enter');assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
  const cachesNow=await p.evaluate(()=>caches.keys());
  assert(cachesNow.some(k=>k.endsWith(recent.ver))&&!cachesNow.some(k=>k.endsWith(older.ver)));
  console.log('Édition publique',recent.ver,recent.size,'ressources. Mise à jour, accès direct IRM, lecture hors ligne, marque-page, notes, position, fiche, rappel et deux copies intacts.');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,540),err.stack.split('\n').slice(-2));process.exitCode=1}).finally(()=>site.close());
