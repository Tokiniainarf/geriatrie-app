// Une partie de Berthe depuis le premier appel. Aucun clic de validation
// entre le choix clinique, le schéma et l'inscription au dossier.
const run=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
run(async({ids,p,l,cmd,game,activate,next,start,data,fit,still})=>{
 const {questions}=await import('../neurogarde/src/encounter.js');
 const c=ids.fracture;
 const choose=(s,j)=>l('.eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
 const stage=()=>l('#stage').innerText();
 const saved=async()=> (await data()).runs.fracture;
 const through=async()=>{
  for(let n=0;n<16&&!await l('#verdict').count();n++)await next(638);
  await l('#verdict.yay').waitFor();await next(401)
 };
 if(process.env.OLD_GAME){
  assert(['127.0.0.1','localhost'].includes(new URL(game).hostname));
  const asset='**/neurogarde/game.js*';
  const previous=fs.readFileSync(process.env.OLD_GAME);
  let old=0;
  await p.route(asset,r=>{old++;return r.fulfill({contentType:'text/javascript',body:previous})});
  // Le harnais vierge a déjà chargé la nouvelle version une fois.
  // Simuler le profil de la version qui ignore la révision de la hanche.
  await p.evaluate(()=>{
   const k='evc.garde30.1',db=JSON.parse(localStorage[k]);
   delete db.hipEdition;localStorage[k]=JSON.stringify(db)
  });
  await start('fracture',4,{xp:17,correct:3});
  const question=c.beforeHip[4];
  assert((await stage()).includes('premiers clichés'));
  await activate(choose(question,0));await through();
  assert(old>0);await p.unroute(asset);
  const oldRun=await saved();
  assert.equal(oldRun.xp,22);
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.reload()]);
  assert((await res.body()).equals(fs.readFileSync(require.resolve('../neurogarde/game.js'))));
  await l('#verdict.yay').waitFor();await next(628);
  assert.deepEqual(await saved(),{...oldRun,occultHip:true});
  assert((await stage()).includes('IRM'));assert(!(await stage()).includes(c.steps[4].opts[0]));
  await activate(cmd('continue'));await next(376);
  assert((await stage()).includes(c.beforeHip[5].ask));
  assert.equal((await saved()).xp,22);
  console.log('Partie précédente · réponse IRM, reprise après imagerie, 22 XP conservés')
 }
 await start('fracture',0);let score=0;
 for(const [i,s] of c.steps.entries()){
  await next(441);await next(517);
  await fit('Berthe '+i);
  assert((await stage()).includes(s.ask),'Question '+i);
  assert.equal((await saved()).i,i);
  const error=[0,3,4,8].includes(i);
  if(s.entries){
   for(const [k,e] of s.entries.entries()){
    await activate(cmd('observe:'+k),k%2===0);await next(747);
    assert((await l('.visitCard').innerText()).includes(e[2]));
    assert.equal((await saved()).collection.seen.length,k+1);
    const lines=questions(c.id,s,k);
    for(const [n,[,line]] of lines.entries()){
     assert(!(await stage()).includes(line));
     await activate(l('[data-cmd^="ask:"]'),n%2===1);await next(808);
     assert.equal(await l('.speech span').textContent(),line);
     if(!k&&!n){
      const witness=await saved();
      await p.reload();await l('.speech').waitFor();await next(635);
      assert.equal(await l('.speech span').textContent(),line);
      assert.deepEqual(await saved(),witness)
     }
    }
    await activate(l('[data-cmd^="overview:"]'));await next(642)
   }
  }else{
   if(s.round){
    assert(!(await stage()).includes(s.event));
    if(i===3)assert(!(await stage()).includes('intracapsulaire'));
    if(i===4)assert(!(await stage()).includes('pièce fémorale'))
   }
   if(error){
    await activate(choose(s,1),false);await next(547);
    assert.equal(await cmd('continue').count(),0);
    assert(!(await stage()).includes(s.opts[0]));
    assert(!(await stage()).includes(s.event));
    assert.equal(await l('.roundMovie').count(),0);
    assert.equal((await saved()).xp||0,score);
    await activate(cmd('retry'));await next(419);
    assert(await choose(s,1).isDisabled())
   }
   await activate(choose(s,0),i%2===0);await next(331);
   if(s.round&&!still){
    assert.equal(await l('.roundMovie').count(),1);
    assert.equal(await l('#verdict,.eChoice').count(),0);
    assert.equal((await saved()).inFlight,i);
    if(i===3||i===4){
     await next(905);await p.reload();await l('.roundMovie').waitFor();
     assert.equal((await saved()).xp,score)
    }
   }
  }
  await through();await fit('Berthe résultat '+i);
  // Le crédit journalier de la décision 4 a déjà été donné dans
  // la première partie par l'ancien moteur, même après changement de récit.
  score+=i===4&&process.env.OLD_GAME?0:error||s.entries?2:5;
  const state=await saved();assert.equal(state.xp,score);
  if(s.round){
    assert((await stage()).includes(s.event));
    assert((await stage()).includes(s.evc[0]));
    if(error&&!still){
      await activate(cmd('roundReplay'));await next(538);
      await activate(cmd('examSkip'));await next(628);
      assert.deepEqual(await saved(),state)
    }
  }
  console.log(i,s.round?.action||s.kind,score);
  await activate(cmd('continue'));await next(438)
 }
 await l('.eFinish').waitFor();
 const summary=(await data()).done.fracture;
 assert(summary.displacedHip);
 assert.equal(summary.stepCount,11);assert.equal(summary.xp,score);
 assert.equal(summary.n,6);assert.equal(summary.total,10);
 assert((await l('#eHub').textContent()).includes(c.steps[4].evc[0]));
 assert(!(await l('#eHub').textContent()).includes(c.beforeHip[4].ask))
}).catch(error=>{console.error(error);process.exitCode=1});
