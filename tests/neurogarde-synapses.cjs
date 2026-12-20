// Parcours du laboratoire à partir des entrées publiques.
const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
test(async({p,l,activate,next,game,still})=>{
 const {model}=await import('../neurogarde/src/synapse.js');
 const {book}=await import('../neurogarde/src/data.js');
 const filters=process.argv.slice(2);
 const at=k=>l('#modal [data-a="'+k+'"]').first();
 const view=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
 const press=async (k,touch=true)=>{await activate(at(k),touch);await next(105)};
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['neurogarde.v1']));
 const fly=()=>l('.synViewport.inTrip .tripLabel:not([hidden])').count();
 const check=async(id,step)=>{
   const issues=await l('.labShell').evaluate(body=>[
    body.scrollWidth>body.clientWidth+1&&'largeur',
    ...[...body.querySelectorAll('.synPin:not(:disabled),.synControls button,.synDrug:not([hidden])')].map(el=>{
     const r=el.getBoundingClientRect();
     const on=el.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5));
     if(!on||r.width<43||r.height<43||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.left<-.5)
       return [el.dataset.a,r.x,r.y,r.width,r.height,on];
    })
   ].filter(Boolean));
   assert.deepEqual(issues,[],id+' · '+step)
 };
 await p.goto(game+'?mode=labo');await l('#modal').waitFor();
 let n=0,score=0;
 for(const id of ['syn',...Object.keys(book)].filter(id=>!filters.length||filters.includes(id))){
  const m=model(id),manual=n%3===0,miss=n%2===1;
  await press('lab:'+id);
  await next(440);
  for(const [index,j] of [0,1,m.target].entries()){
   const name=id+'-'+index;
   await view(name);await check(id,index);
   if(miss){
     await press('site:'+((j+2)%3));
     assert.equal(await l('.synPin.shine').count(),0);
     assert(!await fly())
   }
   await press('site:'+j,!manual);
   await next(234)
  }
  assert.equal(await fly(),+!still);
  if(!still){
   assert.equal(await l('.tripLabel').innerText(),'1 · Libération');
   await press('view:pause',false);await next(942);
   assert.equal(await l('.tripLabel').innerText(),'1 · Libération');
   await press('view:pause',false);
   for(let j=0;j<(n===0?94:25);j++){
     await next(83);
     if(j%14===0){
       assert(!/bloqu|SERT|α2|GABA|disponible|occupé|moins de/i.test(await l('.tripLabel').innerText()));
       if(j===14||j===42)await view(id+'-trajet-'+j)
     }
   }
   if(n===0){
     assert(!await fly());await press('view:travel',false);assert(await fly());
     await press('view:reset');assert(!await fly())
   }
  }else{
    assert.match(await at('view:pause').getAttribute('aria-label'),/Reprendre/);
    await view(id+'-sans-mouvement')
  }
  const answer=t=>l('.labTask .learnAnswer').filter({hasText:t}).first();
  if(miss){
    await activate(answer(m.q[2]));await next(131);
    assert(await answer(m.q[2]).isDisabled());
    assert(!(await l('.labTask').innerText()).includes(m.explain))
  }
  await press('compare:0',!manual);assert.equal(await fly(),+!still);
  await press('compare:1');assert.equal(await fly(),+!still);
  if(miss)assert(await answer(m.q[2]).isDisabled());
  await activate(answer(m.q[1]),!manual);
  await next(575);
  assert(!await fly());assert(await l('.learnGood').count());
  assert((await l('.labTask').innerText()).includes(m.explain));
  assert.equal((await data()).labs[id],1);
  if(!miss)score+=15;
  assert.equal((await data()).xp,score);n++;
  await press('lablist')
 }
 console.log(n,'missions · mouvement, cibles accessibles, pause, résultat différé et XP contrôlés')
}).catch(e=>{console.error(e);process.exitCode=1})
