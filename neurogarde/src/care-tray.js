import {careModels} from './care-models.js';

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
 const library=careModels(deps),models=new Map(),items=new Map();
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
 const clamp=T.MathUtils.clamp;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function findModel(subject){
   if(!models.has(subject)){
     const root=group(scene),show=library.patient(root,subject);
     const under=shade(root,.021,-.11,-.54,4.07,1.94,.39,true);
     models.set(subject,{root,show,under});
   }
   return models.get(subject)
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
   cfg=null;press=null;layout=null;repaint=false;
   hero.root.visible=false;gadgets.forEach(x=>x.visible=false);
   overlay.classList.remove('careDragging');
   overlay.style.removeProperty('--bench-width');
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
   t0=cfg.done&&keep?performance.now():0;
   repaint=true
 }
 function bounds(){
   const w=canvas.clientWidth,H=canvas.clientHeight,drawer=document.getElementById('drawer');
   if(!w||!H)return;
   const W=w-(innerWidth>850&&w>=innerWidth-5?drawer.offsetWidth+16:0);
   const area=Math.min(W,935);
   overlay.style.setProperty('--bench-width',W+'px');
   const dock=overlay.querySelector('.careDock');
   const top=(document.getElementById('room').offsetHeight||35)+12;
   const bottom=cfg.blind||cfg.ok?10:(dock?.offsetHeight||54)+14;
   const h=Math.max(68,H-top-bottom);
   const onlySubject=cfg.blind||cfg.ok;
   const unit=Math.min(area/4.08,h/(onlySubject?1.98:2.96),228);
   const lane=onlySubject?0:Math.min(.369*h,1.17*unit);
   const centreY=top+(h-lane)*.5,toolsY=top+h-lane*.485;
   camera.aspect=W/H;camera.fov=360/Math.PI*Math.atan(H/(2*unit*depth));
   camera.setViewOffset(W,H,0,0,w,H);
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   const worldY=y=>(H*.5-y)/unit;
   base.scale.set((w*2.2)/unit,1.24*H/unit,1);
   const railH=bottom+lane+18;
   rail.scale.set((w*2.2)/unit,railH/unit,1);
   rail.position.y=worldY(H-railH*.5+11);
   const heel=['heelRed','heelBlister','eschar'].includes(cfg.data.subject);
   const sacrum=cfg.data.subject==='sacral'&&cfg.ok;
   const zoom=Math.min(area/(3.8*unit),(h-lane)/((heel?2.16:sacrum?2.46:1.905)*unit),1.25);
   const y=worldY(centreY)-(heel?.063:0)*zoom;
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
   layout={centres,centreY,toolsY,W,H,lane,worldY,y,unit,zoom,top,area};
   return true
 }
 function frame(now,changed,webgl){
   if(!cfg||!repaint&&!changed&&!t0)return false;
   if(!repaint&&!changed&&now-last<(webgl?26:59))return false;
   if((!layout||changed)&&!bounds())return false;
   last=now;repaint=false;
   const {y,centres,unit,W,worldY}=layout;
   const elapsed=t0&&!reduced.matches?Math.max(0,now-t0):1200;
   // Temps d’animation visuelle uniquement. Aucune échéance médicale.
   const fraction=ease((elapsed-152)/597),over=elapsed>=1000;
   if(over)t0=0;
   const action=cfg.ok?cfg.data.options[0].model:'';
   hero.root.rotation.set(tilt,turn,0);
   hero.show(cfg.ok?fraction:0,action);
   gadgets.forEach((obj,j)=>{
    const {x,y:py,size}=centres[j],chosen=cfg.done&&cfg.chosen===j;
    const blocked=cfg.blocked.includes(j);
    const dragging=press?.j===j&&press.moved;
    const phase=chosen&&!over&&!reduced.matches?Math.sin(Math.PI*ease(elapsed/(cfg.ok?963:551))):0;
    const lift=phase*(cfg.ok?.91:.28);
    obj.visible=!cfg.ok||chosen&&elapsed<730;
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
   return true
 }
 function point(e){
   const r=canvas.getBoundingClientRect();
   return [e.clientX-r.left,e.clientY-r.top]
 }
 function pointer(type,e){
   if(!cfg)return false;
   if(!layout)return true;
   const [x,y]=point(e),{W,centres,toolsY,lane,unit,centreY,zoom,top}=layout;
   const index=()=>cfg.done||cfg.blind?-1:centres.findIndex((a,j)=>!cfg.blocked.includes(j)&&Math.abs(y-toolsY)<Math.max(22,lane*.5)&&Math.abs(x-a.cx)<Math.max(23,a.size*unit*.598));
   if(type==='down'){
    if(press||e.isPrimary===false||e.button>0)return true;
    const j=index();
    if(j<0&&(y>toolsY-lane*.46||x>W||y<top-12))return true;
    canvas.setPointerCapture(e.pointerId);
    press={j,x,y,fromX:x,fromY:y,startYaw:turn,startPitch:tilt,pointer:e.pointerId};
   }else if(type==='move'&&!press){
     canvas.style.cursor=index()>=0?'grab':y<toolsY-lane*.5?'move':'';
   }else if(press&&e.pointerId===press.pointer){
    const dx=x-press.fromX,dy=y-press.fromY;
    if(type==='move'){
     press.moved||=Math.hypot(dx,dy)>7;press.x=x;press.y=y;
     if(press.j<0){
      turn=clamp(press.startYaw+dx*.008,-.79,.79);tilt=clamp(press.startPitch+dy*.008,-.368,.513)
     }else if(press.moved)overlay.classList.add('careDragging');
     repaint=true
    }else{
     const {j,moved}=press;press=null;repaint=true;
     overlay.classList.remove('careDragging');
     if(j>=0&&type==='up'&&!cfg.done&&!cfg.blind&&
       (moved?Math.abs(x-W/2)<zoom*unit*1.728&&Math.abs(y-centreY)<zoom*unit*.98:index()===j))
       fire(cfg.id+':'+j)
    }
   }
   return true
 }
 function adjust(which){
   if(which==='sweep'&&cfg?.done)t0=performance.now();
   if(which==='home'){tilt=turn=0}
   if(which==='left'||which==='right')turn=clamp(turn+(which==='left'?-.32:.32),-.79,.79);
   repaint=true
 }
 return {get active(){return !!cfg},exit,enter,frame,pointer,adjust,scene,camera}
}
