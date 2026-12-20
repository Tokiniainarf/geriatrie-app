// Les minutes mentionnées sont celles de la vignette. Le second plan
// montre le passage debout avec aide après le temps de repos au lit.
import {createGlove} from './glove.js';
import {smooth} from './round-worktop.js';
import {transfer} from './gait.js';
const {sin,cos,max,min,PI}=Math;
const change=2.68,stand=4.83,third=6.57,sit=7.94;
export function readingAt(data,t){
 const [first,second,last]=data.series;
 if(t<change)return ['Au lit · après 5 min',t<1.09?null:first];
 if(t<stand)return ['Lever accompagné',null];
 if(t<third||!last)return ['Debout · 1 min',second,t>5.33?data.symptom:null];
 if(t<sit)return ['Debout · 3 min',last];
 return ['Retour au fauteuil',null]
}
export function bpTransfer(data,t){
 if(data.role!=='brassard')return null;
 const seated=data.series.length===3&&t>=sit;
 return transfer(seated?3-(t-sit)*2:(t-change)*1.46)
}
export function pressureView(deps,main){
 const {T,group,box,batch,chair,contact,bedSet,instruments}=deps;
 const base=group(main);
 const support=group(base,.593,1.505,1.635);
 box(support,0xd1e8e9,0,0,0,.499,.231,1.269,.114);
 box(support,0xf5fbf6,0,.066,.006,.498,.142,1.266,.071);
 box(support,0x83b9bd,0,-.013,0,.506,.014,1.27,.006);
 support.rotation.y=.126;batch(support);
 const cuff=instruments.children[2].clone(true);cuff.visible=true;base.add(cuff);
 const hand=createGlove(deps,base,true);
 const v=new T.Vector3(),center=new T.Vector3();
 function frame(person,camera,t,data,nurse,shadow){
   const {sleeves,shoulders,arms,root,body,head,legs}=person;
   const taking=data.role==='brassard';
   const rest=taking&&t<change;
   const final=taking&&!rest&&!!data.series[2]&&t>=sit;
   const faint=taking?data.symptom?smooth((t-5.22)/.53):0:data.answered?1-smooth(t/2):1;
   const safe=rest?0:taking?min(smooth((t-4.12)/.65),final?1-smooth((t-sit)/.39):1):data.answered?1-smooth(t/.53):1;
   hand.hide();support.visible=rest;
   if(taking){
     bedSet.visible=rest;
     nurse.root.visible=shadow.visible=chair.visible=contact.visible=!rest;
     for(const leg of legs)leg.thigh.visible=true
   }
   if(rest){
     // Le bras est dénudé et au repos, sans compression par la manche.
     root.position.set(0,1.703,1.69);root.rotation.set(-PI/2,0,0,'YXZ');
     body.rotation.set(-.04,0,0);head.rotation.set(.04,.137,0);
     arms.forEach((a,i)=>a.rotation.set(1.622,i?.181:-.168,0));
     shoulders[1].rotation.set(-.057,0,.088);
     legs.forEach(({thigh,knee,side})=>{
       thigh.position.y=0;thigh.rotation.set(-.055,0,.057*side);knee.rotation.x=.148
     })
   }else if(safe>.001){
     // Le même bras est soutenu lors des mesures en position debout.
     shoulders[1].rotation.x+=(-.497-shoulders[1].rotation.x)*safe;
     shoulders[1].rotation.z+=(.179-shoulders[1].rotation.z)*safe;
     arms[1].rotation.x+=(.395-arms[1].rotation.x)*safe;
     arms[1].rotation.y+=(-.132-arms[1].rotation.y)*safe;
     nurse.head.rotation.y=-.246+.035*sin(t*4);
   }
   if(faint){
     head.rotation.z+=.155*faint;head.rotation.x+=.094*faint;
     person.eyelids.forEach(e=>e.scale.y*=1-.701*faint);
     person.lips.forEach((v,j)=>v.position.y-=.078*((j-4)/4)**2*faint);
     person.express();
     person.brows.forEach((b,j)=>b.rotation.z-=(j?1:-1)*.178*faint);
     if(taking){
        person.openLip.visible=true;
        person.openLip.scale.y=.024+.017*sin(17*t)*faint
     }
   }
   sleeves[1].scale.y=.381;sleeves[1].position.y=.045;
   const shoulder=shoulders[1];
   cuff.position.copy(shoulder.localToWorld(v.set(.041,-.212,.009)));
   shoulder.getWorldQuaternion(cuff.quaternion);cuff.rotateZ(.19);
   const reading=rest?t:t-(t>=third-.66?third:stand)+1.09;
   const inflate=+taking*smooth((reading-.43)/.28)*(1-smooth((reading-.74)/.38));
   cuff.scale.set(1+.061*inflate,1,1+.061*inflate);
   const span=2*Math.tan(camera.fov*PI/360);
   const ratio=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
   if(rest){
     const close=smooth(t/.51)*(1-smooth((t-1.11)/1));
     center.set(.184,1.689,1.074).lerp(cuff.position,.947*close);
     const d=max(2.545-1.596*close,(2.196-1.202*close)/ratio)/span;
     const a=.627-.36*close;
     camera.position.set(center.x+d*sin(a),center.y+d*cos(a),center.z+.147*d);
     camera.lookAt(center);camera.updateMatrixWorld();
     const release=1-smooth(t/.559)+smooth((t-.725)/.493);
     if(release<.991)hand.place(cuff.localToWorld(v.set(.026+.33*release,-.223*release,.137+.282*release)),{
       size:.213,point:1,grip:.03,anchor:'index',angle:.941,tilt:-.385,camera:camera.quaternion
     })
   }else if(taking){
     const q=smooth((t-4.217)/1.048)*(1-(data.symptom?0:smooth((t-7.129)/.97)));
     const centerY=1.463+.643*q;
     const d=max(4.01-1.44*q,(3.526-.95*q)/ratio)/span;
     const a=-.419+.613*q,h=.173-.094*q;
     center.set(.432,centerY,1.066);
     camera.position.set(center.x+d*sin(a)*cos(h),centerY+d*sin(h),center.z+d*cos(a)*cos(h));
     camera.lookAt(center);camera.updateMatrixWorld();
     if(safe>.015){
       const off=1-safe;
       hand.place(arms[1].localToWorld(v.set(.056+.566*off,-.055-.503*off,.263+.422*off)),{
        angle:.72,tilt:-1.044,grip:.854,size:.244,camera:camera.quaternion
       })
     }
   }
 }
 return {base,frame}
}
