// Parcours de Léon. OLD_GAME peut être le game.js de 5e12e1e afin de faire
// produire un résultat et une reprise par le moteur à dix étapes lui-même.
// Les substitutions restent strictement limitées au serveur de test local.
const run=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
run(async({ids,p,l,cmd,game,activate,next,start,data,fit,still})=>{
 const c=ids.footDM;
 const opt=(s,j)=>l('.eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
 const witness=()=>data().then(x=>x.done[c.id]);
 const state=()=>data().then(x=>x.runs[c.id]);
 const stage=()=>l('#stage').innerText();
 const wait=async()=>{
  for(const ms of [260,878,1130,241,1044,1416,1850])await next(ms);
  await l('#verdict.yay').waitFor()
 };
 const old=process.env.OLD_GAME;
 if(old){
   assert(['127.0.0.1','localhost','[::1]'].includes(new URL(game).hostname));
   const previous=fs.readFileSync(old);
   const asset='**/neurogarde/game.js*';
   let delivered=0;
   await p.route(asset,r=>{delivered++;return r.fulfill({contentType:'text/javascript',body:previous})});
   // Deux vraies décisions au dernier point de reprise de l'ancien moteur.
   const last=async()=>{
    await start(c.id,9,{xp:45,correct:9});
    await activate(opt(c.steps[9],0));await wait()
   };
   await last();await activate(cmd('continue'));await next(721);
   await l('.eFinish').waitFor();const score=await witness();
   assert.equal(score.stepCount,10);assert.equal(score.xp,50);
   await last();const saved=await state();
   assert(delivered>=2);await p.unroute(asset);
   const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.reload()]);
   assert((await res.body()).equals(fs.readFileSync(require.resolve('../neurogarde/game.js'))));
   await l('#verdict.yay').waitFor();
   assert.deepEqual(await state(),saved);
   await activate(cmd('continue'));await next(520);
   assert.equal((await state()).i,10);
   assert((await stage()).includes(c.steps[10].ask));
   assert.deepEqual(await witness(),score);
   await p.goto(game+'#finish:footDM');await l('.eFinish').waitFor();
   const review=await l('#eHub').textContent();
   assert(review.includes('Bilan de la partie précédente conservé'));
   assert(!review.includes(c.steps[10].ask));
   assert.deepEqual(await witness(),score);
   console.log('Ancien moteur, décision conservée, accès à la 11e étape et bilan sur 10 inchangé')
 }
 const before=await witness();
 assert.equal(c.steps.length,14);
 assert.equal(c.steps[10].round.action,'botte');assert(!c.steps[10].round.removable);
 assert.equal(c.steps[11].round.action,'appuis');
 assert(c.steps[12].round.removable);
 assert(c.steps[13].round.comparison);
 for(const i of [3,5,10,11,12,13]){
   const s=c.steps[i],r=s.round;
   await start(c.id,i);await fit('début '+i);
   const view=await stage();
   assert(view.includes(s.ask));assert(!view.includes(s.event));
   assert(!(await l('#stage').ariaSnapshot()).includes(s.evc[0]));
   // Le premier échec n'affiche ni la correction ni le matériel du bon geste.
   await activate(opt(s,1),i%2===0);await next(426);
   const bad=await stage();
   assert(bad.includes(r.miss[1]));
   assert(!bad.includes(s.opts[0])&&!bad.includes(s.event)&&!bad.includes(s.evc[0]));
   assert(!await l('.roundMovie').count());assert(!await cmd('continue').count());
   await activate(cmd('retry'));await next(355);
   assert(await opt(s,1).isDisabled());
   await activate(opt(s,0),i%2===1);await next(305);
   if(!still){
     assert.equal(await l('.roundMovie').count(),1);
     assert.equal(await l('#verdict,.eChoice').count(),0);
     assert.equal((await state()).inFlight,i);
     if(i===10||i===11){
       await next(732);await activate(cmd('file'));await next(8119);
       assert.equal((await state()).inFlight,i);
       await p.keyboard.press('Escape');await next(114);
       await p.reload();await l('.roundMovie').waitFor();await next(236);
       assert.equal((await state()).inFlight,i);
       assert.equal((await state()).xp||0,0)
     }
     await fit('film '+i,'button.examSkip')
   }
   await wait();
   assert((await stage()).includes(s.event));assert((await stage()).includes(s.evc[0]));
   await fit('bilan '+i);const stored=await state();
   assert.equal(stored.inFlight,undefined);
   assert.equal(stored.xp,2);
   await activate(cmd('roundReplay'));await next(432);
   if(!still)await activate(cmd('examSkip'));
   await next(721);assert.deepEqual(await state(),stored);
   assert.deepEqual(await witness(),before);
   await activate(cmd('continue'));await next(670);
   if(i<13)assert.equal((await state()).i,i+1);
   console.log(i,r.action,'erreur, reprise, geste unique et correction')
 }
 const final=await witness();
 assert.equal(final.stepCount,14);assert.equal(final.xp,2);
 assert((await l('#eHub').textContent()).includes(c.steps[13].evc[0]))
}).catch(e=>{console.error(e);process.exitCode=1});
