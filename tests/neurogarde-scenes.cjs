// Contrôle tactile des étapes communes. Les points d'entrée sont préparés dans
// un profil neuf. Le vrai passage depuis la v311 fait l'objet du test upgrade.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const base=new URL(process.env.APP_URL||'http://127.0.0.1:4174/');
assert(['localhost','127.0.0.1','[::1]'].includes(base.hostname));
const game=new URL('neurogarde/index.html',base).href;
const only=process.env.CATEGORY,caseId=process.env.CASE_ID;
const width=+(process.env.WIDTH||360),height=+(process.env.HEIGHT||760);
const cmd=k=>'[data-cmd="'+k+'"]',a=k=>'[data-a="'+k+'"]';
async function run(browser){
 const {all}=await import('../neurogarde/src/programme.js');
 const {questions}=await import('../neurogarde/src/encounter.js');
 const {cases}=await import('../neurogarde/src/cases.js');
 const {book}=await import('../neurogarde/src/data.js');
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<=850,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
 const page=await ctx.newPage(),bugs=[];
 page.on('pageerror',err=>bugs.push(err.message));
 page.setDefaultTimeout(9500);
 const loc=s=>page.locator(s),tap=s=>loc(s).tap();
 const shot=async n=>{if(process.env.SHOTS){await page.waitForTimeout(360);await page.screenshot({path:path.join(process.env.SHOTS,n+'.png')})}};
 const assertLayout=async()=>{
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await loc('#panel [data-cmd^="observe:"],#panel [data-cmd^="intro:"],#panel [data-cmd="perform"],#panel [data-a^="spot:"]').count(),0);
 };
 async function start(hash){await page.goto(game+'#'+hash);await loc('.ePage').waitFor()}
 async function seed(entries){
  await start('home');
  await page.evaluate(rows=>{
   const k='evc.garde30.1',s=JSON.parse(localStorage[k]);
   for(const [id,i] of rows)s.runs[id]={i,correct:0,helped:false,seen:[],missed:[],picked:[]};
   localStorage.setItem(k,JSON.stringify(s))
  },entries);
  await page.reload();await loc('.ePage').waitFor()
 }
 async function step(c,i,kind){
  const s=c.steps[i],name=c.id+'-'+i;
  await page.evaluate(id=>location.hash='play:'+id,c.id);
  try{
   if(kind==='intro'){
    await tap('#pins '+cmd('intro:1'));await tap('#pins '+cmd('intro:0'));
    assert.equal(await loc('#pins :disabled').count(),2);
    await tap(cmd('begin'));await loc('#panel .eChoice').first().waitFor();
   }else if(s.entries){
    await loc('#pins '+cmd('observe:0')).waitFor();
    if(['p12','p4','memory','trauma','fracture'].includes(c.id))await shot(name);
    await assertLayout();
    for(const j of [...s.entries.keys()].reverse()){
     const key=cmd('observe:'+j);
     assert.equal(await loc('#pins '+key).count(),1);
     if(kind==='inspect'&&j===s.entries.length-1&&c.id==='p12'){
      const origin=await loc('#carryTool').boundingBox(),target=await loc('#pins '+key).boundingBox();
      await page.mouse.move(origin.x+origin.width/2,origin.y+origin.height/2);
      await page.mouse.down();await page.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:8});await page.mouse.up();
     }else await tap('#pins '+key);
     await loc('.visitCard').waitFor();
     const result=kind==='interview'?'.speech':'.visitCard';
     assert((await loc(result).innerText()).includes(s.entries[j][2]),name+' · réponse '+j);
     assert.equal(await loc('#pins button').count(),0);
     if(['p12','p4','memory','trauma','fracture','stool','mood','footDM','plate','agitation','mixed','sugar','knee','pe','fluid','lung','dressing','comfort'].includes(c.id))await shot(name+'-'+j);
     let received=0;
     const expected=questions(c.id,s,j);
     while(await loc('[data-cmd^="ask:"]').count()){
       const [question,answer,source]=expected[received];
       if(c.id==='lung'&&s.entries[j][0]==='ecg'){
         assert.doesNotMatch(await loc('#panel').innerText(),/opacité/i);
       }
       assert(!(await loc('#stage').innerText()).includes(answer));
       await tap('[data-cmd^="ask:"]');await loc('.speech').waitFor();
       assert.equal(await loc('.speech span').textContent(),answer);
       assert.equal((await loc('.visitCard h1').textContent()).replace(/\u00a0/g,' '),question);
       if(source==='équipe')assert.equal(await loc('.speech b').textContent(),'Équipe soignante');
       if(['trauma','lung','mixed','agitation','dressing','sodium','heat'].includes(c.id))await shot(name+'-'+j+'-reponse');
       received++;
       // Ne pas confondre la lecture de la réplique et un double toucher au même endroit.
       await page.waitForTimeout(540);
     }
     assert.equal(received,expected.length);
     await tap('[data-cmd^="overview:"]');
     if(j&&kind==='inspect')assert(await loc('#pins '+key).isDisabled());
     if(j&&kind==='interview')assert.equal(await loc('#pins '+key).count(),0);
    }
    await loc('#verdict').waitFor();
    assert.equal(await loc(cmd('collected')).count(),0);
   }else if(kind==='pick'){
    await loc('#pins .packPin').first().waitFor();
    await page.waitForFunction(()=>!!document.querySelector('.packPin')?.style.transform);
    assert.equal(await loc('#pins .packPin').count(),3);
    assert.equal(await loc('#panel [data-cmd^="pick:"]').count(),0);
    if(c.id==='p3')await shot('boites');
    await loc('#pins .packPin').filter({hasText:s.opts[0]}).first().tap();
    await loc('#verdict.yay').waitFor();
   }else if(kind==='exam'){
    const care=(await import('../neurogarde/src/bedside-tools.js')).cartFor(c,i);
    if(care){
      assert.equal(await loc('#panel .eChoice').count(),0);
      await loc('#pins .carePick').filter({hasText:care.options[0].label}).tap();
    }else await loc('#panel .eChoice').filter({hasText:s.opts[0]}).first().tap();
    for(let n=0;n<10&&!await loc('#verdict').count();n++){
     await assertLayout();
     if(await loc(cmd('endExam:'+i)).count()){
       const said=await loc('.speech').innerText();
       assert.equal(await loc('#pins button,#verdict').count(),0);
       if(c.id==='stroke'){
         assert.match(said,/7 h 45/);
         await page.reload();await loc('.speech').waitFor();
         assert.equal(await loc('.speech').innerText(),said);
         await shot('temoin-avc');
       }
       await tap(cmd('endExam:'+i));
       continue;
     }
     assert.equal(await loc('#pins '+cmd('perform')).count(),1);
     if(c.id==='stroke')assert(!(await loc('#view,#panel').allInnerTexts()).join('').includes('7 h 45'));
     assert(await loc('.nextGesture').isVisible());
     if(c.id==='p1'&&n===1)await shot('sonde');
     if(c.id==='heel'||c.id==='footDM')await shot(c.id+'-examen-'+n);
     if(c.id==='sacrum'){
       await require('./neurogarde-frame.cjs')(page,'sacrum-'+n);
       assert.doesNotMatch(await loc('#panel').innerText(),/stade (2|3|II|III)/i);
     }
     await tap('#pins '+cmd('perform'));
    }
    await loc('#verdict.yay').waitFor()
   }
   await assertLayout();
  }catch(e){await shot('erreur-'+name);throw Error(kind+' · '+name+' · '+e.message)}
 }
 for(const kind of ['intro','inspect','interview','exam','pick']){
  if(only&&only!==kind)continue;
  const rows=all.flatMap(c=>c.id==='floor'||caseId&&c.id!==caseId?[]:c.steps.flatMap((s,i)=>(kind==='intro'?!i&&s.kind==='act'&&!s.treatment:s.kind===kind)?[[c,i]]:[]));
  let previous=new Set(),pending=rows;
  while(pending.length){
   const queue=pending.filter(([c])=>{if(previous.has(c.id))return false;previous.add(c.id);return true});
   await seed(queue.map(([c,i])=>[c.id,i]));
   for(const [c,i] of queue)await step(c,i,kind);
   pending=pending.filter(r=>!queue.includes(r));previous.clear()
  }
  console.log(kind,rows.length,'étapes OK');
 }
 if(!caseId&&(!only||only==='film')){
  const {signs}=await import('../neurogarde/src/signs.js');
  const at={p11:1,stroke:0,p5:1,strength:6,quiet:2,fracture:0,swallow:0,low:0,comfort:1,lung:0,agitation:0,memory:1};
  assert.equal(Object.keys(at).length,signs.length);
  await seed(Object.entries(at));
  for(const sign of signs){
   await page.evaluate(id=>location.hash='play:'+id,sign.id);
   await page.waitForFunction(id=>JSON.parse(localStorage['evc.garde30.1']).last===id,sign.id);
   if(await loc(cmd('begin')).count())await tap(cmd('begin'));
   await loc('#signSeek').waitFor();
   assert((await loc('#world').getAttribute('aria-label')).includes(sign.label));
   if(width<=850){
    const tag=await loc('#room .roomtag').boundingBox(),canvas=await loc('#world').boundingBox();
    assert(tag.x+tag.width-canvas.x<canvas.width*.38,sign.id+' · nom devant le visage');
   }
   assert(await loc('.signAlt[open] p').isVisible());
   assert.equal(await loc('#signSeek').inputValue(),'1000');
   await tap(cmd('signReplay'));
   await page.waitForFunction(()=>+document.querySelector('#signSeek').value>0&&+document.querySelector('#signSeek').value<1000);
   await tap(cmd('signToggle'));
   await loc('#signSeek').press('Home');await loc('#signSeek').press('ArrowRight');
   assert.equal(await loc('#signSeek').inputValue(),'1');
   await loc('#signSeek').press('End');
   if(sign.focus==='breath'){
    await tap(cmd('countBreath'));
    assert.equal(await loc('.countBreath b').textContent(),'1');
   }
   await assertLayout();await require('./neurogarde-frame.cjs')(page,'signe-'+sign.id);
  }
  console.log(signs.length,'scènes de signes avec lecture, pause, clavier et texte OK')
 }
 if(!caseId&&(!only||only==='advanced')){
  await page.goto(game+'?mode=mission');
  for(const c of cases){
   await tap(a('cases'));await tap(a('goto:'+c.i));
   if(c.i===0){
    await tap(a('decide'));
    assert(await page.evaluate(()=>document.activeElement?.dataset.a?.startsWith('spot:')));
   }
   for(const k of ['chat','rx','obs']){
    const q='#pins '+a('spot:'+k);
    await tap(q);
    assert(await loc(q).isDisabled());await assertLayout();
    if(k==='chat'){
      assert(await loc('.speech').isVisible());
      if(c.i===0||c.i===12)await shot('avance-'+c.i);
      await tap(a('overview'))
    }
   }
   assert.equal(await loc('.readFact').count(),3);
   if(c.i===0)await shot('dossier-avance');
   await tap(a('decide'));
   if(c.dose){
    assert.equal(await loc('#panel [data-a^="pick:"]').count(),0);
    assert.equal(await loc('#pins [data-pack]').count(),3);
    await loc('#pins .packPin').filter({hasText:book[c.id].brand}).first().tap();await loc('#amount').waitFor();
   }else assert.equal(await loc('#panel [data-a^="pick:"]').count(),3)
  }
  console.log(cases.length,'bilans avancés dont',cases.filter(c=>c.dose).length,'plateaux OK');
 }
 assert.deepEqual(bugs,[]);
 await ctx.close()
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{await run(browser)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
