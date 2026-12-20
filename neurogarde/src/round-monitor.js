import {smooth} from './round-worktop.js';
const {max,sin,cos,PI,exp}=Math;
// Affiche le saturomètre sur le vrai moniteur du lit. La courbe de pouls
// est synthétique et non diagnostique. Aucun ECG inventé pour le bloc.
export function monitorView({T,monitor,screenMap:g,screenTex}){
 const center=new T.Vector3(),start=new T.Vector3(),eye=new T.Vector3();
 let last=-1;
 const update=()=>{delete screenTex.map.userData.bytes;screenTex.map.needsUpdate=true};
 const paper='#081e32',green='#62efb1',blue='#71ddfe',sand='#ffdb87';
 function text(s,x,y,size,color='#fff',align='left'){
  g.font='bold '+size+'px Arial';g.fillStyle=color;
  g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)
 }
 function reset(){
  g.save();g.fillStyle=paper;g.fillRect(0,0,480,298);
  g.lineWidth=7;g.strokeStyle='#729ab2';g.beginPath();g.arc(240,118,36,5.17,10.538);g.stroke();
  g.fillStyle='#729ab2';g.fillRect(237,70,7,48);
  text('Veille',240,214,44,'#bfd9e7','center');g.restore();
  update();last=-1
 }
 function show(t,[fc,sys,dia,o2,map]){
  const frame=Math.floor(15*t);if(frame===last)return;last=frame;
  g.save();g.fillStyle=paper;g.fillRect(0,0,480,298);
  text('Pouls /min',22,29,25,green);
  text('SpO₂ %',453,29,25,blue,'right');
  text(fc,21,86,84,green);text(o2,458,86,84,blue,'right');
  // Une crête de l’onde de pouls par battement, sur 3 secondes.
  g.beginPath();g.moveTo(20,176);g.strokeStyle=green;g.lineWidth=4;
  for(let i=0;i<221;i++){
   const k=((3*(i/220-1)+t)*fc/60+1200)%1;
   const f=exp(-((k-.237)**2)*(k<.237?112:20))+.263*exp(-((k-.561)**2)*83);
   g.lineTo(20+i*2,176-f*40)
  }
  g.stroke();g.fillStyle='#21455e';g.fillRect(15,192,450,3);
  text('PA',22,229,32,sand);text('mmHg',21,265,24,sand);
  text(sys+'/'+dia,133,251,68,sand);
  if(map){text('PAM',455,220,22,sand,'right');text(map,455,263,51,sand,'right')}
  g.restore();update()
 }
 // Relevés déjà effectués à deux instants du cas. Les secondes de l'animation
 // ne sont ni l'intervalle de suivi ni un délai d'action de la naloxone.
 function ventilation(t,values){
  const n=t>=1.94?1:0;
  if(last===n)return;
  last=n;g.save();g.fillStyle=paper;g.fillRect(0,0,480,298);
  text('Respiration spontanée',240,33,34,'#eaf6ff','center');
  text('FR /min',271,92,28,'#b2d8e9','center');text('SpO₂ %',404,92,28,blue,'center');
  for(let i=0;i<2;i++){
   const h=i?242:152;
   if(i>n)continue;
   if(i){g.fillStyle='#15364b';g.fillRect(0,197,480,94)}
   text(i?'Contrôle':'Alerte',24,h,35,i?green:sand);
   text(values[i][0],271,h,59,i?green:sand,'center');text(values[i][1],404,h,58,blue,'center')
  }
  g.restore();update()
 }
 function frame(camera,t,numbers,breaths){
  const u=smooth(t/1.53);
  const a=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
  const span=2*Math.tan(camera.fov*PI/360);
  const d=max(1.263,1.654/a)/span;
  monitor.localToWorld(center.set(0,.655,.19));
  const yaw=.224+.286*u,el=.157-.129*u;
  eye.set(sin(yaw)*cos(el),sin(el),cos(yaw)*cos(el)).multiplyScalar(d).add(center);
  start.set(-.42,2.117,.433).lerp(center,u);
  camera.position.lerp(eye,u);
  camera.lookAt(start);camera.updateMatrixWorld();
  if(breaths)ventilation(t,breaths);else show(t,numbers)
 }
 return {reset,frame}
}
