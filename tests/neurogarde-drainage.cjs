// Écrans réellement chargés dans Chromium. Le point de départ vient d’un
// profil de test. Chaque action passe par la commande tactile ou par Entrée.
const run=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
run(async({ids,p,l,cmd,game,activate,next,start,data,fit,still})=>{
 const choose=(s,j)=>l('.eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
 const stage=()=>l('#stage').innerText();
 const success=async()=>{
  for(let n=0;n<19&&!await l('#verdict').count();n++)await next(617);
  await l('#verdict.yay').waitFor();await next(324)
 };
 if(process.env.OLD_GAME){
  assert(['127.0.0.1','localhost'].includes(new URL(game).hostname));
  const asset='**/neurogarde/game.js*';
  const previous=fs.readFileSync(process.env.OLD_GAME);
  let old=0;
  await p.route(asset,r=>{old++;return r.fulfill({contentType:'text/javascript',body:previous})});
  const read=await start('kidney',4,{xp:17,correct:3});
  const earlier=ids.kidney.steps[4].previous;
  assert((await stage()).includes(earlier.ask));
  await activate(choose(earlier,0));await success();
  assert(old>0);await p.unroute(asset);
  const oldRun=await read();
  assert.equal(oldRun.xp,22);
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.reload()]);
  assert((await res.body()).equals(fs.readFileSync(require.resolve('../neurogarde/game.js'))));
  await l('#verdict.yay').waitFor();await next(628);
  assert.deepEqual(await read(),{...oldRun,oldVisits:5});
  assert((await stage()).includes(earlier.opts[0]));
  assert(!(await stage()).includes(ids.kidney.steps[4].opts[0]));
  await activate(cmd('continue'));await next(428);
  assert((await stage()).includes(ids.kidney.steps[5].ask));
  assert.equal((await read()).xp,22);
  console.log('René · l’ancienne réponse sur l’échographie reste à sa place. Relais révisé et 22 XP conservés.')
 }
 const snap=async label=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+label+'.png'})};
 const startAt=(id,i)=>start(id,i,{oldVisits:0});
 // Les autres examens utilisent aussi les mains et l'écran de mesure.
 for(const [id,n,index] of [['anti',0,2],['mixed',3,2],['kidney',1,1]]){
  const read=await startAt(id,n),s=ids[id].steps[n];
  assert.match(s.entries[index][2],/vessie|vésical/);
  await activate(cmd('observe:'+index));await next(831);await snap(id+'-sonde');
  if(!still){
   assert((await stage()).includes('Mesure en cours'));
   assert(!(await stage()).includes(s.entries[index][2]));
   assert(!(await l('#stage').ariaSnapshot()).includes(s.entries[index][2]))
  }
  await next(1371);await next(912);await snap(id+'-lecture');
  assert((await stage()).includes(s.entries[index][2]));
  const before=await read();
  assert.deepEqual(before.collection.seen,[index]);
  await p.reload();await l('.visitCard').waitFor();await next(2812);
  assert((await stage()).includes(s.entries[index][2]));
  await activate(l('[data-cmd^="overview:"]'),false);await next(721);
  assert(await cmd('observe:'+index).isDisabled());
  await activate(cmd('observe:'+index));await next(517);
  assert.deepEqual((await read()).collection.seen,[index]);
  assert.equal((await read()).xp||0,before.xp||0)
 }
 console.log('Trois examens vésicaux relus, un seul constat par geste.');
 {
  const read=await startAt('p1',1);
  const {cartFor}=await import('../neurogarde/src/bedside-tools.js');
  const cart=cartFor(ids.p1,1);
  await activate(l('.carePick').filter({hasText:cart.options[0].label}).first());await next(355);
  if(!still){
   await l('.examMovie').waitFor();
   assert(!(await stage()).includes('780 mL'));
   for(let j=0;j<20&&!await l('#verdict').count();j++){
    await next(440);
    if(j===8||j===11)await snap('andre-'+j)
   }
  }
  await success();assert.equal((await read()).xp,5);
  assert.match(await stage(),/780/);
  console.log('André · palpation et estimation échographique en une décision.')
 }
 const decisions=[['p1',4],['p1',5],['p1',9],['anti',7],['kidney',4],['agitation',4],['agitation',5]];
 for(const [id,i] of decisions){
  const read=await startAt(id,i),s=ids[id].steps[i],r=s.round,name=id+'-'+i;
  await fit(name);
  assert((await stage()).includes(s.ask));
  assert(!(await stage()).includes(s.event));
  const wrong=id==='agitation'||id==='anti'||i===9;
  if(wrong){
   await activate(choose(s,2),false);await next(445);
   const detail=await stage();
   assert(detail.includes(r.miss[2]));
   assert(!detail.includes(s.opts[0])&&!detail.includes(s.event));
   assert.equal(await l('.roundMovie').count(),0);
   assert.equal((await read()).xp||0,0);
   await activate(cmd('retry'));await next(350);
   assert(await choose(s,2).isDisabled());
  }
  await activate(choose(s,0),i!==4||id==='agitation');await next(243);
  if(!still){
    assert.equal(await l('.roundMovie').count(),1,name+' animation immédiate');
    assert.equal(await l('#verdict').count(),0);
    assert(!((await stage()).includes(s.event)));
    const stamps=r.captions||[];
    assert.equal((await read()).inFlight,i);
    if(i===9){
     await next(648);await activate(cmd('file'));await next(7510);
     assert(!(await l('#modal').innerText()).includes(s.event));
     assert.equal((await read()).inFlight,i);
     await p.keyboard.press('Escape');
     await p.reload();await l('.roundMovie').waitFor();await next(243);
     assert.equal((await read()).inFlight,i);
    }
    let elapsed=243;
    for(const [ms,v] of stamps){
      await next(ms-elapsed+160);elapsed=ms+160;
      assert.equal(await l('.roundMovie .roundTime').textContent(),v);
      await fit(name+' · '+v)
    }
  }
  await success();await fit(name+' résultat');
  assert((await stage()).includes(s.event));
  assert((await stage()).includes(s.evc[0]));
  const saved=await read();
  // Le crédit de la même question a déjà été donné dans l’ancien moteur.
  const paid=!!process.env.OLD_GAME&&id==='kidney'&&i===4;
  assert.equal(saved.xp,paid?0:wrong?2:5);
  assert.equal(saved.inFlight,undefined);
  await activate(cmd('roundReplay'));await next(651);
  if(!still)await activate(cmd('examSkip'),false);
  await next(719);
  assert.deepEqual(await read(),saved);
  console.log(name,r.action,'·',saved.xp,'XP inchangés à la relecture')
 }
}).catch(e=>{console.error(e);process.exitCode=1});
