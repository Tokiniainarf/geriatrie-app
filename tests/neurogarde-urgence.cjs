// Éloi, de la première faiblesse à l'unité neurovasculaire, puis Joseph.
// Aucun clic de confirmation pour exécuter un choix clinique.
const run=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
run(async({ids,p,l,cmd,activate,next,start,fit,data,still,game})=>{
 const choose=(s,j)=>l('.eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
 const stage=()=>l('#stage').innerText();
 const elo=ids.stroke;
 const save=await start('stroke',0);
 assert.equal(await cmd('begin').count(),0);
 assert.equal(await l('#signSeek').count(),1);
 assert.equal(await l('.eChoice').count(),3);
 assert(!(await stage()).includes('7 h 45'));
 let total=0;
 for(const [i,s] of elo.steps.entries()){
  await next(372);await next(436);
  assert.equal((await save()).i,i);
  await fit('Éloi '+i);const initial=await stage();
  assert(initial.includes(s.ask));assert(!initial.includes(s.event));
  const attempt=[0,3,7].includes(i);
  if(attempt){
   await activate(choose(s,1),false);await next(465);
   assert.equal(await cmd('continue').count(),0);
   assert(!(await stage()).includes(s.opts[0]));
   assert(!(await stage()).includes(s.event));
   assert.equal(await l('.roundMovie').count(),0);
   await activate(cmd('retry'));await next(218);
   assert(await choose(s,1).isDisabled());
   if(i===0)assert(await l('#signSeek').count())
  }
  await activate(choose(s,0),i%2===1);await next(262);
  assert.equal(await l('#signSeek,.eChoice').count(),0);
  if(!still){
   const sequence=i===1;
   assert.equal(await l(sequence?'.examMovie':'.roundMovie').count(),1);
   assert.equal(await l('#verdict').count(),0);
   if(i===1)assert(!(await stage()).includes('7 h 45'));
   else assert.equal((await save()).inFlight,i);
   if(i===0||i===3||i===7){
     await next(629);await activate(cmd('file'));await next(9100);
     assert.equal((await save()).inFlight,i);
     assert(!(await l('#modal').innerText()).includes(s.event));
     await p.keyboard.press('Escape');await next(277);
     await p.reload();await l('.roundMovie').waitFor();
     assert.equal((await save()).inFlight,i);
     assert.equal((await save()).xp||0,total)
   }
   for(let j=0;j<20&&!await l('#verdict').count();j++)await next(798);
  }
  await l('#verdict.yay').waitFor();await next(422);
  if(i===1)assert((await l('.speech').innerText()).includes('7 h 45'));
  else{
   assert((await stage()).includes(s.evc[0]));
   assert((await stage()).includes(s.event))
  }
  const done=await save();
  total+=attempt?2:5;
  assert.equal(done.xp,total,'Crédit unique · Éloi '+i);
  if(attempt&&!still){
   await activate(cmd('roundReplay'));await next(184);
   await activate(cmd('examSkip'));await next(727);
   assert.deepEqual(await save(),done)
  }
  await activate(cmd('continue'));await next(234);
  console.log('Éloi',i,s.round?.action||s.kind,total)
 }
 await l('.eFinish').waitFor();
 const witness=(await data()).done.stroke;
 assert.equal(witness.stepCount,10);assert.equal(witness.xp,total);
 for(const i of [4,7]){
   const s=ids.trauma.steps[i],saved=await start('trauma',i);
   assert((await l('#room').innerText()).includes('Urgences'));
   assert(!(await stage()).includes('hématome sous-dural aigu droit'));
   await activate(choose(s,0),i===4);await next(165);
   if(!still){
     assert(await l('.roundMovie').count());
     for(let j=0;j<19&&!await l('#verdict').count();j++)await next(438)
   }
   await l('#verdict.yay').waitFor();
   assert((await stage()).includes(s.event));assert.equal((await saved()).xp,5);
   assert.deepEqual((await data()).done.stroke,witness);
   await fit('Joseph '+i);
   console.log('Joseph',i,s.round.action,'témoin Éloi inchangé')
 }
 assert.equal(ids.trauma.steps[7].round.reading,'subdural');
 assert.equal(elo.steps[7].round.reading,'artery');
 await p.goto(game+'#finish:stroke');await l('.eFinish').waitFor();
 assert.deepEqual((await data()).done.stroke,witness);
}).catch(e=>{console.error(e);process.exitCode=1});
