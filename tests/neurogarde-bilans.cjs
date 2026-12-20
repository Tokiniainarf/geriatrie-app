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
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:[gl?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:width<=850,serviceWorkers:'block',
   locale:'fr-FR',reducedMotion:still?'reduce':'no-preference'});
  const l=sel=>p.locator(sel),cmd=a=>l('[data-cmd="'+a+'"]').first(),errors=[],next=ms=>p.clock.fastForward(ms);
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
  const cases=all.flatMap(c=>c.steps.map((s,i)=>({c,s,i}))).filter(x=>x.s.items);
  const filters=process.argv.slice(2),layout=!!process.env.LAYOUT,problems=[];
  const fit=async (tag,board)=>{
    const violations=await p.evaluate(board=>{
      const all=sel=>[...document.querySelectorAll(sel)],box=e=>e.getBoundingClientRect();
      const cut=(a,b)=>a.top+1<b.top||a.bottom>b.bottom+1||a.left+1<b.left||a.right>b.right+1;
      const panel=document.querySelector('#panel'),world=box(document.querySelector('#world'));
      const task=document.querySelector('#labQ h1'),grid=document.querySelector('.labGrid');
      return [
       document.documentElement.scrollWidth>innerWidth+1&&'largeur',
       panel.scrollWidth>panel.clientWidth+2&&'débordement du panneau',
       world.height<100&&'scène masquée',
       board&&(!grid||!task)&&'bon ou consigne absents',
       board&&grid&&grid.scrollHeight>grid.clientHeight+1&&('grille trop grande de '+(grid.scrollHeight-grid.clientHeight)),
       task&&box(task).bottom>innerHeight+1&&'question coupée',
       ...all('.labEntry').map(e=>{
        const a=box(e);
        return (a.height<44||cut(a,world)||cut(a,box(grid))||e.scrollWidth>e.clientWidth+1||
          e.scrollHeight>e.clientHeight+2||!e.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)))&&e.innerText
       })
      ].filter(Boolean)
    },board);
    if(violations.length)problems.push([tag,...violations]);
    assert.deepEqual(errors,[],tag)
  };
  let exercises=0;
  for(const {c,s,i} of cases.filter(x=>!filters.length||filters.includes(x.c.id))){
    const id=c.id,label=id+' '+i,story=id==='floor',wrong=exercises%2===1||story;
    const saved=async()=> (await data()).runs[id];
    const control=n=>story?l('#pins [data-object="'+n+'"]'):cmd('lab:'+n);
    await p.goto(game+'#home');await l('.ePage').waitFor();
    await p.evaluate(([id,i])=>{
     const x=JSON.parse(localStorage['evc.garde30.1']);
     x.runs[id]={i,correct:0,helped:false,seen:[],missed:[],picked:[]};
     localStorage['evc.garde30.1']=JSON.stringify(x)
    },[id,i]);
    await p.reload();await l('.ePage').waitFor();await p.evaluate(id=>location.hash='play:'+id,id);
    await l('#panel h1').waitFor();await p.evaluate(()=>document.fonts.ready);
    await next(222);await next(481);await next(1111);await fit(label,!story);
    assert.equal(await l('#panel [data-cmd^="lab:"],[data-cmd="sendLabs"]').count(),0);
    assert.equal(await l(story?'#pins [data-object]':'#pins .labEntry').count(),s.items.length);
    assert(!(await l('#panel').innerText()).includes(s.event));
    if(layout){exercises++;continue}
    const select=async j=>{await activate(control(j),!!(exercises%3));await next(206)};
    for(let n=1;n<s.count;n++){
      await select(n);
      assert.equal(await control(n).getAttribute('aria-pressed'),'true');
      if(!story)assert(await control(n).evaluate(e=>e===document.activeElement));
      assert.equal(await l('#verdict,.roundMovie').count(),0);
      if(n===1&&id==='memory'){
        const before=(await saved()).collection;
        await p.reload();await control(n).waitFor();await next(1051);
        assert.deepEqual((await saved()).collection,before);
        assert.equal(await control(n).getAttribute('aria-pressed'),'true')
      }
    }
    if(wrong){
      await select(s.count);await next(408);
      const bad=await l('#verdict').innerText();
      assert(!bad.includes(s.event)&&!bad.includes(s.why)&&!bad.includes('Réponse type EVC'));
      assert.equal(await cmd('continue').count(),0);assert.equal(await l('.roundMovie').count(),0);
      assert.equal((await saved()).xp,0);
      await activate(cmd('retry'),false);await next(540);
      for(let j=1;j<=s.count;j++)assert.equal(await control(j).getAttribute('aria-pressed'),'true');
      await select(s.count);assert.equal(await control(s.count).getAttribute('aria-pressed'),'false')
    }
    await select(0);
    if(!still){
      assert.equal(await l('.roundMovie').count(),1,label+' · départ automatique');
      assert.equal(await l('#verdict,.labEntry').count(),0);
      assert.equal(await cmd('examSkip').innerText(),'Passer l’animation');
      assert(await l('.roundTimeline i').evaluate(e=>e.getBoundingClientRect().width>0));
      assert.equal((await saved()).inFlight,i);
      if(id==='kidney'||story){
        await activate(cmd('file'));await next(9100);
        assert.equal((await saved()).inFlight,i);
        await p.keyboard.press('Escape');await next(397);
        await p.reload();await l('.roundMovie').waitFor()
      }
      await next(793);await next(1110);await next(1195);await next(1411)
    }
    await next(408);await l('#verdict').waitFor();await fit(label+' · résultat',false);
    const good=await l('#verdict').innerText();
    assert(good.includes(s.event),label);
    assert(good.includes('Réponse type EVC'));
    const before=await saved();
    assert.equal(before.i,i);assert.equal(before.xp,wrong?2:5);
    assert.equal(before.correct,wrong?0:1);assert.equal(before.inFlight,undefined);
    assert.equal(before.answer.ok,true);
    await activate(cmd('roundReplay'),false);await next(819);
    if(!still)await activate(cmd('examSkip'));
    await next(738);await l('#verdict').waitFor();
    assert.deepEqual(await saved(),before,label+' · relecture');
    await activate(cmd('continue'));await next(385);
    if(i<c.steps.length-1)assert.equal((await saved()).i,i+1);
    exercises++;console.log(label,s.report.type,wrong?'correction puis reprise':'direct')
  }
  if(!filters.length)assert.equal(exercises,23);
  assert.deepEqual(problems,[]);
  assert.deepEqual(errors,[]);
  console.log(exercises,'bilans',layout?' · affichage':' · commandes, résultats et XP')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
