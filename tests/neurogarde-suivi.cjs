// Départ juste avant chaque suite dans un contexte Chromium isolé.
// L'ancienne sauvegarde non modifiée est vérifiée dans neurogarde-upgrade.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),{createHash}=require('node:crypto');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const sha=data=>createHash('sha256').update(data).digest('hex');
const gameFile=require.resolve('../neurogarde/game.js');
const reduced=!!process.env.STILL;
const standalone=!!process.env.GESTES;
(async()=>{
 const {all}=await import('../neurogarde/src/programme.js');
 const {views,rooms}=await import('../neurogarde/src/round.js');
 const {transfer}=await import('../neurogarde/src/round-scene.js');
 const names=process.argv.slice(2);
 const visits=all.filter(c=>!names.length||names.includes(c.id));
 const cases=standalone?visits.flatMap(c=>c.steps.slice(0,c.extraStart??c.steps.length).flatMap((s,i)=>s.round?[{...c,extraStart:i,until:i+1}]:[])):visits.filter(c=>c.extraStart);
 assert(cases.length);
 // Chevilles immobiles et plantes horizontales pendant le transfert.
 for(let i=0;i<=3000;i++){
   const p=transfer(i/1000);
   const x=p.z-.578*Math.sin(p.hip)-.49*Math.sin(p.hip+p.knee);
   const height=p.y-.578*Math.cos(p.hip)-.49*Math.cos(p.hip+p.knee);
   assert(Math.abs(p.hip+p.knee+p.ankle)<1e-8);
   assert(Math.abs(x-1.156)<1e-8&&Math.abs(height-.179)<1e-8);
 }
 for(const c of cases){
  assert((!c.roundSources&&standalone)||c.roundSources?.length&&c.roundSources.every(([label,url])=>label&&new URL(url).protocol==='https:'));
  assert(new Set(c.steps.map(x=>x.ask)).size===c.steps.length,c.id+' question en double');
  for(const s of c.steps.slice(c.extraStart,c.until)){
   const r=s.round;
   assert(rooms[r.place]&&views[r.voice]&&views[r.action],c.id);
   assert(r.at&&r.cue&&s.event&&s.evc[0]&&s.why&&r.miss[1]&&r.miss[2],c.id);
   assert.equal(new Set(s.opts).size,3);
   for(const fail of r.miss.slice(1)){
    assert(!fail.includes(s.opts[0])&&!fail.includes(s.evc[0]),c.id);
   }
  }
 }
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
   args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
  const w=+(process.env.WIDTH||360),h=+(process.env.HEIGHT||760);
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:w<=850,serviceWorkers:'block',
   reducedMotion:reduced?'reduce':'no-preference',locale:'fr-FR'});
  const l=s=>p.locator(s),errors=[],step=dt=>p.clock.fastForward(dt);
  const cmd=c=>l('[data-cmd="'+c+'"]').first();
  const hit=async (target,mouse=false)=>{
   if(!mouse){await target.focus();await p.keyboard.press('Enter');return}
   const [x,y]=await target.evaluate(e=>{
     e.scrollIntoView({block:'center'});
     const r=e.getBoundingClientRect(),x=r.left+r.width*.5,y=r.top+r.height*.5;
     if(!e.contains(document.elementFromPoint(x,y)))throw Error('Choix masqué · '+e.innerText);
     return [x,y]
   });
   await p.touchscreen.tap(x,y)
  };
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10800);
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1000));
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.goto(game+'#home')]);
  assert.equal(sha(await res.body()),sha(fs.readFileSync(gameFile)));
  console.log(w+' × '+h+' · '+(process.env.GL?'WebGL':'logiciel')+(reduced?' · mouvement réduit':'')+' · '+sha(await res.body()).slice(0,14));
  await l('.ePage').waitFor();
  const seed=async cases=>p.evaluate(rows=>{
   const x=JSON.parse(localStorage['evc.garde30.1']);
   for(const [id,i] of rows)x.runs[id]={i,correct:0,helped:false,seen:[],missed:[],picked:[]};
   localStorage['evc.garde30.1']=JSON.stringify(x)
  },cases.map(c=>[c.id,c.extraStart]));
  if(!standalone){await seed(cases);await p.reload();await l('.ePage').waitFor()}
  const fit=async id=>{
   const errors=await p.evaluate(()=>{
    const speech=document.querySelector('#feedback .speech')?.getBoundingClientRect();
    const world=document.querySelector('#world').getBoundingClientRect();
    const top=document.querySelector('#room')?.getBoundingClientRect()?.bottom;
    const horizontal=document.documentElement.scrollWidth>innerWidth+1;
    return [
     horizontal&&'débordement',
     speech&&(speech.top<world.top||speech.bottom>world.bottom+1)&&'bulle coupée',
     speech&&speech.top<top+25&&'bulle sur le titre',
     speech&&speech.height>world.height*.47&&'bulle trop haute',
     document.querySelectorAll('#panel [data-cmd^="pick:"]').length>3&&'choix en double'
    ].filter(Boolean)
   });
   assert.deepEqual(errors,[],id)
  };
  let count=0,movies=0;
  for(const c of cases){
   const id=c.id,data=()=>p.evaluate(id=>JSON.parse(localStorage['evc.garde30.1']).runs[id],id);
   if(standalone){
    // Plusieurs gestes consécutifs du même cas doivent chacun exercer la reprise.
    await p.goto(game+'#home');await l('.ePage').waitFor();await seed([c]);
    await p.reload();await l('.ePage').waitFor()
   }
   await p.evaluate(id=>location.hash='play:'+id,id);
   await l('#panel h1').waitFor();
   let score=0;
   for(let i=c.extraStart;i<(c.until||c.steps.length);i++){
    const s=c.steps[i],r=s.round,name=id+'-'+i;
    await step(116);await step(548);
    await fit(name);
    assert.deepEqual(errors,[]);
    const btn=j=>l('.eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
    const text=()=>l('#stage').innerText();
    assert((await text()).includes(s.ask),name+' question');
    if(standalone)assert(!(await l('#stage').ariaSnapshot()).includes(s.event),name+' résultat déjà annoncé');
    assert((await text()).includes(r.cue),name+' faits');
    assert(!(await text()).includes(s.event),name+' évolution prématurée');
    assert(!(await text()).includes(s.evc[0]));
    assert.equal(await l('.eChoice').count(),3);
    const mistake=i===c.extraStart;
    if(mistake){
     await hit(btn(1),true);await step(480);
     const bad=await text();
     assert(bad.includes(r.miss[1]),name+' erreur');
     assert(!bad.includes(s.opts[0])&&!bad.includes(s.why)&&!bad.includes(s.event),name+' réponse prématurée');
     assert.equal(await cmd('continue').count(),0);
     await hit(cmd('retry'));await step(198);
     assert(await btn(1).isDisabled(),name+' répétition de l’erreur');
    }
    await hit(btn(0),i%2===0);await step(280);
    const movie=!reduced&&(r.sit||!['p','fam','ide'].includes(r.action));
    if(movie){
     movies++;
     assert.equal(await l('.roundMovie').count(),1,name);
     assert.equal(await l('#verdict').count(),0);
     assert(!(await text()).includes(s.event));
     assert.equal((await data()).inFlight,i);
     if(id==='fear'&&i===c.extraStart){
       await hit(cmd('file'));await step(9500);
       assert(!(await l('#modal').innerText()).includes(s.event));
       await p.keyboard.press('Escape');
       await step(155);assert.equal((await data()).inFlight,i);
       await p.reload();await l('.roundMovie').waitFor()
     }
     await step(890);await step(1210);await step(1820);await step(190);
     if(r.duration>4290)await step(r.duration-4210)
    }
    await l('#verdict.yay').waitFor();
    assert((await text()).includes(s.event),name+' résultat');
    assert((await text()).includes(s.evc[0]),name+' réponse EVC');
    await fit(name+' résultat');
    const saved=await data();
    score+=mistake?2:5;
    assert.equal(saved.xp,score,name);assert.equal(saved.i,i);
    assert.equal(saved.inFlight,undefined);
    if(mistake){
     await hit(cmd('roundReplay'));await step(442);
     if(movie)await hit(cmd('examSkip'));
     await step(480);assert.deepEqual(await data(),saved,name+' relecture');
    }
    await hit(cmd('continue'));await step(125);
    if(i<c.steps.length-1)assert.equal((await data()).i,i+1);
    count++
   }
   if(standalone){console.log(id+' · '+c.steps[c.extraStart].round.action+' en un choix, puis étape '+(c.extraStart+2));continue}
   await l('.eFinish').waitFor();
   const done=await p.evaluate(id=>JSON.parse(localStorage['evc.garde30.1']).done[id],id);
   assert.equal(done.stepCount,c.steps.length);
   assert.equal(done.xp,score);
   assert.deepEqual(errors,[]);
   console.log(id+' · '+(c.steps.length-c.extraStart)+' décisions, '+score+' XP.')
  }
  console.log(cases.length+' cas, '+count+' décisions, '+movies+' gestes automatiques, autres réponses en dialogue.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
