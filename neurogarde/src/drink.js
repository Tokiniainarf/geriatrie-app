// Une seule observation de prise de boisson, dans le cas où elle est sûre.
// Le cas de dysphagie ne crée jamais ce mouvement.
import * as T from 'three';
const v=(...p)=>new T.Vector3(...p);
const step=T.MathUtils.smoothstep;
const point=v(),goal=v(),bend=v(),handAxis=v(),elbow=v(),axis=v();
const align=new T.Quaternion(),rotate=new T.Quaternion();
export function reach(pt,grip,progress,joint=1,armrest=false){
 if(progress<.001)return;
 const shoulder=pt.shoulders[joint],arm=pt.arms[joint],wrist=pt.wrists[joint];
 // Deux segments de longueur constante. Le coude descend et s'écarte au
 // lieu d'allonger l'avant-bras pour atteindre un objet encore éloigné.
 goal.copy(grip);pt.body.worldToLocal(goal);goal.sub(shoulder.position);
 const a=arm.position.length();
 handAxis.set(0,0,.477).applyQuaternion(wrist.quaternion).add(wrist.position);
 const b=handAxis.length(),d=T.MathUtils.clamp(goal.length(),Math.abs(a-b)+.02,a+b-.006);
 axis.copy(goal).normalize();goal.copy(axis).multiplyScalar(d);
 const x=(d*d+a*a-b*b)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x));
 if(armrest)bend.set((joint?1:-1)*.172,-.684,-1);else bend.set(.42,-1,.16);
 bend.addScaledVector(axis,-bend.dot(axis)).normalize();
 elbow.copy(axis).multiplyScalar(x).addScaledVector(bend,y);
 align.setFromUnitVectors(point.copy(arm.position).normalize(),bend.copy(elbow).normalize());
 rotate.copy(align).invert();
 handAxis.normalize();
 const relative=goal.sub(elbow).applyQuaternion(rotate).normalize();
 rotate.setFromUnitVectors(handAxis,relative);
 shoulder.quaternion.slerp(align,progress);arm.quaternion.slerp(rotate,progress);
 if(armrest){
  wrist.getWorldQuaternion(rotate);rotate.invert();
  pt.hands[joint].quaternion.slerp(rotate,progress)
 }
}
export function cupMotion(water,pt,time,stage,active,done,slow){
 const t=slow?12:time;
 const early=!done&&stage<3;
 const changing=active&&stage===3&&!slow;
 const slide=early?0:step(t,.12,1.07);
 const lift=changing?step(t,1.64,2.77)-step(t,3.98,5.08):0;
 const tip=changing?step(t,2.75,3.53)-step(t,3.76,4.14):0;
 const amount=early?1:changing?1-step(t,3,3.98)*(80/150):70/150;
 const {liquid,level}=water.userData;
 liquid.scale.y=amount;liquid.position.y=.018+.166*amount;
 level.scale.y=amount;level.position.y=.033+.15*amount;
 water.position.set(1.21-.776*slide,1.544+.021*Math.sin(slide*Math.PI),1.58-.467*slide);
 water.rotation.set(-.801*tip,.03,-.08*lift);
 if(!changing)return;
 const hold=step(t,1.08,1.66)-step(t,5.14,5.61);
 pt.head.rotation.x=.182-.274*tip;
 pt.head.rotation.y=.185*lift;
 if(t>2.54&&t<4.02){pt.openLip.visible=true;pt.openLip.scale.y=.035}
 if(lift>0){
   const rim=v(-.039,.365,-.157).applyQuaternion(water.quaternion);
   const lips=pt.face.localToWorld(v(0,-.294,.456));
   water.position.lerp(lips.sub(rim),lift);
   water.position.y+=Math.sin(Math.PI*lift)*.091
 }
 reach(pt,water.localToWorld(v(.196,.177,.02)),hold)
}
