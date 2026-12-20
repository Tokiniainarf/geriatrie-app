// Démonstration du Timed Up and Go, déclenchée par le choix du protocole.
// Les segments des jambes sont rigides. Chaque semelle pivote à la cheville.
import {gaitSpace} from './gait.js';
import {start,lane,timed,clockAt,timedPose} from './timed-gait.js';
import {reach} from './drink.js';
const {sin,cos,PI,max,min}=Math;
const unit=v=>max(0,min(1,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
export function timedRoom(deps){
 const {T,chair,group,box,cyl,pipe,shade,batch}=deps;
 const {main,escort,shadows,shadeBody}=gaitSpace(deps,timed.metres);
 const vec=(...a)=>new T.Vector3(...a);
 const stool=chair.clone(true);
 const floor=.017;
 stool.visible=true;stool.rotation.y=PI/2;stool.position.set(start-.596,floor,lane);main.add(stool);
 shade(main,start-.586,.023,lane,1.66,1.79,.65);
 // La canne reste dans la main droite. L'accompagnante est à gauche à
 // l'aller, du même côté du couloir au retour, sans tracter les bras.
 const handle=group(main),pole=group(main),tipShadow=shade(main,0,.022,0,.243,.223,.88);
 const dark=0x143457;
 cyl(pole,0x43788c,0,.591,0,.032,1.12);
 cyl(pole,0xb6dce1,0,.313,0,.034,.45);
 cyl(pole,dark,0,.536,0,.041,.067);
 cyl(pole,dark,0,.058,0,.053,.108,.069);
 cyl(pole,0xf3b24d,0,.096,0,.055,.036);
 cyl(pole,dark,0,1.104,0,.036,.088);
 pipe(handle,dark,[[0,-.074,0],[0,-.016,.031],[0,0,.104],[0,-.011,.164]],.041);
 box(handle,dark,0,0,-.033,.089,.079,.253,.03);
 batch(pole);batch(handle);
 const up=vec(0,1,0),temp=vec(),hand=vec(),goal=vec(),turn=new T.Quaternion(),foot=new T.Quaternion();
 const armrest=vec(start-.23,1.031+floor,lane-.69);
 const upright=timedPose(3.04);
 function applyLeg(leg,state,target){
   leg.thigh.position.y=0;
   leg.thigh.rotation.set(target.thigh,0,target.roll,'ZXY');
   leg.knee.rotation.set(target.knee,0,0);
   turn.setFromAxisAngle(up,target.yaw-state.yaw);
   foot.copy(leg.thigh.quaternion).multiply(leg.knee.quaternion).invert().multiply(turn);
   turn.setFromAxisAngle(temp.set(1,0,0),target.pitch);
   leg.shoe.quaternion.copy(foot.multiply(turn));
   temp.set(0,-.49,0).applyQuaternion(foot);
   leg.shoe.position.set(0,-.49,0).sub(temp)
 }
 function pose(model,state,j,t){
   const {root,body,head,legs,arms,shoulders}=model;
   const stay=j&&state.guarding;
   const x=j?-.888:0,z=j?-1.473:0;
   const {yaw,feet,wave}=state;
   root.rotation.set(0,yaw,0,'YXZ');
   root.position.set((stay?start:state.x)+x,(stay?1.233:state.hip)+floor,state.z+z);
   const swing=feet[0].dz-feet[1].dz;
   body.rotation.set(j?.054+state.seat*.073:state.body,stay?-.233*state.seat:.084*swing,.017*wave);
   head.rotation.set(j?.115:.077-.615*state.body,j?-.562*sin(yaw):.247*state.turn+.022*wave,-.016*wave);
   if(j)model.eyelids.forEach(e=>e.scale.y=1-.86*max(0,cos(t*2.35+.48))**126);
   shadeBody[j].position.set(root.position.x,.022,root.position.z);
   for(const [i,leg] of legs.entries()){
     const l=feet[i];
     applyLeg(leg,state,stay?upright.feet[i]:l);
     const shadow=shadows[j][i];
     shadow.position.set(l.x+x+.057*sin(l.yaw),.022,l.z+z+.057*cos(l.yaw));
     shadow.rotation.z=-l.yaw+PI/2;
     shadow.material.opacity=.8-2.6*l.lift;
     shoulders[i].rotation.set(.027+.641*(stay?0:l.dz),0,leg.side*.059);
     arms[i].rotation.set(1.167+min(0,.29*(stay?0:l.dz)),-.072*leg.side,0);
     if(j){
       const near=ease((1-leg.side*sin(yaw))*.5);
       shoulders[i].rotation.x-=.24*near;
       arms[i].rotation.x-=.861*near;
       arms[i].rotation.y+=.31*leg.side*near
     }
   }
   if(j)return;
   const {tip,grip}=state.cane;
   hand.set(grip.x,grip.y+floor,grip.z);
   pole.position.set(tip.x,tip.y+floor,tip.z);
   pole.quaternion.setFromUnitVectors(up,goal.copy(hand).sub(pole.position).normalize());
   tipShadow.position.set(tip.x,.024,tip.z);
   tipShadow.material.opacity=.95-5*tip.y;
   handle.position.copy(hand);handle.rotation.y=yaw;
   hand.y+=.035;
   reach(model,hand,1,0,true);
   const touch=ease((state.seat-.16)/.43);
   reach(model,armrest,touch,1,true);
   // Les paumes suivent la direction de la poignée et de l'accoudoir.
   turn.setFromAxisAngle(up,yaw);
   model.hands[0].quaternion.multiply(turn);
   turn.setFromAxisAngle(up,PI/2*touch);
   model.hands[1].quaternion.multiply(turn)
 }
 function frame(person,camera,elapsed,still){
   const t=still?timed.seconds:clockAt(elapsed);
   const state=timedPose(t);
   pose(person,state,0,t);
   pose(escort,state,1,t);
   const there=ease((t-4)/5.61),back=ease((t-12.14)/6.94);
   const span=2*Math.tan(camera.fov*PI/360);
   const aspect=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
   const e=.216+.166*state.turn**2+.089*state.seat;
   const a=.168-.473*there+.432*back;
   const d=max(4.427/span,4.52/(span*aspect));
   const x=state.x-.065+.116*sin(state.yaw);
   const y=1.469-.149*state.seat,z=.897;
   camera.position.set(x+d*sin(a)*cos(e),y+d*sin(e),z+d*cos(a)*cos(e));
   camera.lookAt(x,y,z);camera.updateMatrixWorld()
 }
 return {main,frame}
}
