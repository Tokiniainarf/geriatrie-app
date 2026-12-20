// Profil isolé à horloge contrôlée. Les cas sont les vrais cas de la
// compilation distribuée sur le serveur de test ou la publication GitHub.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','[::1]','tokiniainarf.github.io'].includes(root.hostname));
const game=new URL('neurogarde/index.html',root).href;
const width=+(process.env.WIDTH||360),height=+(process.env.HEIGHT||760);
const still=!!process.env.STILL,gl=!!process.env.GL;
module.exports=async function test(run){
 const {all,ids}=await import('../neurogarde/src/programme.js');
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
      const a=e.getBoundingClientRect(),x=a.left+a.width*.5,y=a.top+a.height*.5;
      if(!e.contains(document.elementFromPoint(x,y)))throw Error('Cible cachée · '+e.innerText);
      return [x,y]
    });
    await p.touchscreen.tap(x,y)
  };
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(15500);
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1400));
  const [res]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/neurogarde/game.js')),p.goto(game+'#home')]);
  const sha=hash(await res.body());
  assert.equal(sha,hash(fs.readFileSync(process.env.PREVIEW_GAME||require.resolve('../neurogarde/game.js'))));
  console.log(width+' × '+height,gl?'WebGL':'logiciel',still?'mouvement réduit':'animations',sha.slice(0,14));
  const start=async(id,i,props={})=>{
    await p.goto(game+'#home');await l('.ePage').waitFor();
    await p.evaluate(([id,i,props])=>{
     const x=JSON.parse(localStorage['evc.garde30.1']);
     x.runs[id]={i,correct:0,helped:false,seen:[],missed:[],picked:[],...props};
     localStorage['evc.garde30.1']=JSON.stringify(x)
    },[id,i,props]);
    await p.reload();await l('.ePage').waitFor();await p.evaluate(id=>location.hash='play:'+id,id);
    await l('#panel h1').first().waitFor();await p.evaluate(()=>document.fonts.ready);
    await next(211);await next(497);await next(1110);
    assert.deepEqual(errors,[]);
    const api=async()=> (await data()).runs[id];
    assert.equal((await api()).i,i);
    return api
  };
  const fit=async (tag,selector='')=>{
    const violations=await p.evaluate(selector=>{
      const panel=document.querySelector('#panel'),world=document.querySelector('#world').getBoundingClientRect();
      return [
       document.documentElement.scrollWidth>innerWidth+1&&'largeur',
       panel.scrollWidth>panel.clientWidth+2&&'débordement du panneau',
       world.height<100&&'scène masquée',
       ...[...selector?document.querySelectorAll(selector):[]].map(e=>{
         const a=e.getBoundingClientRect();
         return (a.height<43||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.top<0||
          e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||
          !e.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)))&&[e.innerText,Math.round(a.bottom)]
       })
      ].filter(Boolean)
    },selector);
    assert.deepEqual(violations,[],tag);
    assert.deepEqual(errors,[],tag)
  };
  const finish=async()=>{
    for(const pause of [574,864,1012,1215,1660,421])await next(pause);
    await l('#verdict').waitFor()
  };
  await run({p,l,cmd,all,ids,next,data,activate,start,fit,finish,width,height,still,gl,game});
  assert.deepEqual(errors,[])
 }finally{await b.close()}
}
