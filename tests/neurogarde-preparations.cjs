// Exerce les vrais contrôles dans un profil de test. Aucune sauvegarde de
// l'utilisateur n'est lue. Uniquement les entrées de l'application existante.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const width=+(process.env.WIDTH||360),height=+(process.env.HEIGHT||760);
const still=!!process.env.STILL,gl=!!process.env.GL;
(async()=>{
 const {all}=await import('../neurogarde/src/programme.js');
 const {med}=await import('../neurogarde/src/armoire.js');
 const {prepShot,quantityName}=await import('../neurogarde/src/preparation.js');
 const {pour}=await import('../neurogarde/src/circuit.js');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:[gl?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:width<=850,serviceWorkers:'block',
   locale:'fr-FR',reducedMotion:still?'reduce':'no-preference'});
  const l=sel=>p.locator(sel),cmd=a=>l('[data-cmd="'+a+'"]').first(),errors=[],next=ms=>p.clock.fastForward(ms);
  const target=title=>p.getByRole('button',{name:title,exact:true});
  const data=()=>p.evaluate(()=>JSON.parse(localStorage['evc.garde30.1']));
  const activate=async (button,touch=true)=>{
    assert.equal(await button.count(),1);
    if(!touch){await button.focus();await p.keyboard.press('Enter');return}
    const [x,y]=await button.evaluate(e=>{
      e.scrollIntoView({block:'center'});
      const box=e.getBoundingClientRect(),x=box.left+box.width*.5,y=box.top+box.height*.5;
      if(!e.contains(document.elementFromPoint(x,y)))throw Error('Cible cachée · '+e.innerText);
      return [x,y]
    });
    await p.touchscreen.tap(x,y)
  };
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(12800);
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1300));
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.goto(game+'#home')]);
  const sha=hash(await res.body());
  assert.equal(sha,hash(fs.readFileSync(require.resolve('../neurogarde/game.js'))));
  console.log(width+' × '+height,gl?'WebGL':'logiciel',still?'mouvement réduit':'animations',sha.slice(0,14));
  const number=async v=>{
    await l('#doseInput').fill(String(v).replace('.',','));
    await p.keyboard.press('Enter')
  };
  const fit=async tag=>{
    const violations=await p.evaluate(()=>[
      document.documentElement.scrollWidth>innerWidth+1&&'largeur',
      document.querySelector('#panel').scrollWidth>document.querySelector('#panel').clientWidth+2&&'débordement du panneau',
      document.querySelector('#world').getBoundingClientRect().height<100&&'scène masquée',
      ...[...document.querySelectorAll('.eAmount')].map(e=>e.scrollWidth>e.clientWidth+1&&e.textContent)
    ].filter(Boolean));
    assert.deepEqual(violations,[],tag);
    assert.deepEqual(errors,[],tag)
  };
  let exercises=0;
  const cases=all.flatMap(c=>c.steps.map((s,i)=>({c,s,i,r:prepShot(c,s,i)}))).filter(x=>x.r);
  const filters=process.argv.slice(2);
  if(!process.env.STOCK)for(const {c,s,i,r} of cases.filter(x=>!filters.length||filters.includes(x.c.id))){
    const id=c.id,label=id+' '+i;
    await p.goto(game+'#home');await l('.ePage').waitFor();
    await p.evaluate(([id,i])=>{
     const x=JSON.parse(localStorage['evc.garde30.1']);
     x.runs[id]={i,correct:0,helped:false,seen:[],missed:[],picked:[]};
     localStorage['evc.garde30.1']=JSON.stringify(x)
    },[id,i]);
    await p.reload();await l('.ePage').waitFor();await p.evaluate(id=>location.hash='play:'+id,id);
    await l('#panel h1').waitFor();
    await next(174);await next(392);await next(891);await fit(label);
    const saved=async()=> (await data()).runs[id];
    let choice,wrong;
    if(s.kind==='pick'){
     assert.equal(await l('.packPin').count(),3);
     choice=l('.packPin').filter({hasText:s.opts[0]});
     wrong=l('.packPin').filter({hasText:s.opts[1]})
    }else if(s.kind==='pour'){
     assert.equal(await l('.eAmount').count(),3);
     assert.equal(await cmd('submit').count(),0);
     choice=target(quantityName(med[s.drug],s.n));
     wrong=target(quantityName(med[s.drug],r.choices[1]));
     if(id==='bottle'){
      assert(!(await l('#panel').innerText()).includes('Un quart'));
      await activate(cmd('file'));await next(443);
      assert.doesNotMatch(await l('#modal').innerText(),/un des quatre|un quart de comprimé|¼ comprimé/i);
      await p.keyboard.press('Escape');await next(535)
     }
    }
    const error=exercises%3!==0||['anti','pump'].includes(id);
    if(error){
     if(wrong)await activate(wrong,!!(exercises%2));else await number(s.value+1);
     await next(435);await l('#verdict.stop').waitFor();
     assert.equal(await l('.roundMovie').count(),0);
     const bad=await l('#panel').innerText();
     assert(!bad.includes(r.answer)&&!bad.includes('Réponse type EVC'));
     assert(!bad.includes('Étape suivante'));
     await activate(cmd('retry'));await next(434);await next(310);
     if(wrong)assert(await wrong.isDisabled())
    }
    if(id==='adjust'){
     await activate(cmd('mixMode'));
     await activate(cmd('more'),false);
     await p.reload();await cmd('more').waitFor();await next(716);
     assert.match(await l('.vCounter').innerText(),/1 comprimé/);
     await activate(cmd('more'),false);
     await activate(cmd('submit'),false)
    }else if(choice)await activate(choice,exercises%2===0);
    else await number(s.value);
    await next(284);
    if(!still){
     assert.equal(await l('.roundMovie').count(),1,label+' · aucun second clic');
     assert.equal(await l('#verdict').count(),0);
     assert.equal(await l('#panel .eAmount,.packPin').count(),0);
     assert.equal((await saved()).inFlight,i);
     if(id==='anti'){
      await activate(cmd('file'));await next(9000);
      assert.equal((await saved()).inFlight,i);
      await p.keyboard.press('Escape');await next(391);
      await p.reload();await l('.roundMovie').waitFor()
     }
     await next(826);await next(1156);await next(1298);await next(1500)
    }
    await next(321);await l('#verdict.yay').waitFor();await fit(label+' · résultat');
    assert((await l('#verdict').innerText()).includes(r.answer),label+' · réponse type');
    const before=await saved();
    assert.equal(before.i,i);assert.equal(before.xp,error?2:5);
    assert.equal(before.correct,error?0:1);assert.equal(before.inFlight,undefined);
    assert.equal(before.answer.ok,true);
    if(s.kind==='pour')assert((await data()).doses[s.drug]);
    await activate(cmd('roundReplay'),false);await next(763);
    if(!still)await activate(cmd('examSkip'));
    await next(836);await l('#verdict.yay').waitFor();
    assert.deepEqual(await saved(),before,label+' · relecture');
    await activate(cmd('continue'));await next(385);
    if(i<c.steps.length-1)assert.equal((await saved()).i,i+1);
    exercises++;console.log(label,r.action,error?'erreur puis reprise':'direct')
  }
  if(!filters.length&&!process.env.STOCK)assert.equal(exercises,21);
  const items=process.env.ALL?Object.values(med):['bro','clo','ami','cya','ali','gal','riv','ven'].map(id=>med[id]);
  if(!process.env.SKIP_STOCK)for(const [i,m] of items.entries()){
    const s=pour(m),r=prepShot({},s,0);
    await p.evaluate(id=>location.hash='calc:'+id,m.id);
    await l('.rxDecision').waitFor();await next(417);await fit(m.id);
    const choose=target(quantityName(m,s.n));
    await activate(choose,!!(i%2));
    await next(288);
    if(!still){
      await l('.roundMovie').waitFor();
      await next(1053);await next(1714);await next(1762)
    }
    await next(486);
    await l('#verdict.yay').waitFor();await fit(m.id);
    assert((await l('#verdict').innerText()).includes(r.answer),m.id);
    assert((await data()).doses[m.id],m.id);
    await activate(cmd('continue'),false);await next(352);await l('.eFinish').waitFor()
  }
  console.log(exercises+' gestes du scénario, '+(process.env.SKIP_STOCK?0:items.length)+' préparations de l’armoire.');
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
