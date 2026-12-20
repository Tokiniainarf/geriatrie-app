// Timed Up and Go de Marcel. Le temps appartient à la vignette clinique.
// Ni la fréquence d'images ni l'attente de l'étudiant ne changent le résultat.
import {meter,strides,transfer} from './gait.js';
const {sin,cos,PI,max,min,atan2,acos,hypot,sqrt}=Math;
const unit=v=>max(0,min(1,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
export const timed={metres:3,seconds:21,start:.46,speed:2,finish:1.04};
export const duration=1000*(timed.start+timed.seconds/timed.speed+timed.finish);
export const clockAt=s=>max(0,min(timed.seconds,(s-timed.start)*timed.speed));
const half=PI/2,length=meter*timed.metres;
export const start=-length/2,end=length/2,lane=1.12;
const clear=.508,ankle=.179,side=.178;
const a=.578,b=.49,arm=1.164;
const stop=[3.04,8.17,8.85,11.72,16.43,18.79,19.43];
export function phaseAt(t){
 return t<=0?'Départ assis':t<stop[0]?'Lever':t<stop[1]?'Aller':t<stop[2]?'Au repère':
  t<stop[3]?'Demi-tour':t<stop[4]?'Retour':t<stop[5]?'Demi-tour au fauteuil':t<21?'Installation':'Assis'
}
export function local(x,z,yaw,across,forward){
 return {x:x+across*cos(yaw)+forward*sin(yaw),z:z-across*sin(yaw)+forward*cos(yaw)}
}
const shoe=(x,yaw,i,lift=0,pitch=0,radius=side)=>({
 ...local(x,lane,yaw,(i*2-1)*radius,0),yaw,lift,pitch
});
const standing=(x,yaw,phase)=>({
 x,yaw,z:lane,hip:1.233,wave:0,turn:0,body:.053,seat:0,phase,
 feet:[shoe(x,yaw,0),shoe(x,yaw,1)]
});
function rise(u){
 const m=transfer(3*u),s=standing(start,half,u);
 s.hip=m.y;
 s.x+=m.z-1.156;
 s.seat=1-m.rise;s.body=m.body+.035*m.settle;
 return s
}
function straight(u,back){
 const sign=back?-1:1,span=back?length-clear:length;
 const p=strides('frail',u,span,12);
 const x=(back?end:start)+sign*p.step;
 const s=standing(x,sign*half,p.t);
 s.hip=p.hip-.006;
 s.wave=p.wave;
 s.z-=sign*.034*p.wave;
 s.feet=p.legs.map((l,i)=>shoe(x+sign*l.dz,s.yaw,i,l.lift,l.pitch));
 return s
}
// Quatre paires de petits pas. Le pied du côté du virage s'ouvre en
// premier. L'autre le rejoint sans pivoter sur sa semelle en appui.
function turn(u,back){
 const startYaw=back?-half:half,delta=back?PI:-PI;
 const phase=u*8,k=min(7,Math.floor(phase)),swing=unit((phase-k-.05)/.9);
 const pair=Math.floor(k/2),lead=back?1:0;
 const t=ease(swing),wave=sin(PI*swing)**2;
 const heading=f=>startYaw+f*delta;
 const pivot=back?start+clear:end;
 const state=standing(pivot,heading(u),phase);
 state.turn=sin(u*PI)*(back?1:-1);
 state.hip-=.027*wave;
 state.feet=state.feet.map((_,i)=>{
   const open=+(i===lead);
   const moving=open!==k%2;
   const f=(pair+(moving?t:open))/4;
   return shoe(pivot,heading(f),i,moving?.098*wave:0,0,side+.067*sin(PI*f))
 });
 state.wave=(k%2===lead?1:-1)*wave;
 const shift=local(pivot,lane,state.yaw,.071*state.wave,0);
 state.x=shift.x;state.z=shift.z;
 return state
}
function approach(u){
 const state=standing(start+clear*(1-ease(u)),half,u*2);
 state.feet=state.feet.map((_,i)=>{
  const t=unit(u*2-i);
  return shoe(start+clear*(1-ease(t)),half,i,.078*sin(t*PI)**2)
 });
 return state
}
function solve(state){
 for(const [j,l] of state.feet.entries()){
   const x=l.x-state.x,z=l.z-state.z;
   l.lateral=x*cos(state.yaw)-z*sin(state.yaw)-(2*j-1)*side;
   l.dz=x*sin(state.yaw)+z*cos(state.yaw);
   state.hip=min(state.hip,ankle+l.lift+sqrt((a+b-.005)**2-l.lateral**2-l.dz**2))
 }
 for(const l of state.feet){
   const fall=state.hip-ankle-l.lift;
   const down=hypot(l.lateral,fall);
   l.roll=atan2(l.lateral,fall);
   l.knee=acos(max(-1,min(1,(down*down+l.dz*l.dz-a*a-b*b)/(2*a*b))));
   l.thigh=-atan2(l.dz,down)-atan2(b*sin(l.knee),a+b*cos(l.knee));
 }
 return state
}
function cane(state,turning,back){
 // La pointe accompagne le pied opposé pendant le trajet. Au demi-tour,
 // elle se déplace avec le pas du côté extérieur à la jambe d'appui.
 const foot=state.feet[turning?(back?1:0):1];
 const at=turning?local(back?start+clear:end,lane,foot.yaw,-.665,.116):
   local(foot.x,foot.z,foot.yaw,-.665-side,.116);
 const grip=local(state.x,state.z,state.yaw,-.615,.178+.31*state.seat);
 const lift=.689*foot.lift;
 const height=lift+sqrt(arm**2-(at.x-grip.x)**2-(at.z-grip.z)**2);
 return {tip:{...at,y:lift},grip:{...grip,y:height}}
}
export function timedPose(time){
 const t=min(21,max(0,time));
 const [riseEnd,there,turning,returning,near,sit,ready]=stop;
 const state=t<riseEnd?rise(t/riseEnd):
  t<there?straight((t-riseEnd)/(there-riseEnd),false):
  t<turning?standing(end,half,0):
  t<returning?turn((t-turning)/(returning-turning),false):
  t<near?straight((t-returning)/(near-returning),true):
  t<sit?turn((t-near)/(sit-near),true):
  t<ready?approach((t-sit)/(ready-sit)):
  rise((21-t)/(21-ready));
 state.cane=cane(state,t>=turning&&t<returning||t>=near&&t<sit,t>=near);
 state.guarding=t<=riseEnd||t>=ready;
 return solve(state)
}
