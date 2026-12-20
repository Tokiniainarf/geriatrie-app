// Vérifie le bundle chargé, la réponse après deux tentatives et la reprise.
const assert=require('node:assert/strict');
const run=require('./neurogarde-harness.cjs');
run(async({ids,p,l,cmd,game,activate,next,start,fit,data})=>{
 const samples=process.argv.slice(2);
 const checks=samples.length?samples:['p1:0','p10:1','p13:1','stand:1','frail:2','home:1','strength:6','weight:2','kidney:0','sodium:3','mood:5','adjust:7','resist:5','metformin:4','fragileDM:4','p0:11'];
 const readout=()=>l('#verdict .eGiven,#verdict .evcLines li').allTextContents();
 const shot=async name=>{
   if(!process.env.SHOTS)return;
   await l('#verdict').evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>{if(a.effect.getTiming().iterations!==Infinity)a.finish()}));
   await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
 };
 let completed=0;
 for(const key of checks){
  const [id,n]=key.split(':'),i=Number(n),c=ids[id],s=c.steps[i],name=id+'-'+n;
  console.log(name);
  assert(s.written&&s.opts&&s.evc?.length);
  const read=await start(id,i,{introDone:true,oldVisits:0,xp:17,correct:Math.max(0,i-1)});
  const choice=j=>l('#panel .eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
  const options=()=>l('#panel .eChoice span').allTextContents();
  // La séquence respiratoire pose depuis l’origine sa question courte dans le panneau.
  const title=key==='p11:1'?'Quelle fréquence par minute ?':s.ask;
  assert.equal(await l('#panel h1').first().textContent(),title);
  const order=await options();
  assert.deepEqual(order.slice().sort(),s.opts.slice().sort(),key);
  await fit(name);
  for(const j of [1,2]){
    assert.equal(await l('#verdict').count(),0);
    assert(!s.evc.some(t=>t.length>10&&(order.includes(t))));
    await activate(choice(j),j===1);await next(412);
    await l('#verdict.stop').waitFor();
    assert.equal(await cmd('continue').count(),0);
    const panel=await l('#panel').textContent();
    assert(!panel.includes('Réponse type EVC'));
    for(const text of [...s.evc,s.opts[0]])assert(!panel.includes(text),text);
    if(!completed&&j===1)await shot(name+'-erreur');
    await activate(cmd('retry'),j!==1);await next(451);
    assert.deepEqual(await options(),order);
    assert(await choice(j).isDisabled());
  }
  await activate(choice(0),completed%2===0);
  await next(574);await next(733);await l('#verdict.yay').waitFor();
  assert.deepEqual(await readout(),s.evc);
  if(id==='p10'&&i===1)assert.doesNotMatch(await l('#panel').textContent(),/zopiclone/i);
  assert.equal(await l('#verdict h2').textContent(),'Réponse type EVC');
  assert.equal(await l('#verdict').getAttribute('role'),'status');
  await fit(key);await shot(name);
  const saved=await read();
  assert.equal(saved.i,i);
  if(!completed||i===c.steps.length-1){
    await p.reload();await l('#verdict.yay').waitFor();await next(846);
    assert.deepEqual(await readout(),s.evc);
    assert.deepEqual(await read(),saved);
  }
  await activate(cmd('continue'),completed%2!==0);await next(697);
  if(i===c.steps.length-1){
    assert((await data()).done[id]);
    const summary=l('details').filter({has:p.locator('summary',{hasText:'Corrigé du cas'})}).last();
    await activate(summary.locator('summary').first());
    const report=await summary.innerText();
    for(const x of c.steps.filter(x=>x.written))for(const t of x.evc)assert(report.includes(t),t);
  }else assert.equal((await read()).i,i+1);
  completed++;
 }
 console.log(completed,'QCM · mêmes options, deux erreurs, correction, reprise, bilan ·',game);
}).catch(e=>{console.error(e);process.exitCode=1});
