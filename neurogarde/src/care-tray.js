import {visibleTime} from './screen-time.js';
import {createOptics} from './care-camera.js';
import {firstPerson} from './nursing-hands.js';
import {careModels} from './care-models.js';
const isHeel=name=>['heelRed','heelBlister','heelBetter','eschar'].includes(name);

// La caméra et les maquettes du plateau emploient le moteur déjà ouvert dans
// la chambre. Aucune deuxième surface WebGL, même lors d’une reprise hors ligne.
export function createCareTray(deps){
 const {T,canvas,overlay,group,box,ball,shade,batch,reduced,fire}=deps;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.1,65);
 const depth=16;
 scene.userData.care=true;
 scene.background=new T.Color(0xcde6e7);
 scene.add(new T.HemisphereLight(0xfffcf6,0xc0e1ff,1.94));
 const key=new T.DirectionalLight(0xfff0da,2.053),side=new T.DirectionalLight(0xe4f7ff,.72);
 key.position.set(-4,7,5);side.position.set(6,1,3);scene.add(key,side);
 camera.position.set(0,0,depth);camera.updateMatrixWorld();
 const kit={...deps};
 const library=careModels(kit),models=new Map(),items=new Map();
 const hands=firstPerson(deps,library,scene);
 library.setHands(hands);
 const base=group(scene),rail=group(scene),pads=[],crosses=[];
 box(base,0x68b4be,0,0,-1.03,1,1,.052,.025);
 box(base,0xa9dfe2,0,0,-.971,.983,.976,.06,.021);
 // Duvet et plis du champ de soin.
 for(let i=0;i<5;i++){
  const side=i%2?1:-1;
  box(base,0x94d0d5,(.327+i*.041)*side,.173*(i-2),-.925,.004,.63,.02,.004).rotation.z=side*.19
 }
 box(rail,0x598fac,0,0,-.678,1,1,.088,.043);
 box(rail,0xe5f2fb,0,-.018,-.598,.994,.986,.097,.044);
 box(rail,0xfffcf6,0,.472,-.525,.96,.024,.044,.008);
 for(let j=0;j<3;j++){
   const pad=group(scene);
   box(pad,0x9abcce,0,-.011,-.424,1.094,.929,.138,.068);
   box(pad,0xffffff,0,.013,-.367,1.091,.921,.107,.051);
   box(pad,0xdbeaf0,0,.015,-.291,.977,.806,.078,.039);
   shade(pad,.025,-.091,-.206,1.004,.79,.51,true);
   const no=group(pad,.372,.295,.436);
   ball(no,0xb34447,0,0,0,.14,.14,.042);library.cross(no,0,0,.051,.172);no.rotation.z=.785;
   crosses.push(no);batch(pad,no);pads.push(pad)
 }
 batch(rail);batch(base);
 let cfg,hero,gadgets=[],press,layout,repaint=false,t0=0,last=0,tilt=0,turn=0;
 const view=canvas.closest('#view');
 let film=null;
 function startFilm(){
   if(!cfg.sequence?.length||reduced.matches)return;
   film=document.querySelector('#panel .wFilm');if(!film)return;
   film.querySelector('strong').textContent=cfg.sequence[0];
   film.querySelector('i').style.width='0';
   view.classList.add('showGesture');
   if(document.activeElement?.matches('button'))film.querySelector('button').focus({preventScroll:true});
   layout=null;repaint=true;
   document.getElementById('drawer').scrollTop=0;document.getElementById('panel').scrollTop=0
 }
 function playFilm(fraction){
   if(!film)return;
   const {action,secondary}=cfg.work||{},n=cfg.sequence.length;
   let key=Math.min(n-1,Math.floor(fraction*n));
   if(secondary)key=fraction>=.67?n-1:Math.min(n-2,Math.floor((fraction/.67)*(n-1)));
   if(!cfg.work&&cfg.data.subject==='gly62')key=fraction<.334?0:fraction<.726?1:2;
   if(action==='heelFoam')key=fraction<.303?0:fraction<.838?1:2;
   if(action==='blanch')key=fraction<.304?0:fraction<.723?1:2;
   const line=cfg.sequence[key];
   const text=film.querySelector('strong');
   if(text.textContent!==line)text.textContent=line;
   film.querySelector('i').style.width=100*fraction+'%';
 }
 function endFilm(focus=true){
   if(!film)return;
   view.classList.remove('showGesture');film=null;layout=null;repaint=true;
   if(focus){
     (document.getElementById('verdict')||canvas).focus({preventScroll:true});
   }
 }
 let aimDots=[],aimSpots=[];
 function placeTargets(){
   const {unit,zoom}=layout;
   const root=hero.root,kind=cfg.work.aim;
   const limb=isHeel(cfg.data.subject);
   const spots=kind==='lift'?[[-.125,-.256,.08]]:kind==='surround'?[[1.156,0,.24],[-1.156,0,.24]]:kind==='field'?[[-1.376,-.032,.348]]:[null];
   const r=Math.max(22,Math.min(1.54,optics.state.magnify)*unit*zoom*(kind==='lift'?.484:kind==='surround'?.266:kind==='field'?.413:limb?.307:.545));
   aimSpots=spots.map((xyz,i)=>{
     const space=xyz?root.localToWorld(new T.Vector3(...xyz)):root.getObjectByName('contact').getWorldPosition(new T.Vector3());
     space.project(camera);
     const x=(space.x+1)*canvas.clientWidth/2,y=(1-space.y)*canvas.clientHeight/2;
     const dot=aimDots[i];
     if(dot){
       dot.style.cssText='left:'+x+'px;top:'+y+'px;width:'+2*r+'px;height:'+2*r+'px;';
       dot.classList.toggle('aimHit',!!(grasp&&Math.hypot(point(grasp)[0]-x,point(grasp)[1]-y)<=r*1.35));
     }
     return {x,y,r};
   })
 }
 function onSite(x,y){
   if(!cfg.work?.aim||!layout)return false;
   if(!aimSpots.length)placeTargets();
   return aimSpots.some(p=>Math.hypot(x-p.x,y-p.y)<=p.r*1.35);
 }
 const optics=createOptics({canvas,reduced,invalidate(){repaint=true}});
 const clamp=T.MathUtils.clamp;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 let detail=false,lensStart=0,grasp=null;
 function setLens(active){
   const b=document.querySelector('#room .careLens');
   if(!b||detail===active)return;
   detail=active;turn=tilt=0;layout=null;repaint=true;
   lensStart=reduced.matches?0:visibleTime.now();
   canvas.closest('#view').classList.toggle('careDetail',detail);
   b.setAttribute('aria-pressed',String(detail));
   b.setAttribute('aria-label',detail?'Revenir au matériel de soin':'Examiner la peau de près');
   b.querySelector('span').textContent=detail?'Retour':'Zoom';
   const hint=document.querySelector('.careHint');
   if(hint)hint.textContent=detail?'Glisse sur le pied pour le tourner. Reviens au matériel pour choisir ton geste.':'Touche le matériel ou glisse-le vers la zone de soin.';
   pads.forEach(p=>p.visible=!detail);rail.visible=!detail;
 }
 function findModel(subject){
   const modelId=subject+'-'+cfg.skin+(subject==='patches'?'-'+cfg.avatar:'');
   if(!models.has(modelId)){
     const root=group(scene),show=library.patient(root,subject,cfg.skin,cfg.avatar);
     const under=shade(root,.021,-.11,isHeel(subject)?-3.1:-1.56,4.07,1.94,.39,true);
     models.set(modelId,{root,show,under});
   }
   return models.get(modelId)
 }
 function object(model,j){
   const id=model+'|'+j;
   if(!items.has(id)){
     const root=group(scene);
     library.instrument(root,model);batch(root);
     items.set(id,root)
   }
   return items.get(id)
 }
 function exit(){
   if(!cfg)return;
   endFilm(false);optics.exit();
   cfg=null;press=null;grasp=null;layout=null;repaint=false;aimDots=[];aimSpots=[];
   detail=false;lensStart=0;canvas.closest('#view').classList.remove('careDetail');
   hero.root.visible=false;gadgets.forEach(x=>x.visible=false);
   overlay.classList.remove('careDragging');
   overlay.style.removeProperty('--bench-width');
   for(const id of ['tools','room'])document.getElementById(id).style.removeProperty('--bench-width');
   canvas.style.cursor=''
 }
 function enter(next){
   const keep=cfg?.id===next.id,previous=keep&&{turn,tilt};
   exit();cfg=next;
   turn=previous?.turn||0;tilt=previous?.tilt||0;
   hero=findModel(cfg.data.subject);hero.root.visible=true;
   gadgets=cfg.blind?[]:cfg.order.map((n,j)=>object(cfg.data.options[n].model,j));
   pads.forEach((pad,j)=>{
     pad.visible=!cfg.blind&&!cfg.ok;
     crosses[j].visible=cfg.blocked.includes(j)||cfg.done&&!cfg.ok&&cfg.chosen===j;
   });
   rail.visible=!cfg.blind&&!cfg.ok;
   overlay.innerHTML=cfg.buttons;
   aimDots=[...overlay.querySelectorAll('.wAim')];
   optics.enter(next,{active:!!next.work,foot:isHeel(next.data.subject),surface:!!next.work});
   t0=cfg.work?(cfg.work.animate?-1:0):cfg.done&&keep?visibleTime.now():0;
   if(t0)startFilm();
   repaint=true
 }
 function bounds(){
   const w=canvas.clientWidth,H=canvas.clientHeight,drawer=document.getElementById('drawer');
   if(!w||!H)return;
   const W=w-(innerWidth>850&&w>=innerWidth-5?drawer.offsetWidth+16:0);
   const area=Math.min(W,935);
   overlay.style.setProperty('--bench-width',W+'px');
   for(const id of ['tools','room'])document.getElementById(id).style.setProperty('--bench-width',W+'px');
   const dock=overlay.querySelector('.careDock');
   const top=(document.getElementById('room').offsetHeight||35)+12;
   const bottom=cfg.work?(overlay.querySelector('.wTools,.wUnwrap')?.offsetHeight||0)+13:cfg.blind||cfg.ok||detail?10:(dock?.offsetHeight||54)+14;
   const h=Math.max(68,H-top-bottom);
   const onlySubject=cfg.blind||cfg.ok||detail;
   const unit=Math.min(area/4.08,h/(onlySubject?1.98:2.96),228);
   const lane=onlySubject?0:Math.min(.369*h,1.17*unit);
   const centreY=top+(h-lane)*.5,toolsY=top+h-lane*.485;
   camera.aspect=W/H;camera.fov=360/Math.PI*Math.atan(H/(2*unit*depth));
   camera.setViewOffset(W,H,0,0,w,H);
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   const worldY=y=>(H*.5-y)/unit;
   const leg=isHeel(cfg.data.subject);
   const shift=leg?3.5:detail?2:0;
   base.position.z=-shift;
   base.scale.set((w*2.2)/unit*(1+shift/depth),1.24*H/unit*(1+shift/depth),1);
   const railH=bottom+lane+18;
   rail.scale.set((w*2.2)/unit,railH/unit,1);
   rail.position.y=worldY(H-railH*.5+11);
   const heel=leg;
   const sacrum=cfg.data.subject==='sacral'&&cfg.ok;
   const zoom=cfg.work?Math.min(area/((leg?3.72:4.08)*unit),h/((leg?2.26:2.123)*unit),1.28):Math.min(area/(3.8*unit),(h-lane)/((heel?(cfg.ok?2.29:2.045):sacrum?2.46:1.905)*unit),1.25);
   const y=worldY(centreY)-(heel?(cfg.work?.load==='rest'?.108:.277):0)*zoom;
   hero.root.position.set(0,y,0);
   hero.root.scale.setScalar(zoom);
   const centres=pads.map((pad,j)=>{
    const dom=dock?.children[j];
    const rect=dom?.getBoundingClientRect(),R=canvas.getBoundingClientRect();
    const cx=rect?rect.left+rect.width/2-R.left:W/2+(j-1)*area/3;
    const x=(cx-W/2)/unit,y=worldY(toolsY),size=Math.min((rect?.width||area/3)/(1.23*unit),lane?lane/(1.014*unit):.956,1.31);
    pad.position.set(x,y,0);pad.scale.setScalar(size);
    return {x,y,cx,size}
   });
   layout={centres,centreY,toolsY,W,H,lane,worldY,y,unit,zoom,top,area,h};
   return true
 }
 function frame(stamp,changed,webgl){
   const now=visibleTime.now(stamp);
   if(!cfg||!repaint&&!changed&&!t0&&!lensStart&&!optics.moving)return false;
   if(!repaint&&!changed&&now-last<(webgl?26:59))return false;
   if((!layout||changed)&&!bounds())return false;
   last=now;repaint=false;
   const {y,centres,unit,W,worldY}=layout;
   // L’animation montre les phases du geste. Elle n’impose aucune échéance clinique.
   const pickup=cfg.work?.pickup?cfg.work.reject?870:586:0;
   const bedside=!!(cfg.sequence?.length&&!cfg.work);
   const length=bedside?({patches:3850,patchRecord:3170,gly62:3660,sole:2670,volume:2120,meal:2950}[cfg.data.subject]||2480):cfg.work?.reject?pickup:pickup+(cfg.work?.secondary?4510:['alginate','cmc'].includes(cfg.work?.action)?3470:
     cfg.work?.action==='blanch'?3100:cfg.work?.lift?2340:cfg.work?.action==='adjust'?2320:
     cfg.work?.action||cfg.work?.remove?2710:cfg.work||isHeel(cfg.data.subject)?1540:1000);
   if(t0===-1)t0=now||visibleTime.now();
   const elapsed=t0&&!reduced.matches?Math.max(0,now-t0):length;
   const taking=elapsed<pickup;
   const fraction=length!==1000?clamp((elapsed-pickup)/Math.max(1,length-pickup),0,1):ease((elapsed-152)/597),over=elapsed>=length;
   playFilm(elapsed/length);
   if(over)t0=0;
   const action=cfg.work?(cfg.work.action||''):cfg.ok?cfg.data.options[0].model:'';
   const side=isHeel(cfg.data.subject);
   const end=lensStart?ease((now-lensStart)/274):1,mix=cfg.work?0:detail?end:1-end;
   if(end===1)lensStart=0;
   const root=hero.root;
   const look=optics.enabled?optics.animate(now,fraction):null;
   if(look){
     turn=look.yaw;tilt=look.pitch;
     cfg.work.cutaway=side&&tilt<-.197&&cfg.work.load!=='rest';
     cfg.work.viewTilt=tilt;
   }
   root.rotation.set(side?clamp(tilt,-.08,.12):tilt,side?clamp(turn-.12*mix,-.281,.42):turn,0);
   if(look)root.rotation.set(cfg.work.cut?clamp(tilt,-.211,.568):tilt,cfg.work.cut?clamp(turn,-.822,.822):turn,0);
   root.position.set(0,y,0);root.scale.setScalar(layout.zoom);
   // Pendant le geste, recentrer automatiquement sur le point d'application
   // puis montrer l'ensemble des sites au contrôle final.
   if(bedside&&t0&&!reduced.matches){
     const u=fraction,focus=Math.sin(Math.PI*ease(u));
     const site=cfg.data.subject;
     if(site==='patches'){
       const side=u<.372?-1:1,phase=u<.372?u/.372:(u-.372)/.366;
       const strength=T.MathUtils.smoothstep(phase,0,.291)*(1-T.MathUtils.smoothstep(phase,.68,1));
       root.rotation.y-=side*strength*.522;
       root.scale.multiplyScalar(1+strength*2.15);
       root.position.x-=side*.35*strength*root.scale.x;
       root.position.y+=.385*strength*root.scale.y
     }else if(site==='sole'&&action==='mono'){
       root.scale.multiplyScalar(1+.166*focus);root.rotation.y+=.378*focus;root.rotation.x-=.314*focus;
     }else if(!side&&site!=='sacral'){
       root.scale.multiplyScalar(1+.061*focus)
     }
   }
   hands.begin(root);
   hero.show(cfg.work||cfg.ok?fraction:0,taking?'':action,cfg.work);
   if(look){
     // Faire pivoter le modèle autour de la lésion, y compris si la main
     // soutient la jambe. L'image suit ainsi le relief pendant l'examen.
     const spot=root.getObjectByName('contact');
     const pivot=spot?root.worldToLocal(spot.getWorldPosition(new T.Vector3())):new T.Vector3();
     const target=pivot.clone().multiplyScalar(layout.zoom).add(new T.Vector3(0,y,0));
     const focus=look.focus;
     const centreY=worldY(layout.centreY);
     target.lerp(new T.Vector3(0,centreY,0),focus);
     target.x+=look.dx*W/unit;target.y-=look.dy*layout.h/unit;
     root.scale.multiplyScalar(look.magnify);
     root.position.copy(target).sub(pivot.multiplyScalar(root.scale.x).applyQuaternion(root.quaternion));
   }
   if(cfg.work?.aim)placeTargets();
   if(grasp){
      const xy=point(grasp);
      const screen=new T.Vector3((xy[0]/canvas.clientWidth)*2-1,1-2*xy[1]/canvas.clientHeight,0);
      const ray=new T.Raycaster();ray.setFromCamera(screen,camera);
      const world=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-1.11),new T.Vector3());
      if(world)hands.ready(grasp.pick,cfg.data.subject,root.worldToLocal(world),1);
   }else if(taking){
      const size=Math.min(1.37,look.magnify);
      const pt=new T.Vector3(Math.min(W*.288/unit,1.203*size),worldY(layout.centreY+layout.h*.135),1.29);
      const reach=cfg.work.reject?clamp(Math.min(elapsed,length-elapsed)/397,0,1):elapsed/pickup;
      hands.ready(cfg.work.pickup,cfg.data.subject,root.worldToLocal(pt),reach,true)
   }
   if(mix>0){
     const close=1.65;
     root.scale.multiplyScalar(1+(close-1)*mix);
     const spot=root.getObjectByName('contact')?.getWorldPosition(new T.Vector3());
     if(spot){
       root.position.x+=mix*((side?.19:-.125)*layout.zoom-spot.x);
       root.position.y+=mix*(y-(side?.47:cfg.work?0:-.246)*layout.zoom-spot.y);
       root.position.z-=mix*spot.z
     }
   }
   if(detail){gadgets.forEach(obj=>obj.visible=false);return true}
   gadgets.forEach((obj,j)=>{
    const {x,y:py,size}=centres[j],chosen=cfg.done&&cfg.chosen===j;
    const blocked=cfg.blocked.includes(j);
    const dragging=press?.j===j&&press.moved;
    const phase=chosen&&!over&&!reduced.matches?Math.sin(Math.PI*ease(elapsed/(cfg.ok?963:551))):0;
    const lift=phase*(cfg.ok?.91:.28);
    obj.visible=!cfg.ok||chosen&&!side&&!bedside&&elapsed<730;
    obj.rotation.set(.16-(dragging?.19:0),phase*.387,chosen&&!cfg.ok?Math.sin(elapsed*.037)*phase*.14:0);
    obj.position.set(x*(1-lift),py+(y-py)*lift,.056+phase*1.262);
    obj.scale.setScalar(size*(blocked&&!chosen?.684:1.021)*(1-.142*phase));
    if(cfg.ok&&chosen){
      const arrive=ease(elapsed/480);
      obj.position.set(x*(1-arrive),py+(y-py)*arrive,1.238);
      obj.scale.setScalar(size*(1-ease((elapsed-449)/264)))
    }
    if(dragging){
     obj.position.set((press.x-W*.5)/unit*.898,worldY(press.y)*.898,1.618);
     obj.scale.setScalar(size*1.092)
    }
   });
   if(over)endFilm();
   return true
 }
 function point(e){
   const r=canvas.getBoundingClientRect();
   return [e.clientX-r.left,e.clientY-r.top]
 }
 function pointer(type,e){
   if(!cfg)return false;
   if(film)return true;
   if(optics.point(type,e)){press=null;grasp=null;repaint=true;return true}
   if(!layout)return true;
   const [x,y]=point(e),{W,centres,toolsY,lane,unit,centreY,zoom,top}=layout;
   const index=()=>cfg.done||cfg.blind||detail?-1:centres.findIndex((a,j)=>!cfg.blocked.includes(j)&&Math.abs(y-toolsY)<Math.max(22,lane*.5)&&Math.abs(x-a.cx)<Math.max(23,a.size*unit*.598));
   if(type==='down'){
    if(press||e.isPrimary===false||e.button>0)return true;
    const j=index();
    if(j<0&&(y>toolsY-lane*.46||x>W||y<top-12))return true;
    canvas.setPointerCapture(e.pointerId);
    press={j,x,y,fromX:x,fromY:y,startYaw:turn,startPitch:tilt,pointer:e.pointerId};
   }else if(type==='move'&&!press){
     canvas.style.cursor=cfg.work?.aim&&onSite(x,y)?'pointer':index()>=0?'grab':y<toolsY-lane*.5?'move':'';
   }else if(press&&e.pointerId===press.pointer){
    const dx=x-press.fromX,dy=y-press.fromY;
    if(type==='move'){
     press.moved||=Math.hypot(dx,dy)>7;press.x=x;press.y=y;
     if(press.j<0){
      rotate(press.startYaw+dx*.008,press.startPitch+dy*.008)
     }else if(press.moved)overlay.classList.add('careDragging');
     repaint=true
    }else{
     const {j,moved}=press;press=null;repaint=true;
     overlay.classList.remove('careDragging');
     if(cfg.work?.aim&&type==='up'&&!moved&&['lift','open'].includes(cfg.work.aim)){
       fire(cfg.id+(onSite(x,y)?':touch':':off'));return true
     }
     if(j>=0&&type==='up'&&!cfg.done&&!cfg.blind&&
       (moved?Math.abs(x-W/2)<zoom*unit*1.728&&Math.abs(y-centreY)<zoom*unit*.98:index()===j))
       fire(cfg.id+':'+j)
    }
   }
   return true
 }
 function rotate(yaw,pitch){
   if(optics.enabled)return optics.move(yaw,pitch);
   const side=isHeel(cfg.data.subject);
   const foot=['sole','coldFoot'].includes(cfg.data.subject);
   turn=side?clamp(yaw,detail?-.16:-.281,detail?.54:.42):foot?clamp(yaw,-.45,.43):clamp(yaw,-.79,.79);
   tilt=side?clamp(pitch,-.08,.12):foot?clamp(pitch,-.225,.25):clamp(pitch,-.368,.513)
 }
 function adjust(which){
   if(which&&typeof which==='object'){
     if(which.inside)return onSite(...which.inside);
     grasp=which.pick?which:null;repaint=true;
     return
   }
   if(which==='sweep'&&(cfg?.done||cfg?.work)){if(optics.enabled)optics.reset();t0=-1;startFilm()}
   if(which==='skipShot'&&film){t0=0;endFilm();repaint=true}
   if(which==='detail'&&!cfg.done&&!cfg.blind)setLens(!detail);
   if(which==='home'&&!optics.enabled){tilt=turn=0;setLens(false)}
   if(which==='left'||which==='right')rotate(turn+(which==='left'?-.32:.32),tilt);
   repaint=true
 }
 return {get active(){return !!cfg},get moving(){return !!(t0||lensStart||optics.moving||press)},exit,enter,frame,pointer,adjust,wheel:optics.wheel,scene,camera}
}
