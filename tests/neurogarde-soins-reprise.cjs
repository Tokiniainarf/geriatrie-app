// Une vraie sélection sur l'ancien chariot crée les deux sauvegardes. Aucun
// objet métier n'est fabriqué. Seul le fichier de jeu servi au premier profil
// est remplacé par le paquet publié avant les deux parcours longitudinaux.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const original=execFileSync('git',['show','7dc3ff2804f4f27998ddcf5369d3e913f59b91dd:neurogarde/game.js'],
   {cwd:path.resolve(__dirname,'..'),maxBuffer:3000000});
const now=fs.readFileSync(process.env.PREVIEW_GAME||require.resolve('../neurogarde/game.js'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const config={viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'};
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
  ctx=await b.newContext({...config,...extra});p=await ctx.newPage();p.setDefaultTimeout(14400);
  p.on('pageerror',err=>errors.push(err.message));
 };
 await start({serviceWorkers:'block'});
 await p.route('**/neurogarde/game.js*',r=>r.fulfill({body:original,contentType:'text/javascript'}));
 await open(()=>p.goto(game+'#play:dressing'),original);
 for(let k=0;k<3;k++){
   await tap('observe:'+k);
   while(await l('[data-cmd^="ask:"]').count())await l('[data-cmd^="ask:"]').tap();
   await l('[data-cmd^="overview:"]').tap()
 }
 await tap('continue');
 await l('#panel .eChoice').filter({hasText:'Stade 3'}).first().tap();await tap('continue');
 await l('.carePick').filter({hasText:'Hydrogel'}).tap();await l('#verdict.stop').waitFor();
 const wrong=(await data()).runs.dressing;
 assert.equal(wrong.i,2);assert.equal(wrong.answer.ok,false);assert.deepEqual(wrong.missed,[2]);
 await p.goto(game+'#play:heel');
 await l('#panel .eChoice').filter({hasText:'Intégrité de la peau'}).tap();
 while(await l('[data-cmd="perform"]').count())await tap('perform');
 await l('#verdict.yay').waitFor();await tap('continue');
 await l('#panel .eChoice').filter({hasText:'stade 1'}).first().tap();await tap('continue');
 await l('.carePick').filter({hasText:'Soutenir le mollet'}).tap();
 await l('#verdict.yay').waitFor();
 const done=(await data()).runs.heel,before=await xp();
 assert.equal(done.i,2);assert(done.answer.ok);assert(!(await data()).skinEdition);
 const old=await ctx.storageState();
 await ctx.close();await start({storageState:old});
 await open(()=>p.goto(game+'#play:heel'),now);
 await l('#verdict.yay').waitFor();await p.waitForFunction(()=>navigator.serviceWorker.controller);
 const active=(await data()).runs.heel;
 assert.equal(active.xp,done.xp);assert.equal(active.correct,done.correct);assert.equal(active.i,2);
 assert.deepEqual(await xp(),before);
 await tap('continue');
 assert.equal((await data()).runs.heel.i,3);
 assert.equal(await l('#panel h1').innerText(),ids.heel.steps[3].ask);
 const witness=(await data()).runs.heel;
 await ctx.setOffline(true);
 await p.goto(game+'#play:dressing');
 await l('#verdict.stop').waitFor();
 await open(()=>p.reload(),now);
 const later=(await data()).runs.dressing;
 assert.equal(later.xp,wrong.xp);assert.equal(later.i,2);assert.deepEqual(later.missed,[2]);
 assert(!await l('#panel .eGiven').count());
 await tap('retry');
 assert(await l('[data-material=gel]').isDisabled());
 await l('[data-material=alginate]').press('Enter');
 await l('#verdict.yay').waitFor();
 assert.equal((await data()).runs.dressing.xp,wrong.xp+2);
 assert.deepEqual((await data()).runs.heel,witness);
 const accepted=(await data()).runs.dressing;
 await tap('wound:dressing:2:replay');await open(()=>p.reload(),now);
 assert.deepEqual((await data()).runs.dressing,accepted);assert.deepEqual((await data()).runs.heel,witness);
 assert.deepEqual(errors,[]);
 console.log('Transition réelle de 7dc3ff2, décision réussie et erreur en cours, reprise hors ligne, +2 XP une fois, deux parties conservées. SHA-256',hash(now));
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{await run(b)}catch(e){if(p&&!p.isClosed())console.error((await l('#panel').innerText()).slice(0,420));throw e}
 finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,450));process.exitCode=1});
