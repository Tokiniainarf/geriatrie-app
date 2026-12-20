// Une seule sélection pour ouvrir la fiche DCI ou rédiger le plan des prises.
const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
test(async({p,l,all,cmd,next,start,activate,fit,still})=>{
 const {prescription}=await import('../neurogarde/src/prescription.js');
 const {med}=await import('../neurogarde/src/armoire.js');
 const cases=all.flatMap(c=>c.steps.flatMap((s,i)=>['select','regimen'].includes(s.kind)?[{c,s,i}]:[]));
 assert.equal(cases.filter(({s})=>s.kind==='select').length,9);
 assert.equal(cases.filter(({s})=>s.kind==='regimen').length,7);
 const filters=process.argv.slice(2);
 let total=0;
 for(const {c,s,i} of cases.filter(({c})=>!filters.length||filters.includes(c.id))){
  const {id}=c;
  const r=prescription(c,s),cabinet=s.kind==='select';
  const save=await start(id,i);
  const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,id+'-'+i+'-'+label+'.png')})};
  const selector=cabinet?'#pins .drugLabel':'#panel .eChoice';
  const opt=n=>cabinet?p.getByRole('button',{name:s.opts[n],exact:true}):l(selector).filter({has:p.getByText(s.opts[n],{exact:true})}).first();
  if(id==='adjust'){
    await p.evaluate(()=>{const key='evc.garde30.1',x=JSON.parse(localStorage[key]);x.blind=true;localStorage[key]=JSON.stringify(x)});
    await p.reload();await cmd('unmask').waitFor();
    assert.equal(await l(selector).count(),0);
    await activate(cmd('unmask'),false);await next(534);
  }
  const original=await l(selector).allTextContents();
  assert.deepEqual(original.map(a=>cabinet?a:a.slice(1)).sort(),s.opts.slice().sort(),id+i);
  assert.equal(await l(cabinet?'#panel .eChoice':'#pins .drugLabel').count(),0);
  await shot('choix');await fit('choix '+id+i,cabinet?selector:'');
  if(cabinet){
    const noLabel=await p.locator('#stage').ariaSnapshot();
    assert(!noLabel.includes(r.answer));
    if(c.steps[i+1]?.kind==='pick')assert(!noLabel.includes(med[c.drug].brand))
  }
  for(const n of [1,2]){
    await activate(opt(n),n===1);await next(571);
    assert(await l('#verdict.stop').count(),id+i+' erreur');
    assert(!await l('.roundMovie').count());
    assert(!await l('#pins .drugLabel').count());
    const wrong=await l('#stage').ariaSnapshot();
    for(const text of [s.opts[0],r.answer,s.why])assert(!wrong.includes(text),id+i+' réponse prématurée '+text);
    await activate(cmd('retry'));await next(713);
    assert.deepEqual(await l(selector).allTextContents(),original);
    assert(await opt(n).isDisabled());
  }
  if(cabinet&&total%2===0){
    // Toucher aussi la poignée et non uniquement le texte de la façade.
    const box=await opt(0).boundingBox();await p.touchscreen.tap(box.x+.91*box.width,box.y+.5*box.height)
  }else await activate(opt(0),total%2===0);
  if(!still){
    if(id==='adjust'){
      await next(702);
      const tray=(await save()).tray;
      assert.equal((await save()).inFlight,i);
      await p.reload();await l('.roundMovie').waitFor();
      assert.deepEqual((await save()).tray,tray)
    }
    let last=0;
    for(const time of [294,702,1057,1433,1800,2260,2830]){
      await next(time-last);last=time;
      assert(await l('.roundMovie').count(),id+i);
      assert.equal((await save()).inFlight,i);
      assert.equal(await l('#verdict,.drugLabel,.eChoice').count(),0);
      if(c.steps[i+1]?.kind==='dose')assert(!/\d+\s*mg\b/.test(await l('#panel').innerText()));
      await fit('film '+id+' '+time,'button.examSkip');
      await shot(time)
    }
  }
  await next(986);await next(540);await next(450);
  assert(await l('#verdict.yay').count(),id+i);
  const verdict=await l('#verdict').innerText();
  assert(verdict.includes(r.answer),id+i);
  if(cabinet&&c.steps.slice(i+1).some(x=>x.kind==='pick')){
    const name=med[c.drug].brand;
    assert(!(await l('#panel').textContent()).includes(name),'La boîte de '+name+' reste à trouver')
  }
  assert.equal((await save()).xp,2);
  await shot('bilan');
  if(!still){
    await activate(cmd('roundReplay'));await next(620);
    await activate(cmd('examSkip'));await next(816);
    assert.equal((await save()).xp,2);
  }
  await activate(cmd('continue'));await next(640);
  assert.equal((await save()).i,i+1);
  assert.equal(await l('.drugLabel').count(),0);
  if(c.steps[i+1]?.kind==='pick'){
   assert.equal(await l('#pins .packPin').count(),3);
   await fit('boîtes dès le premier affichage','#pins .packPin');
   const pos=await l('.packPin').evaluateAll(nodes=>nodes.map(el=>{
      const r=el.getBoundingClientRect();return [r.left,r.right]
   }));
   assert(pos[1][0]>pos[0][1]&&pos[2][0]>pos[1][1],'étiquettes alignées et sans chevauchement')
  }
  if(c.steps[i+1]?.kind==='dose')assert(await l('#doseInput').count());
  await shot('suite');
  if(id==='adjust'){
   await p.evaluate(()=>{const key='evc.garde30.1',x=JSON.parse(localStorage[key]);x.blind=false;localStorage[key]=JSON.stringify(x)})
  }
  console.log(id,i,s.kind,r.action,'OK');
  total++
 }
 assert(total>0);
 console.log(total,'décisions, deux essais, une seule animation automatique puis relecture, suite et score OK')
}).catch(e=>{console.error(e);process.exitCode=1})
