// Relire les vrais angles dans le modèle puis vérifier l'interaction dans la page.
// Aucune cotation ne dépend de la vitesse de l'utilisateur.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),{createHash}=require('node:crypto');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const sha=data=>createHash('sha256').update(data).digest('hex');
const gameFile=require.resolve('../neurogarde/game.js');
const {sin,cos,abs}=Math;
(async()=>{
 const {strides,gaitSeconds}=await import('../neurogarde/src/gait.js');
 const {ids}=await import('../neurogarde/src/programme.js');
 const {sequence}=await import('../neurogarde/src/exam-film.js');
 for(const [id,duration] of Object.entries(gaitSeconds)){
   const c=ids[id],exam=c.steps.find(s=>s.kind==='exam'&&s.focus!=='grip');
   assert.equal(sequence(c,exam)[0].delay,duration);
   const from=strides(id,0),to=strides(id,1);
   assert(abs((to.x-from.x)/1.8-4)<1e-10);
   let last=from;
   for(let i=0;i<=10000;i++){
    const pose=strides(id,i/10000);
    assert(pose.x>=last.x);
    assert(pose.legs.some(l=>l.lift===0));
    pose.legs.forEach((leg,j)=>{
     const {thigh,knee,ankle,pitch}=leg;
     const foot=pose.x-.578*sin(thigh)-.49*sin(thigh+knee);
     const sole=pose.hip-.578*cos(thigh)-.49*cos(thigh+knee)-.179*cos(pitch);
     assert(abs(foot-leg.x)<1e-9);
     assert(abs(thigh+knee+ankle-pitch)<1e-9);
     assert(sole-Math.max(.294*sin(pitch),-.16*sin(pitch))>-1e-9);
     if(!leg.lift&&!last.legs[j].lift)assert(abs(leg.x-last.legs[j].x)<1e-9);
     if(!leg.lift)assert(abs(sole)<1e-9);
     assert(knee>0&&knee<1.38)
    });
    last=pose;
   }
 }
 console.log('2 × 10 001 poses · distance, appuis, absence de glissement et contact des semelles.');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
   args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
  const w=+(process.env.WIDTH||360),h=+(process.env.HEIGHT||760);
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:w<=850,serviceWorkers:'block'});
  const l=s=>p.locator(s),errors=[],step=dt=>p.clock.fastForward(dt);
  const press=async key=>{
   const sel=l('[data-cmd="'+key+'"]').first();
   await sel.focus();await p.keyboard.press('Enter')
  };
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12800);
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1000));
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.goto(game+'#home')]);
  assert.equal(sha(await res.body()),sha(fs.readFileSync(gameFile)));
  await l('.ePage').waitFor();
  // Deux points de départ ciblés. Le parcours de Solange part d'une page vierge.
  await p.evaluate(()=>{
   const x=JSON.parse(localStorage['evc.garde30.1']);
   x.runs.strength={i:5,correct:0,helped:false,seen:[],missed:[],picked:[]};
   localStorage['evc.garde30.1']=JSON.stringify(x)
  });
  await p.reload();await l('.ePage').waitFor();
  for(const [id,i] of [['frail',0],['strength',5],['p11',0]]){
   const data=()=>p.evaluate(id=>JSON.parse(localStorage['evc.garde30.1']).runs[id],id);
   const s=ids[id].steps[i],duration=gaitSeconds[id];
   await p.evaluate(id=>location.hash='play:'+id,id);
   await l('#panel h1').waitFor();await step(75);
   const choice=l('.eChoice').filter({hasText:s.opts[0]}).first();
   if(id==='frail'){
    const [x,y]=await choice.evaluate(el=>{
     el.scrollIntoView({block:'center'});
     const r=el.getBoundingClientRect();
     return [r.left+r.width/2,r.top+r.height/2]
    });
    await p.touchscreen.tap(x,y);
   }else{await choice.focus();await p.keyboard.press('Enter')}
   await l('.eExam').waitFor();
   assert.equal(await l('[data-cmd="perform"],[data-cmd="endExam"],#verdict').count(),0);
   if(duration){
    const read=async()=>parseFloat((await l('.stride time').innerText()).replace(',','.'));
    await step(duration*500);
    assert(abs((await read())-duration/2)<.09);
    assert.doesNotMatch(await l('#panel').ariaSnapshot(),/en 6,25 secondes|en 8 secondes/);
    const half=await read();
    await press('file');await step(14000);await p.keyboard.press('Escape');
    await step(120);assert(abs((await read())-half)<.22);
    await step(duration*500+50);
    assert.equal(await read(),duration);
    assert.match(await l('.examReadout').innerText(),/Constat/);
    await step(2660);
   }else{
    await step(4210);await step(2700);
   }
   await l('#verdict.yay').waitFor();
   const saved=await data();
   assert.equal(saved.xp,5);assert.equal(saved.i,i);
   assert.equal(await l('#feedback .eFloat').count(),0);
   await press('examReplay');await step(720);
   assert.equal(await l('.eExam').count(),1);
   await press('examSkip');assert.deepEqual(await data(),saved);
   await press('continue');await step(160);
   if(id!=='frail'){
    assert.equal(await l('#signSeek').inputValue(),'1000');
    assert.equal(await l('.tapePlay').innerText(),'Revoir');
    await step(2500);assert.equal(await l('#signSeek').inputValue(),'1000');
    await press('signReplay');await step(92);await step(93);
    assert(+await l('#signSeek').inputValue()<1000);
    await l('#signSeek').press('End');await step(120);
   }
   assert.equal((await data()).xp,5);
   assert.equal((await data()).i,i+1);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.deepEqual(errors,[]);
   console.log(id,w,'px · un choix, lecture automatique, résultat conservé, relecture facultative, un score.')
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
