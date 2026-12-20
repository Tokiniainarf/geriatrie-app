// Le volume restant n'est ni visible ni annoncé avant la gorgée.
// L'horloge du navigateur permet d'inspecter exactement le milieu du geste.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),{createHash}=require('node:crypto');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const sha=data=>createHash('sha256').update(data).digest('hex');
const bytes=fs.readFileSync(root.hostname==='127.0.0.1'&&process.env.PREVIEW_GAME||require.resolve('../neurogarde/game.js'));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
   args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
  const p=await b.newPage({viewport:{width:360,height:760},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const l=s=>p.locator(s),errors=[],step=dt=>p.clock.fastForward(dt);
  const press=async key=>{
   const sel=l('[data-cmd="'+key+'"]').first();
   await sel.focus();await p.keyboard.press('Enter')
  };
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7500);
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1000));
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.goto(game+'#play:sip')]);
  assert.equal(sha(await res.body()),sha(bytes));
  const obs=l('.eChoice').filter({hasText:'Observer l’accès au verre'});
  await obs.waitFor();await obs.focus();await p.keyboard.press('Enter');
  const absent=async()=>{
    assert.equal(await l('.eExam.inProgress').count(),1);
    assert.doesNotMatch(await l('#stage').ariaSnapshot(),/\b70 mL|80 mL/);
    assert.doesNotMatch(await l('#stage').innerText(),/\b70 mL|80 mL/);
    assert.equal(await l('#verdict,[data-cmd="perform"]').count(),0)
  };
  await step(990);assert.match(await l('.examReadout').innerText(),/150 mL/);
  await step(3600);await step(2300);await absent();
  await press('file');assert.doesNotMatch(await l('#modal').innerText(),/\b70 mL|80 mL/);
  await step(28000);await p.keyboard.press('Escape');await step(100);await absent();
  await step(3020);assert.match(await l('#stage').ariaSnapshot(),/70 mL/);
  await step(1800);const data=()=>p.evaluate(()=>JSON.parse(localStorage['evc.garde30.1']).runs.sip);
  const run=await data();assert.equal(run.xp,5);assert.equal(run.i,0);
  await press('file');const dossier=await l('#modal').innerText();
  assert.match(dossier,/150 mL/);assert.match(dossier,/70 mL/);assert.doesNotMatch(dossier,/80 mL/);
  await p.keyboard.press('Escape');await step(640);
  await press('examReplay');await step(100);await absent();
  await press('examSkip');assert.deepEqual(await data(),run);assert.deepEqual(errors,[]);
  console.log('360 px · Sélection au clavier, volume masqué jusqu’à la gorgée, dossier ouvert 28 s, constat transmis sans résoudre le calcul, une attribution de points. '+sha(bytes))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
