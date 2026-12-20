// Exercer les trois entrées du bilan, le geste consécutif au choix et la
// chronologie. Un profil de test séparé garde les tentatives de chaque chambre.
const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
test(async({p,l,activate,next,fit,game,width,height,still} )=>{
 const {cases,interim}=await import('../neurogarde/src/cases.js');
 const {book}=await import('../neurogarde/src/data.js');
 const {wardAnswers}=await import('../neurogarde/src/ward-answers.js');
 const {wardShot}=await import('../neurogarde/src/ward-actions.js');
 const only=process.argv.slice(2).map(Number);
 const at=k=>l('[data-a="'+k+'"]').first();
 const view=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
 const press=async (k,touch=true)=>{await activate(at(k),touch);await next(179)};
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['neurogarde.v1']));
 await p.goto(game+'?mode=mission');await at('cases').waitFor();
 let score=0,plans=0;
 for(const c of cases.filter(c=>!only.length||only.includes(c.i))){
  const i=c.i,key=!!(i%2),name='chambre '+i;
  await press('cases');await press('goto:'+i,key);
  for(const spot of ['obs','rx','chat']){
    await view(i+'-avant-'+spot);
    try{await press('spot:'+spot,key)}
    catch(e){
      console.log(i,spot,await at('spot:'+spot).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return [r.toJSON(),document.elementsFromPoint(r.left+r.width*.5,r.top+r.height*.5).map(x=>x.id||x.className||x.tagName)]
      }));throw e
    }
  }
  assert(await l('.speech').count());
  await press('overview');await press('decide',!key);
  const selector=c.dose?'#pins .packPin':'#panel .opt';
  const pick=async n=>{
    await activate(l(selector).filter({hasText:c.dose?book[c.choices[n]].brand:c.choices[n]}).first(),key);
    await next(157)
  };
  if(i===1||i===6){
    await pick(1);assert.equal(await l('.wardClip').count(),0);
    assert(!(await l('#panel').innerText()).includes(c.why));await press('retry')
  }
  const check=async(selecting=false)=>{
    if(still)return;
    const plan=wardShot(c,[0,1,2],selecting);
    plans++;
    await l('.wardClip').waitFor();
    assert.equal(await l('.wardCaption h2').innerText(),plan.label);
    assert.equal(await l('.wardCaption p').innerText(),plan.text);
    assert.equal(await l('.packPin,#amount,#panel .opt,.readFact').count(),0);
    await fit(name,height>=width?'.wardSkip':'');
    if(selecting&&i===0){
      await press('shelf');await next(6400);
      assert((await l('.wardClip').count())>0);
      await press('close');await next(216)
    }
    await next(850);
    await view(i+(selecting?'-boite':'-geste'));
    await next(1135);
    await view(i+(selecting?'-controle':'-constat'));
    if(!selecting&&[3,5].includes(i)){await press('wardSkip',key);return}
    await next(2270);
    if(!selecting&&interim[i]){
      await l('.wardInterval').waitFor();
      assert.equal(await l('.wardCaption p').innerText(),interim[i][3]);
      await next(670);await view(i+'-devenir');await next(9100)
    }
  };
  await next(942);
  await view(i+'-choix');
  await pick(0);
  if(c.dose){
    await check(true);await l('#amount').waitFor();
    if(i===0){
      await l('#amount').fill('2,5');await press('give');
      assert.equal(await l('.wardClip').count(),0);
      assert(!(await l('#panel').innerText()).includes(c.dose[3]));await press('retry');
    }
    await l('#amount').fill(String(c.dose[1]).replace('.',','));
    if((await l('#guided').isChecked())!==(i===7)){await l('#guided').focus();await p.keyboard.press('Space');await l('#amount').focus()}
    if(key)await press('give');else{await p.keyboard.press('Enter');await next(153)}
  }
  await check();
  if(i===7){
   await l('#modal .labShell').waitFor();
   await press('labback')
  }
  await at('follow').waitFor();
  const before=await l('#panel').innerText();
  assert(before.includes(c.after[3]));
  assert(before.includes(wardAnswers[i][0])&&!before.includes(wardAnswers[i][1]));
  await next(437);await view(i+'-suivi');
  assert.equal((await data()).xp,score);
  if(i===1&&!still){
    await press('wardReplay',false);await press('wardSkip');assert.equal((await data()).xp,score)
  }
  await press('follow');
  await activate(l('#panel .opt').filter({hasText:c.follow[0]}).first(),!key);
  await next(395);assert((await l('#panel').innerText()).includes('Réponse type EVC'));
  const after=await l('#panel').innerText();
  assert(wardAnswers[i].every(t=>after.includes(t)));
  await view(i+'-corrige');
  score+=([0,1,6].includes(i)?20:30);
  assert.equal((await data()).xp,score);
  console.log(c.i,c.name,wardShot(c,[0,1,2]).role,score)
 }
 console.log(plans,'plans lancés sans seconde validation')
}).catch(e=>{console.error(e);process.exitCode=1})
