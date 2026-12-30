import {acoustique} from './acoustique.js';
import {smooth} from './round-worktop.js';
const {max,sin,cos,PI,exp}=Math;
// Affiche le saturomètre sur le vrai moniteur du lit. La courbe de pouls
// est synthétique et non diagnostique. Aucun ECG inventé pour le bloc.
export function monitorView({T,monitor,screenMap:g,screenTex,webgl=false}){
 const center=new T.Vector3(),start=new T.Vector3(),eye=new T.Vector3();
 let last=-1,painted='';
 const omega={value:0},instant={value:0};
 // La taille des chiffres est indépendante de la fréquence de la courbe.
 // En WebGL la texture 960 × 596 est transférée seulement si les mesures
 // changent. Les écrans de veille et de ventilation coupent le tracé.
 if(webgl){
  screenTex.customProgramCacheKey=()=> 'courbe-pouls-v1';
  screenTex.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{omega,instant});
   shader.fragmentShader='uniform float omega,instant;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(480.,298.);
     if(omega>0. && p.x>=20. && p.x<=460. && p.y>120. && p.y<182.){
       float k=fract(omega*(instant+3.*((p.x-20.)/440.-1.)));
       float d=k-.226, e=k-.538;
       float f=exp(-d*d*(k<.226?131.:19.))+.235*exp(-e*e*99.);
       float y=p.y-(173.-44.*f);
       float w=max(.75,.55*fwidth(y));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.165,.738,.991),1.-smoothstep(1.8-w,1.8+w,abs(y)));
     }`);
  };
  screenTex.needsUpdate=true
 }
 function inactive(){omega.value=0;painted=''}

 const update=()=>{delete screenTex.map.userData.bytes;screenTex.map.needsUpdate=true};
 const paper='#081e32',green='#62efb1',blue='#71ddfe',sand='#ffdb87';
 function text(s,x,y,size,color='#fff',align='left'){
  g.font='bold '+size+'px Arial';g.fillStyle=color;
  g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)
 }
 function reset(){
  inactive();
  g.save();g.fillStyle=paper;g.fillRect(0,0,480,298);
  g.lineWidth=7;g.strokeStyle='#729ab2';g.beginPath();g.arc(240,118,36,5.17,10.538);g.stroke();
  g.fillStyle='#729ab2';g.fillRect(237,70,7,48);
  text('Veille',240,214,44,'#bfd9e7','center');g.restore();
  update();last=-1
 }
 function show(t,[fc,sys,dia,o2,map]){
  const valid=n=>Number.isFinite(+n)&&+n>0;
  const values=[fc,sys,dia,o2,map].join('/');
  const frame=Math.floor(30*t);
  instant.value=t;omega.value=valid(fc)&&valid(o2)?fc/60:0;
  // Réserver le bip à la lecture volontaire du moniteur. Pas de cadence
  // fictive en veille, pendant la ventilation ou quand le tracé est arrêté.
  if(omega.value&&globalThis.document?.querySelector('#world')?.dataset.objets?.split(' ').includes('ecran'))
    acoustique.beat(monitor,t,omega.value);
  if(values===painted&&(webgl||frame===last))return;
  last=frame;painted=values;
  const reading=n=>valid(n)?String(n):'–';
  g.save();g.fillStyle='#061820';g.fillRect(0,0,480,298);
  g.fillStyle='#173340';g.fillRect(18,184,444,2);g.fillRect(264,14,2,99);
  text('FC',19,25,24,green);
  text('bpm',237,25,20,green,'right');
  text('SpO₂',286,25,24,blue);
  text('%',455,25,22,blue,'right');
  text(reading(fc),126,79,78,green,'center');
  text(reading(o2),373,79,78,blue,'center');
  if(valid(fc)&&valid(o2)){
    // Onde pléthysmographique schématique. Trois secondes, une crête par cycle.
    g.lineWidth=1;g.strokeStyle='#123645';
    for(let i=0;i<5;i++){g.beginPath();g.moveTo(20,124+i*13);g.lineTo(460,124+i*13);g.stroke()}
    if(!webgl){
     g.beginPath();g.lineWidth=3.6;g.strokeStyle=blue;g.lineJoin='round';
     for(let i=0;i<=440;i++){
       const k=((3*(i/440-1)+t)*fc/60+1200)%1;
       const f=exp(-((k-.226)**2)*(k<.226?131:19))+.235*exp(-((k-.538)**2)*99);
       g.lineTo(20+i,173-44*f)
     }
     g.stroke();
    }
  }
  text('TA',21,213,25,sand);
  text('mmHg',21,255,19,sand);
  text(reading(sys)+'/'+reading(dia),map?218:292,241,map?53:66,sand,'center');
  if(map){text('PAM',417,208,19,sand,'center');text(reading(map),417,251,40,sand,'center')}
  g.restore();update()
 }
 // Relevés déjà effectués à deux instants du cas. Les secondes de l'animation
 // ne sont ni l'intervalle de suivi ni un délai d'action de la naloxone.
 function ventilation(t,values){
  const n=t>=1.94?1:0;
  if(!painted&&last===n)return;
  inactive();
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
  const d=max(monitor.userData.centre?.83:1.263,(monitor.userData.centre?1.13:1.654)/a)/span;
  monitor.localToWorld(center.copy(monitor.userData.centre||center.set(0,.655,.19)));
  const yaw=.224+.286*u,el=.157-.129*u;
  eye.set(sin(yaw)*cos(el),sin(el),cos(yaw)*cos(el)).multiplyScalar(d).add(center);
  start.set(-.42,2.117,.433).lerp(center,u);
  camera.position.lerp(eye,u);
  camera.lookAt(start);camera.updateMatrixWorld();
  if(breaths)ventilation(t,breaths);else show(t,numbers)
 }
 return {reset,frame,pouls:show,invalidate(){last=-1;inactive()}}
}
