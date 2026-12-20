// Mesures au lever dans les deux exercices existants, sans seconde commande.
const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
test(async({p,l,ids,cmd,next,start,activate,fit,still})=>{
 for(const [id,index,series] of [
   ['p4',5,['138/76 mmHg','110/64 mmHg']],
   ['wardfall',4,['142/80 mmHg','118/68 mmHg','116/68 mmHg']]
 ]){
  const step=ids[id].steps[index],jeanne=id==='p4';
  const save=await start(id,index),stage=()=>l('#stage').innerText();
  const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,id+'-'+label+'.png')})};
  const opt=j=>l('.eChoice').filter({has:p.getByText(step.opts[j],{exact:true})}).first();
  await shot('question');
  await activate(opt(1));await next(400);
  assert.equal(await l('.bpMonitor').count(),0);
  assert(!(await stage()).includes(series[0]));
  assert(!(await stage()).includes(step.opts[0]));
  await activate(cmd('retry'));await next(387);
  await activate(opt(0),jeanne);
  if(!still){
   let last=0;
   for(const time of [176,621,1290,2329,2750,3460,3982,4625,5080,5530,6260,...jeanne?[]:[7010,7820,8530,9270]]){
     await next(time-last);last=time;
     assert.equal(await l('.roundMovie').count(),1);
     assert.equal((await save()).inFlight,index);
     assert(!await l('#verdict').count());
     const screen=await stage();
     const written=await l('.bpMonitor').innerText();
     const n=time<1090?-1:time<2680?0:time<4830?-1:time<6570?1:time<7940?2:-1;
     if(n>=0){
       assert(written.includes(series[n]),written+' / '+time);
       assert(written.includes(step.round.series[n][2]+'/min'))
     }else assert(!written.includes('mmHg'));
     if(jeanne){
      assert(!screen.includes('Debout · 3 min'));
      assert.equal(screen.includes('Je vois tout noir.'),time>5330)
     }else assert(!screen.includes('26 mmHg'));
     await fit('mesure '+id+' '+time,'button.examSkip');
     await shot(time)
   }
  }
  await next(1020);await next(358);
  await l('#verdict.yay').waitFor();
  assert.equal((await save()).xp,2);
  assert((await stage()).includes(step.event));
  await shot('bilan');
  if(!still){
    await activate(cmd('roundReplay'));await next(2087);
    await activate(cmd('examSkip'));await next(374);
    assert.equal((await save()).xp,2)
  }
  await activate(cmd('continue'));await next(790);
  assert.equal((await save()).i,index+1);
  assert.equal(await l('.bpMonitor').count(),0);
  assert(!(await stage()).includes('26 mmHg'));
  await shot('suite');
  if(jeanne){
    const protect=ids.p4.steps[6];
    await activate(l('.eChoice').filter({has:p.getByText(protect.opts[0],{exact:true})}).first());
    await next(1630);await shot('assise');await next(2480);await next(841);
    assert((await stage()).includes(protect.event));
    await shot('repos')
  }
  console.log(id,series.join(', '),'essai, mesures, score unique, suite OK')
 }
}).catch(e=>{console.error(e);process.exitCode=1})
