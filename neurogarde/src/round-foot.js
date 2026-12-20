// Les pieds de Léon sont ceux de la chambre. Dans le fauteuil incliné,
// le talon regarde l'observateur. Aucun retournement gauche/droite à l'écran.
import {anatomicalFoot,addFinding} from './foot-model.js';
import {smooth} from './round-worktop.js';
import {walker} from './round-walker.js';
const {sin,PI}=Math;
const scrubs=0x456783,cloth=0xe6f4f4;
function leg(deps,p,skin,x,right){
 const {group,cyl}=deps;
 const ankle=group(p,x,0,0);
 ankle.rotation.x=-PI/2;
 const foot=anatomicalFoot(ankle,skin,true,right);
 // Bas du pantalon relevé, le raccord reste à l’intérieur du revers.
 cyl(ankle,scrubs,right?-.084:.084,3.737,.082,.704,2.073,.707);
 cyl(ankle,0x597c98,right?-.084:.084,2.782,.082,.745,.221,.735);
 cyl(ankle,0x7393ad,right?-.084:.084,2.721,.082,.744,.021);
 return foot
}
function bed({deps,deck}){
 const {box,group,batch,shade,cyl}=deps;
 const room=group(deck);
 box(room,0xb5dcd9,0,0,-5.371,27,17,.4);
 box(room,0x71879e,0,.222,-4.891,4.608,1.596,1.787,.443);
 // Un rouleau soutient les mollets, les talons restent visibles.
 cyl(room,0xe2ecee,0,-.669,-1.69,.303,3.682).rotation.z=PI/2;
 for(const i of [-1,1])cyl(room,0x709aab,i*1.711,-.669,-1.69,.314,.099).rotation.z=PI/2;
 box(room,0xa0babd,0,-1.487,-1.562,9.3,.51,8,.16);
 box(room,cloth,0,-1.001,-1.651,9.2,.624,7.806,.191);
 box(room,0x80b5b4,0,-.771,-1.443,5.845,.173,5.65,.078);
 for(let i=0;i<2;i++)box(room,0xeafeff,0,-.681,1.176-.058*i,5.783,.01,.023);
 batch(room);
 for(const side of [-1,1])shade(deck,side*.742,-.678,-.566,1.912,3.661,.52)
}
// La lampe suit la plante depuis le talon et éclaire ensuite les orteils.
// Le faisceau change de direction, le membre du patient reste immobile.
function inspection({deps,deck,look,vec,hands}){
 const {T,box,cyl,group,batch}=deps;
 bed({deck,deps});
 const pen=group(deck),body=group(pen);
 body.rotation.x=PI/2;
 cyl(body,0x1e6d7f,0,.512,0,.092,.886);
 cyl(body,0x234562,0,.076,0,.127,.144,.139);
 cyl(body,0xd1dde4,0,.005,0,.132,.025);
 cyl(body,0xfffdcc,0,-.013,0,.099,.022);
 cyl(body,0x235978,0,.931,0,.096,.073);
 for(let i=0;i<4;i++)cyl(body,0x54aeb7,0,.571+i*.043,0,.093,.017);
 box(body,0x8bcbd5,0,.325,-.087,.092,.107,.041,.018);
 batch(body);
 const spot=new T.SpotLight(0xfff0cf,1.087,2.94,.449,.9,1.86);
 spot.position.set(0,0,-.071);pen.add(spot);
 const target=group(deck),world=new T.Vector3();spot.target=target;
 let initialized=false;
 return function(camera,t,d,pt){
  if(!initialized){
    leg(deps,deck,pt.skin,-.77,true);
    leg(deps,deck,pt.skin,.77,false);
    initialized=true
  }
  const time=(a,b)=>smooth((t-a)/(b-a));
  const first=time(.55,1.85),across=time(2.15,3.244),last=time(3.43,4.562);
  const approach=time(.02,.616),out=time(4.671,5.42);
  const x=-.787+1.565*across;
  const y=-.176+1.683*first-1.621*last;
  const close=approach-out;
  look(camera,(x+.131)*close,.739+close*(y-.74)*.615,.539,3.379-1.139*close,3.31-1.145*close,.121*x*close,.027+.416*close*first*(1-last));
  const off=1-close;
  target.position.set(x,y,.62);
  pen.position.set(x+.389+1.25*off,y-.282-off,1.189+.041*sin(3*t));
  pen.lookAt(deck.localToWorld(vec(x,y,.621)).multiplyScalar(-1).addScaledVector(pen.getWorldPosition(world),2));
  pen.visible=close>.004;
  if(!pen.visible)hands.right.hide();
  else hands.right.place(pen.localToWorld(vec(0,-.081,.343)),{angle:.853,tilt:-.612,roll:.34,grip:.91,size:.706,camera:camera.quaternion})
 }
}
function planimetry(set){
 const {deck,deps,look,label}=set;
 const {group,box,batch}=deps;
 const panel=group(deck);
 box(panel,0xd6e8ed,0,.703,-.649,19,10,.09);
 // Les deux relevés du pied droit ont le même grossissement. Les plaques
 // distinguent les deux dates, même si les couleurs ne sont pas perçues.
 function dated(skin,follow){
  const shot=group(panel);
  const ankle=group(shot,.026,0,0);
  ankle.rotation.x=-PI/2;
  const surface=anatomicalFoot(ankle,skin,false,true);
  addFinding(surface,follow?'plantarControl':'plantarBaseline');
  const sky=group(shot);

  box(sky,0xd4e8ec,0,.104,.836,1.151,.628,.055,.021);
  box(sky,0x186c76,0,.381,.876,1.137,.034,.022,.009);
  label(sky,0,.179,.87,.943,.259,follow?'S4   1,6 cm²':'J0   2,0 cm²','#144c64','#d4e8ec',0);
  batch(sky);
  return shot
 }
 let first,last,divider;
 return (camera,t,d,pt)=>{
  if(!first){
   first=dated(pt.skin,false);
   last=dated(pt.skin,true);
   divider=group(panel);
   box(divider,0xf6fafb,0,.85,.904,.052,6,.092);
   box(divider,0x8eaabb,0,.85,.96,.012,6,.01);
  }
  const both=d.comparison;
  divider.visible=last.visible=!!both;
  first.position.x=both?-.588:0;
  last.position.x=.588;
  look(camera,0,1.022,.792,2.144,both?2.39:1.571,0,0)
 }
}
export const footViews={inspectionPied:inspection,plaiePied:planimetry,botte:walker,appuis:walker};
