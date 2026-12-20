// Gestes au lit de la personne. Pas de sondage ni d'acte invasif montré.
import {createWorktops} from './round-worktop.js';
import {mealViews} from './round-meals.js';
import {prescriptionTools} from './round-prescription.js';
import {calculationTools} from './round-calculations.js';
import {labTools} from './round-labs.js';
import {pharmacyTools} from './round-pharmacy.js';
import {decisionTools} from './round-decision-tools.js';
import {hipTools} from './round-hip.js';
import {femur} from './round-femur.js';
import {sleepTools} from './round-sleep-tools.js';
import {toxicityTools} from './round-toxicity-tools.js';
import {urgentViews} from './round-urgent.js';
import {acuteTools} from './round-acute-tools.js';
import {footViews} from './round-foot.js';
import {diabetesTools} from './round-diabetes-tools.js';
import {urinary,drainSet} from './round-drain.js';
import {createGlove} from './glove.js';
const {min,max,sin,cos,PI}=Math;
const unit=v=>max(0,min(1,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
const tools={...mealViews,...diabetesTools,...footViews,...acuteTools,...urgentViews,...toxicityTools,...sleepTools,...decisionTools,...pharmacyTools,...labTools,...calculationTools,...prescriptionTools,...hipTools,imagerie:femur};
export const physical=['lunettes','auditif',...urinary,'boites',...Object.keys(tools)];
function drugs({group,box,paint,plane,batch},root){
 const deck=group(root);
 const packs=[-1,1].map((s,i)=>{
  const box3d=group(deck);
  box(box3d,0xf2eee3,0,0,0,.937,.355,.293,.022);
  const a=paint(620,218,()=>{});
  const b=paint(620,188,()=>{});
  plane(box3d,a,0,0,.148,.902,.329);
  plane(box3d,b,0,.18,0,.91,.279).rotation.x=-PI/2;
  batch(box3d);
  return {box3d,front:a.map,top:b.map,s}
 });
 function label(tex,title,line,color){
  const c=tex.image,g=c.getContext('2d'),h=c.height;
  g.fillStyle='#fffcf2';g.fillRect(0,0,620,h);
  g.fillStyle=color;g.fillRect(0,0,620,26);
  g.font='800 61px Arial';g.fillStyle='#17334f';g.fillText(title,30,113,560);
  g.fillStyle=color;g.font='600 40px Arial';g.fillText(line,30,h-26,562);
  delete tex.userData.bytes;tex.needsUpdate=true
 }
 function prepare(rows){
  for(const [j,{front,top}] of packs.entries()){
   const [brand,source,dci,category]=rows[j];
   label(front,brand,source,j?'#306594':'#12665d');
   label(top,dci,category,'#09706e')
  }
 }
 return {deck,packs,prepare}
}
export function hearingAid({group,ball,pipe},parent){
 const hearing=group(parent,.549,-.057,-.034);
 // Contour d'oreille et tube fin, sans montrer de geste dans le conduit.
 const colour=0x126c79;
 pipe(hearing,colour,[[.008,-.064,-.048],[.008,.035,-.067],[0,.088,-.032],[0,.088,.019]],.027);
 ball(hearing,colour,.008,.01,-.056,.032,.078,.042);
 pipe(hearing,0x97e3dd,[[0,.087,.013],[.003,.078,.064],[.012,.025,.073],[.003,-.017,.035]],.01);
 ball(hearing,0x7ee0d2,.017,-.015,.035,.017,.024,.016);
 return hearing;
}
export function instrumentsOfVisit(deps,root){
 const {T,group,ball,cyl,pipe}=deps;
 const main=group(root),v=new T.Vector3(),vec=(...a)=>v.set(...a),quaternion=new T.Quaternion();
 const left=createGlove(deps,main,false,true),right=createGlove(deps,main,true,true);
 const hearing=hearingAid(deps,main);
 const medicine=drugs(deps,main);
 let drain;
 const pointer=createGlove(deps,main);
 const setup=createWorktops(deps,main,{left,right,pointer},tools);
 let data;
 function enter(spec){
   data=spec;main.visible=!!spec;setup.enter(data);left.hide();right.hide();pointer.hide();
   hearing.visible=spec?.role==='auditif';
   if(urinary.includes(spec?.role))drain??=drainSet(deps,main,pointer);
   if(drain)drain.enter(spec);
   medicine.deck.visible=spec?.role==='boites';
   if(medicine.deck.visible)medicine.prepare(spec.packs)
 }
 function frame(pt,camera,t){
   if(!data)return;
   const {role}=data;
   if(tools[role])return setup.frame(camera,t,data,pt);
   const sight=role==='lunettes',aid=role==='auditif';
   const span=2*Math.tan(camera.fov*PI/360);
   const ratio=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
   const move=ease(t/1.26),fit=ease((t-.468)/1.53);
   const clear=ease((t-1.947)/.99);
   function look(center,h,w,yaw,el){
    const d=max(h/span,w/(span*ratio));
    camera.position.set(center.x+d*sin(yaw)*cos(el),center.y+d*sin(el),center.z+d*cos(yaw)*cos(el));
    camera.lookAt(center);camera.updateMatrixWorld()
   }
   if(sight||aid){
    pt.head.rotation.set(.016,aid?-.396:0,0);
    const head=pt.face;
    head.getWorldQuaternion(quaternion);
    const point=head.localToWorld(vec(aid?.322:0,0,.039));
    const a=aid?.447+1.049*move:.45-.308*move;
    look(point,aid?2.16-1.25*move:2.28-.971*move,aid?1.034:1.55,a,.128);
    const hands=clear<.989;
    if(sight&&pt.glasses){
      pt.glasses.visible=true;
      pt.glasses.position.set(0,-.38*(1-fit)+.144*sin(PI*fit),.877*(1-fit));
      pt.glasses.rotation.x=-.271*(1-fit);
      for(const [i,hand] of [left,right].entries()){
       if(!hands){hand.hide();continue}
       const sign=i===0?-1:1;
       const contact=pt.glasses.localToWorld(vec(sign*(.354+.915*clear),-.031-.627*clear,.47+.41*clear));
       hand.place(contact,{size:.205,angle:sign*.783,grip:.89-.453*clear,tilt:-.289,camera:quaternion})
      }
    }else if(aid){
      const offset=1-fit;
      hearing.position.copy(head.localToWorld(vec(.549+.494*offset,-.057+.016*offset,-.034+.382*offset)));
      hearing.quaternion.copy(quaternion);
      hearing.scale.setScalar(.547);
      if(hands)right.place(hearing.localToWorld(vec(.038+1.03*clear,.032-.381*clear,-.032+.21*clear)),{size:.194,angle:.704,grip:.822-.49*clear,camera:camera.quaternion});
      else right.hide()
    }
   }else if(urinary.includes(role)){
    drain.frame(camera,t,data,look)
   }else if(role==='boites'){
    const {deck,packs}=medicine;
    deck.quaternion.copy(camera.quaternion);
    deck.position.copy(camera.position);
    deck.position.add(vec(0,0,-max(1.553,1.73/ratio)/span).applyQuaternion(camera.quaternion));
    for(const [j,{box3d,s}] of packs.entries()){
     const u=ease((t-.287-j*.397)/1.005);
     box3d.position.set(.079*s,(.283+.83*(1-ease(t/.644)))*s,.007);
     box3d.rotation.set((PI*.5-.093)*u+.069,.052*s,-.033*s);
     const target=box3d.localToWorld(vec(.461*s,0,.064));
     (j?right:left).place(target,{size:.243,grip:.911,angle:s*1.193,tilt:-.398,camera:camera.quaternion})
    }
   }
 }
 return {enter,frame};
}
