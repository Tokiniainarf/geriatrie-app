// Une vraie sélection sous d6d7d14 et un vrai redémarrage du paquet courant.
// Aucune manipulation directe du score ou d'un objet de partie.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const old=execFileSync('git',['show','d6d7d144bcf24b000c3a4c2b50a04b709dd7ae35:neurogarde/game.js'],
   {cwd:path.resolve(__dirname,'..'),maxBuffer:3000000});
const now=fs.readFileSync(root.hostname==='127.0.0.1'&&process.env.PREVIEW_GAME||require.resolve('../neurogarde/game.js'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const config={viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1};
const errors=[];
let p,ctx;
const data=()=>p.evaluate(()=>JSON.parse(localStorage['evc.garde30.1']));
const xp=()=>p.evaluate(()=>JSON.parse(localStorage['evc.parcours.1']));
const l=sel=>p.locator(sel),tap=t=>l('[data-cmd="'+t+'"]:visible').tap();
async function open(action,bytes){
 const [reply]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),action()]);
 assert.equal(hash(await reply.body()),hash(bytes));await l('#panel').waitFor();
}
async function run(b){
 const {ids}=await import('../neurogarde/src/programme.js');
 const start=async extra=>{
  ctx=await b.newContext({...config,...extra});p=await ctx.newPage();p.setDefaultTimeout(22500);
  p.on('pageerror',err=>errors.push(err.message));
 };
 const answer=(id,n)=>l('.eChoice').filter({hasText:ids[id].steps[0].opts[n]}).first();
 const verifyFrame=async()=>{
  await l('.examMovie').waitFor();
  assert.equal(await l('#panel .eChoice,#pins button,[data-cmd="perform"],[data-cmd^="endExam:"]').count(),0);
  assert(!await l('#verdict').count());
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 };
 const verdict=async()=>{await l('#verdict.yay').waitFor();await l('[data-cmd="examReplay"]').waitFor()};
 if(root.hostname!=='tokiniainarf.github.io'){
   await start({serviceWorkers:'block',reducedMotion:'reduce'});
   await p.route('**/neurogarde/game.js*',r=>r.fulfill({body:old,contentType:'text/javascript'}));
   await open(()=>p.goto(game+'#play:stand'),old);
   await answer('stand',1).tap();await l('#verdict.stop').waitFor();
   assert.equal(await l('.eGiven').count(),0);
   await tap('retry');await answer('stand',0).tap();await tap('perform');
   const previous=(await data()).runs.stand;
   assert.equal(previous.gesture.n,2);assert(!previous.answer);assert.deepEqual(previous.missed,[0]);
   const stored=await ctx.storageState();
   await ctx.close();await start({storageState:stored});
   await open(()=>p.goto(game+'#play:stand'),now);
   await verifyFrame();
 }else{
   await start({});
   await open(()=>p.goto(game+'#play:stand'),now);
   await answer('stand',1).tap();await tap('retry');await answer('stand',0).tap();
   await verifyFrame();
 }
 await l('[data-cmd="examHold"]').press('Enter');
 assert.equal(await l('.examHold').getAttribute('aria-pressed'),'true');
 await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});
 await ctx.setOffline(true);
 await tap('file');await l('#modal[open]').waitFor();await p.keyboard.press('Escape');
 await l('#modal[open]').waitFor({state:'hidden'});await verifyFrame();
 // Retour à la liste puis reprise de la mesure. L'horloge n'a jamais validé un choix à la place du joueur.
 await l('#head .eBack').tap();await l('.ePage').waitFor();
 assert.equal((await data()).runs.stand.gesture.n,2);
 await p.goto(game+'#play:stand');
 await verifyFrame();await l('.examReadout').filter({hasText:'120/70'}).waitFor();
 await open(()=>p.reload(),now);await verifyFrame();await verdict();
 const done=(await data()).runs.stand,before=await xp();
 assert.equal(done.xp,2);assert.equal(done.correct,0);assert(done.answer.ok);
 assert.deepEqual(done.missed,[0]);assert(!done.gesture);
 await l('[data-cmd="examReplay"]').press('Enter');await verifyFrame();
 await tap('examSkip');await verdict();
 assert.deepEqual((await data()).runs.stand,done);assert.deepEqual(await xp(),before);
 await p.goto(game+'#play:low');await answer('low',0).press('Enter');
 await verifyFrame();await verdict();
 assert((await l('.speech').innerText()).includes('avale'));
 const glucose=(await data()).runs.low;
 assert.equal(glucose.xp,5);assert.equal(glucose.correct,1);
 await open(()=>p.reload(),now);await verdict();
 assert.deepEqual((await data()).runs.low,glucose);
 assert.deepEqual((await data()).runs.stand,done);
 assert.deepEqual(errors,[]);
 console.log('360 px · '+(root.hostname==='tokiniainarf.github.io'?'Pages':'ancienne mesure reprise')+' · erreur, pause et retour, rechargement hors ligne, +2 XP une fois. Glycémie au clavier, bulle et +5 XP une fois. Relecture sans double crédit.')
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{await run(b)}finally{await b.close()}
})().catch(err=>{console.error(err,errors);process.exitCode=1});
