const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
test(async({p,l,cmd,all,next,activate,start,fit,finish,width,height,still})=>{
  const calculations=all.flatMap(c=>c.steps.map((s,i)=>({c,s,i,r:s.calculation}))).filter(x=>x.r);
  const filters=process.argv.slice(2);
  let count=0;
  const actions=new Set();
  for(const {c,s,i,r} of calculations.filter(x=>!filters.length||filters.includes(x.c.id))){
    const id=c.id,label=id+' '+i,saved=await start(id,i);
    const touch=++count%3!==0,wrong=count%2===0;
    const enter=async (n,byTap)=>{
      await l('#doseInput').fill(String(n).replace('.',','));
      if(byTap)await activate(cmd('submit'));else await p.keyboard.press('Enter');
      await next(291)
    };
    await fit(label,height>width?'#eDose label,#eDose button':'');
    const before=await l('#panel').innerText();
    assert(!before.includes(r.answer)&&!before.includes('Réponse type EVC'));
    assert.equal(await cmd('examSkip').count(),0);
    if(s.scale)assert.equal(await l('.wScale li').count(),s.scale.rows.length);
    if(process.env.LAYOUT)continue;
    if(wrong){
      await enter(s.value+1,!touch);
      assert.equal((await saved()).answer.ok,false);
      assert.equal((await saved()).xp,0);
      assert.equal(await l('.roundMovie').count(),0);
      assert.equal(await cmd('continue').count(),0);
      assert(!(await l('#panel').innerText()).includes(r.answer));
      await activate(cmd('retry'),false);await next(416)
    }
    await enter(s.value,touch);
    if(!still){
      assert.equal(await l('.roundMovie').count(),1,label+' · une validation suffit');
      assert.equal(await l('#verdict,#doseInput').count(),0);
      assert.equal((await saved()).inFlight,i);
      if(id==='dressing'||id==='p0'||id==='plate'){
        await activate(cmd('file'));await next(8300);
        assert.equal((await saved()).inFlight,i);
        await p.keyboard.press('Escape');await next(343);
        await p.reload();await l('.roundMovie').waitFor()
      }
    }
    await finish();await fit(label+' · résultat');
    const good=await l('#verdict').innerText();
    assert(good.includes('Réponse type EVC')&&good.includes(r.answer),label);
    if(s.event)assert(good.includes(s.event));
    if(r.drug)assert(!(await l('#panel').textContent()).includes('La dose en milligrammes est correcte.'));
    const done=await saved();
    assert.equal(done.i,i);assert.equal(done.xp,wrong?2:5);
    assert.equal(done.correct,wrong?0:1);assert.equal(done.inFlight,undefined);
    assert.equal(done.answer.ok,true);
    await activate(cmd('roundReplay'),false);await next(678);
    if(!still)await activate(cmd('examSkip'));
    await next(590);await l('#verdict').waitFor();
    assert.deepEqual(await saved(),done,label+' · relecture');
    await activate(cmd('continue'));await next(359);
    if(i<c.steps.length-1)assert.equal((await saved()).i,i+1);
    actions.add(r.action);console.log(label,r.action,wrong?'correction puis reprise':'direct')
  }
  if(!filters.length){
    assert.equal(count,19);
    if(!process.env.LAYOUT)assert.equal(actions.size,7)
  }
  console.log(count,'calculs ·',process.env.LAYOUT?'affichage':actions.size+' scènes contrôlées')
}).catch(err=>{console.error(err);process.exitCode=1})
