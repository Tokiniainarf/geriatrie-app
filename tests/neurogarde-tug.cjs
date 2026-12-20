// Timed Up and Go de Marcel, à l'horloge clinique puis dans le jeu compilé.
const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {sin,cos,hypot,abs}=Math;
const d=(a,b)=>hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0));
test(async({p,l,ids,cmd,next,start,activate,fit,still})=>{
 const {timedPose:pose,start:x0,end:x1,clockAt}=await import('../neurogarde/src/timed-gait.js');
 const {meter}=await import('../neurogarde/src/gait.js');
 assert(abs((x1-x0)/meter-3)<1e-10);
 assert(abs(pose(8.43).x-x1)<1e-10);
 assert(abs(pose(3.04).x-x0)<1e-10);
 assert.deepEqual(pose(0),pose(21));
 let before=pose(0);
 for(let i=1;i<=21000;i++){
   const now=pose(i/1000);
   assert(d(now,before)<.002&&abs(now.hip-before.hip)<.002);
   assert(abs(d(now.cane.tip,now.cane.grip)-1.164)<1e-9);
   if(now.cane.tip.y<1e-10&&before.cane.tip.y<1e-10)assert(d(now.cane.tip,before.cane.tip)<1e-8);
   assert(now.feet.some(l=>l.lift<1e-10));
   for(const [j,l] of now.feet.entries()){
     const old=before.feet[j];
     if(l.lift<1e-10&&old.lift<1e-10)assert(d(l,old)<1e-7&&abs(l.yaw-old.yaw)<1e-7);
     const y=.578*cos(l.thigh)+.49*cos(l.thigh+l.knee);
     const z=-.578*sin(l.thigh)-.49*sin(l.thigh+l.knee);
     assert(abs(z-l.dz)<1e-8&&abs(y*sin(l.roll)-l.lateral)<1e-8);
     assert(abs(now.hip-y*cos(l.roll)-.179-l.lift)<1e-8);
     assert(abs(l.knee-old.knee)<.013);
     assert(l.lift+1e-8>=Math.max(.294*sin(l.pitch),-.16*sin(l.pitch)))
   }
   before=now
 }
 console.log('21 000 intervalles de mouvement, 3 m, appuis, canne et cinématique inverse OK');
 const s=ids.wardfall.steps[7],save=await start('wardfall',7);
 const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,label+'.png')})};
 const opt=j=>l('.eChoice').filter({has:p.getByText(s.opts[j],{exact:true})}).first();
 await shot('choix');await fit('départ');
 await activate(opt(1));await next(454);
 assert(!await l('.roundMovie').count());assert(!(await l('#panel').innerText()).includes(s.event));
 await activate(cmd('retry'));await next(312);await activate(opt(0),false);
 if(!still){
  let lastTime=0;
  for(const time of [126,1204,2080,2497,3152,3640,4640,5130,5560,5920,6820,8130,9220,10120,10640,11140]){
    const target=time-lastTime;lastTime=time;
    await next(target);
    assert(await l('.roundMovie').count());
    assert.equal((await save()).inFlight,7);
    assert.equal(await l('#verdict').count(),0);
    const shown=Number((await l('.tugDial').innerText()).split(' ')[0].replace(',','.'));
    assert(Math.abs(shown-clockAt(time/1000))<.25,'temps affiché '+shown+' à '+time);
    await fit('chrono '+time);
    await shot(String(time).padStart(5,'0'))
  }
 }
 await next(1444);await next(487);
 await l('#verdict.yay').waitFor();
 assert((await l('#panel').innerText()).includes('21 secondes'));
 assert.equal((await save()).xp,2);
 await shot('retour');
 if(!still){
   await activate(cmd('roundReplay'));await next(2714);
   await activate(cmd('file'));await next(16100);await p.keyboard.press('Escape');
   await next(178);assert(await l('.roundMovie').count());
   await activate(cmd('examSkip'));await next(213);
   assert.equal((await save()).xp,2)
 }
 await activate(cmd('continue'));await next(1108);
 assert.equal((await save()).i,8);
 assert.equal(await l('.tugDial').count(),0);
 await shot('interpretation');
 console.log('Un essai, réalisation, dossier, relecture et score unique OK')
}).catch(e=>{console.error(e);process.exitCode=1})
