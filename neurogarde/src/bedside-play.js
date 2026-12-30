import {personnage} from './equipe.js';
// Objects are built once. The same meshes and 3D coordinates work with WebGL and the CPU renderer.
export function createActivity({T,props,group,box,ball,cyl,pipe,ring,cross,portrait,shape,batch,view,canvas,camera,zone,point,overlay,reduced,fire}){
 const navy=0x183555,mint=0x17b39e,ice=0xf5fcff,blue=0x2765bf,sun=0xffbb33,coral=0xee6b54;
 const pi=Math.PI,clamp=T.MathUtils.clamp;
 const tools=group(props,0,0,0),models={};
 const model=name=>models[name]=group(tools,0,0,0);
 const lens=model('lens');
 ring(lens,navy,0,0,0,.62,.135);ring(lens,mint,0,0,.105,.62,.08);
 pipe(lens,ice,[[-.42,.09,.16],[-.32,.3,.16],[-.1,.42,.16]],.046);
 const grip=group(lens,.69,-.69,0);grip.rotation.z=.785;
 cyl(grip,navy,0,0,0,.147,.91);cyl(grip,mint,0,-.305,0,.163,.41);
 const scan=model('scan');
 box(scan,navy,0,-.45,0,1.22,.42,.49,.11);
 box(scan,mint,0,-.29,0,1.15,.34,.49,.085);
 cyl(scan,ice,0,.13,0,.264,.76,.53);cyl(scan,navy,0,.62,0,.185,.33);
 pipe(scan,navy,[[0,.64,0],[.09,1,.04],[.55,.93,0],[.87,.55,0]],.06);
 ball(scan,blue,0,.1,.4,.09);
 const timer=model('timer');
 cyl(timer,navy,0,0,0,.76,.35).rotation.x=pi/2;
 cyl(timer,ice,0,0,.19,.624,.09).rotation.x=pi/2;
 box(timer,coral,0,.84,0,.52,.245,.21,.08);
 const hand=group(timer,0,0,.26);
 box(hand,navy,0,.19,0,.086,.51,.06,.02);ball(timer,coral,0,0,.305,.11);
 for(let i=0;i<8;i++){const tick=group(timer,0,0,.26);tick.rotation.z=i*pi/4;box(tick,mint,0,.508,0,.064,.125,.02)}
 const chat=model('chat');
 box(chat,blue,0,0,0,1.8,1.35,.52,.25);
 ball(chat,blue,-.47,-.57,0,.24,.31,.16).rotation.z=-.42;
 const dots=[-1,0,1].map(x=>ball(chat,ice,x*.4,0,.27,.12));
 const pad=model('pad');
 box(pad,navy,0,0,0,1.32,1.65,.32,.11);
 box(pad,ice,0,0,.176,1.10,1.39,.06,.04);box(pad,mint,0,.692,.245,.68,.29,.12,.038);
 cross(pad,0,.22,.21,.43,coral);
 for(let i=0;i<3;i++)box(pad,blue,0,-.11-i*.18,.22,.81,.083,.045,.02);
 const probe=model('scope');
 cyl(probe,navy,0,0,0,.58,.29).rotation.x=pi/2;
 cyl(probe,ice,0,0,.16,.46,.18).rotation.x=pi/2;
 ball(probe,mint,0,0,.27,.24,.24,.15);
 pipe(probe,navy,[[0,-.27,.27],[.02,-.88,0],[.67,-.97,.1],[.92,-.42,.13]],.084);
 // The hand flexes at each knuckle when the glove touches the marker.
 const glove=model('glove'),pearl=0xabd4ff,blueEdge=0x428ee2;
 ball(glove,pearl,0,-.17,0,.53,.6,.25);
 cyl(glove,blueEdge,0,-.66,0,.45,.26,.41);
 const digits=[.55,.65,.59,.43].map((l,i)=>{
   const joint=group(glove,-.363+i*.24,.12,.02);
   joint.rotation.z=(1.5-i)*-.07;
   ball(joint,pearl,0,l*.37,0,.142,l*.6,.146);
   const tip=group(joint,0,l*.79,0);
   ball(tip,pearl,0,.115,0,.135,.21,.132);
   return tip
 });
 ball(glove,pearl,-.51,-.08,.12,.165,.363,.176).rotation.z=.76;
 glove.rotation.z=.58;
 const tablet=group(props,0,0,0);
 box(tablet,navy,0,0,0,1.86,2.38,.22,.153);
 box(tablet,0xade1f6,0,.05,.12,1.65,2.04,.04,.05);
 ball(tablet,mint,0,-1.065,.128,.088);
 const friend=group(tablet,0,.297,.411),neck=group(tablet,0,-.591,.193);
 const face=0xc68254,hair=0x393248;
 // Épaules coupées par le cadre de la tablette, col en V et blouse distincte.
 const coat=shape(neck,'speaker',blue,[[-.374,0,0],[-.373,.667,.209],[-.286,.661,.225],[-.036,.607,.236],[.108,.537,.231],[.165,.466,.219],[.205,.34,.189],[.271,.16,.141],[.277,.035,.021]],24);
 cyl(neck,face,0,.333,.175,.136,.284,.154);
 for(const side of [-1,1]){
   pipe(neck,ice,[[0,-.046,.241],[side*.132,.099,.23],[side*.184,.224,.182],[side*.139,.273,.114]],.027);
 }
 friend.scale.setScalar(.806);
 const {openLip:mouth,spots,lights}=portrait(friend,{skin:face,hair,woman:true,variant:3,older:false});
 for(const item of [...spots,...lights])item.removeFromParent();
 batch(friend,mouth);
 const badge=group(neck,.31,.038,.265);cross(badge,0,0,0,.25,ice);

 // Brief 3D contact animation. Keep a separate copy so the next control stays usable.
 const contact=group(props,0,0,0);
 const copies={};
 for(const [name,obj] of Object.entries(models)){
   copies[name]=obj.clone();contact.add(copies[name])
 }
 const glow=group(props,0,0,0);
 const sparks=Array.from({length:10},(_,i)=>box(glow,[mint,sun,blue,ice][i%4],0,0,0,.18,.3,.13,.04));
 const waves=Array.from({length:2},()=>ring(glow,mint,0,0,0,.62,.043));
 for(const root of [tools,tablet,contact,glow]){
   root.visible=false;
   root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
 }
 const knob=document.createElement('button');knob.id='carryTool';knob.type='button';knob.hidden=true;
 const trail=document.createElement('div');trail.id='toolGuide';trail.hidden=true;trail.setAttribute('aria-hidden','true');
 view.append(trail,knob);
 let task=null,drag=null,items=[],hover=null,hit=null,began=0,flight=null,origin=null;
 const setXY=(el,x,y)=>{el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)'};
 personnage({root:tablet,replace:[friend,neck],head:friend,screen:true,
   role:()=>task?.speaker==='équipe'?'Soignante':'Proche',talking:()=>task?.shot?.spoken&&mouth.scale.y>.011});
 function reset(){
   drag=null;knob.classList.remove('dragging');
   hover?.el.classList.remove('ready');hover=null;
 }
 function enter(a){
   reset();task=a;items=[];began=performance.now();
   if(!a){flight=null;contact.visible=false}
   tools.visible=!!a?.tool;knob.hidden=!tools.visible;trail.hidden=true;
   if(a?.tool){
     for(const [name,obj] of Object.entries(models))obj.visible=name===a.tool;
     knob.setAttribute('aria-label',a.label+'. Activer pour atteindre le prochain repère.');
     knob.title=a.label;
   }
   const lastSpeaker=a?.speaker;
   tablet.visible=['équipe','proche'].includes(lastSpeaker);
   badge.visible=lastSpeaker==='équipe';
   coat.material=badge.visible?grip.children[1].material:chat.children[0].material;
 }
 function apply(i){
   if(!task||reduced.matches)return;
   const dest=items[i]||items[0];
   if(!dest)return;
   burst(dest.x,dest.y,'ripple');
   if(!task.tool||!origin)return;
   const which=task.tool;
   for(const [key,obj] of Object.entries(copies))obj.visible=key===which;
   flight={...origin,time:performance.now(),dest,which};
   contact.visible=true;
 }
 function burst(x,y,kind='spark'){
   if(!reduced.matches)hit={x,y,kind,time:performance.now()};
 }
 // Coordinates in CSS pixels map to a plane at constant depth on the camera ray.
 const pos=new T.Vector3(),one=new T.Vector3();
 function place(obj,x,y,size,z=2.21){
   if(task?.shot)z=Math.min(z,obj===tablet ? .82 : obj===contact ? .65 : .47);
   const w=canvas.clientWidth,h=canvas.clientHeight;
   pos.set(2*x/w-1,1-2*y/h,0).unproject(camera);
   one.set(2*(x+size)/w-1,1-2*y/h,0).unproject(camera);
   const ratio=z*(camera.far+camera.near)/(2*camera.near*camera.far);
   obj.scale.setScalar(pos.distanceTo(one)*ratio);
   obj.position.copy(pos).sub(camera.position).multiplyScalar(ratio).add(camera.position);
   obj.quaternion.copy(camera.quaternion)
 }
 const nearest=(x,y)=>{
   let best=null,dist=43;
   for(const p of items){
     if(p.el.disabled)continue;
     const d=Math.min(Math.hypot(p.x-x,p.y-y),Math.hypot(p.u-x,p.v-y));
     if(d<dist){dist=d;best=p}
   }
   return best;
 };
 function track(e){
   if(!drag||drag.id!==e.pointerId)return;
   const box=canvas.getBoundingClientRect();
   const x=e.clientX-box.left,y=e.clientY-box.top;
   drag.x=x;drag.y=y;
   if(Math.hypot(x-drag.sx,y-drag.sy)>6)drag.moved=true;
   const target=nearest(x,y);
   if(target!==hover){hover?.el.classList.remove('ready');hover=target;hover?.el.classList.add('ready')}
 }
 knob.addEventListener('pointerdown',e=>{
   if(drag||!task||e.button!==0)return;
   const box=canvas.getBoundingClientRect();
   const sx=e.clientX-box.left,sy=e.clientY-box.top;
   drag={id:e.pointerId,x:sx,y:sy,sx,sy,moved:false};
   knob.setPointerCapture(e.pointerId);knob.classList.add('dragging');
 });
 knob.addEventListener('pointermove',track);
 knob.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;track(e);
   if(drag.moved)origin={x:drag.x,y:drag.y};
   const dst=drag.moved?hover:items.find(p=>!p.el.classList.contains('done'))||items[0];
   reset();
   if(dst)dst.el.click();else fire('missedSpot');
 });
 knob.addEventListener('click',e=>{if(e.detail===0)(items.find(i=>!i.el.classList.contains('done'))||items[0])?.el.click()});
 knob.addEventListener('lostpointercapture',reset);
 knob.addEventListener('pointercancel',reset);
 function frame(ms,w,h,examiningRoom=false){
   if(examiningRoom){
     tools.visible=contact.visible=false;items=[];trail.hidden=knob.hidden=true;
     flight=null;return
   }
   if(task?.tool&&!tools.visible){tools.visible=true;knob.hidden=false}
   if(!task&&!hit&&!flight)return;
   const t=reduced.matches?0:ms*.001,ease=reduced.matches?1:clamp((ms-began)/330,0,1);
   const size=clamp(Math.min(h*.121,w*.096),22,42);
   items=[];
   const r=canvas.getBoundingClientRect();
   for(const el of overlay.querySelectorAll('button[data-spot],button.probePin')){
     const b=el.getBoundingClientRect();
     const [u,v]=point(...zone(el.dataset.spot).toArray());
     items.push({el,x:b.left+b.width/2-r.left,y:b.top+b.height/2-r.top,u,v});
   }
   if(tablet.visible){
     const scale=task.shot?Math.min(w*.232,h*.212,165):Math.min(w*.117,h*.131,95);
     place(tablet,task.shot?w*.641:w-scale*1.41,(task.shot?h*.367:h*.303)+(1-ease)*scale,scale,3.8);
     tablet.rotateY(-.21);tablet.rotateZ(.03+.033*Math.sin(t*2));
     friend.rotation.set(.033*Math.cos(t*7),-.06+.068*Math.sin(t*1.9),.048*Math.sin(t*2.7));
     mouth.scale.y=reduced.matches||ms-began>3700?.01:.043+.024*Math.cos(t*18)
   }
   if(tools.visible){
     // La loupe peut passer à gauche si aucune position à droite ne
     // laisse les repères accessibles (quatre cibles sur écran étroit).
     const inset=Math.max(size+18,knob.offsetWidth/2+12);
     const ys=[h*.66,h*.39,h-inset,Math.min(h-inset,80)];
     const slots=[w-inset,inset,w*.5].flatMap(x=>ys.map(y=>({x,y,
      gap:Math.min(...items.map(p=>Math.hypot(p.x-x,p.y-y)))})));
     const {x:x0,y:y0}=slots.find(p=>p.gap>=inset+19)||slots.sort((a,b)=>b.gap-a.gap)[0];
     const x=drag?clamp(drag.x,6,w-6):x0,y=drag?clamp(drag.y,5,h-5):y0;

     origin={x,y};
     setXY(knob,x,y);place(tools,x,y,size*(drag?1.09:1)*(.72+ease*.28));
     tools.rotateZ(drag?-.19:-.11+.05*Math.sin(t*1.83));tools.rotateY(.24+.08*Math.sin(t*2.4));
     hand.rotation.z=-t*3.2;
     digits.forEach((tip,i)=>tip.rotation.x=(drag ? .65 : .14)+.13*Math.sin(t*4+i*.5));
     dots.forEach((o,j)=>o.position.y=.095*Math.sin(t*5-j*1.85));
     if(task.tool==='scan')scan.rotation.z=.58;
     const target=items.find(i=>!i.el.classList.contains('done'))||items[0];
     trail.hidden=!target||!!drag||ms-began>3800||reduced.matches;
     if(!trail.hidden){
       const dx=target.x-x,dy=target.y-y;
       trail.style.transform=`translate(${x}px,${y}px) rotate(${Math.atan2(dy,dx)}rad)`;
       trail.style.width=Math.hypot(dx,dy)+'px'
     }
   }
   if(flight){
     const f=clamp((ms-flight.time)/800,0,1);
     if(f===1||reduced.matches){contact.visible=false;flight=null}
     else{
       const {dest,which}=flight,k=1-Math.pow(1-Math.min(1,f*3.5),3);
       const dx=which==='scan'?Math.sin(f*11)*11:0;
       const tx=clamp(dest.u,22,w-22),ty=clamp(dest.v,22,h-22);
       const x=flight.x+(tx-flight.x)*k+dx,y=flight.y+(ty-flight.y)*k+8*Math.sin(f*Math.PI);
       const factor=Math.min(1,(1-f)*4)*(.91-.24*k);
       place(contact,x,y,size*factor,2.95);
       contact.rotateX(.34*k);contact.rotateZ(which==='scan'?.38-.21*Math.sin(f*11):-.33*k);
       if(which==='glove')copies.glove.children.slice(2,6).forEach(finger=>finger.rotation.x=.46*Math.sin(f*Math.PI))
     }
   }
   glow.visible=!!hit&&ms-hit.time<720;
   if(!glow.visible)hit=null;
   if(glow.visible){
     const f=clamp((ms-hit.time)/720,0,1);
     place(glow,hit.x??w*.23,hit.y??h*.57,size*.72,1.85);
     const emit=hit.kind==='spark';
     waves.forEach((o,i)=>{
       const p=f-i*.19;o.visible=!emit&&p>=0&&p<.78;o.scale.setScalar(.3+2.7*p)
     });
     sparks.forEach((o,j)=>{
       o.visible=emit&&f<.85;const a=j*pi*.2,r=Math.sin(.5*pi*f)*(1.4+j%3);
       o.position.set(Math.cos(a)*r,Math.sin(a)*r+1.6*f-2*f*f,0);
       o.rotation.set(j+f*10,f*6,a+f*4);o.scale.setScalar(1-f)
     });
   }
 }
 function touch(x,y){
   if(!task)return false;
   if(items.length){
     const p=nearest(x,y);
     if(p){p.el.click();return true}
   }
   return false
 }
 return {enter,frame,touch,burst,apply,get active(){return !!drag||!!hit||!!flight||glow.visible||performance.now()-began<1300},get dragging(){return !!drag}}
}
