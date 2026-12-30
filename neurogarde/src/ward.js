import {sound} from './dialogues.js';
import {acoustique} from './acoustique.js';
import {service} from './chambre.js';
import {comparaison} from './indices.js';
const parts={};let decorService;
import {planPatient} from './modeles-tripo.js';
import {personnage,renderEquipe} from './equipe.js';
import {readyPatient,paint as renderPatient} from './patients.js';
import {anatomicalFoot,addFinding} from './foot-model.js';
import {renderBudget} from './render-budget.js';
import {visibleTime} from './screen-time.js';
import {createCareTray} from './care-tray.js';
import {tissueModel} from './tissue-model.js';
import {cupMotion} from './drink.js';
import {bedsideHands} from './exam-hands.js';
import {makeExamProps} from './exam-props.js';
import {createSculptor} from './portrait.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {createFallSet,createHomeInterior,thermalCover} from './fall-set.js';
let fallSet,homeInterior,scene=null;
import {createActivity} from './bedside-play.js';
import {poseSign} from './signs.js';
import {gaitSpace,gaitSeconds} from './gait.js';
import {hearingAid} from './round-tools.js';
import {monitorView} from './round-monitor.js';
import {createRoundScene} from './round-scene.js';
let track,walking=false,readTrack,roundScene,round,scope;
let activity,lastTrace=-1,film=null,cart;
import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
// The projected size of a face, a rail and a shirt button is very different.
// Keep the larger forms smooth and spend fewer triangles on the smaller details.
const compact=innerWidth<=850;
const pi=Math.PI,sin=Math.sin,cos=Math.cos,vec=(...p)=>new T.Vector3(...p),clamp=T.MathUtils.clamp;
const room=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,65);
const canvas=document.querySelector('#world'), view=document.querySelector('#view');
let rnd=897;function rand(){rnd=(rnd*16807)%2147483647;return rnd/2147483647}
let engine,staticRoom,sideTable,infusion,pt,monitor,screenMap,screenTex,lastDraw=0,current=0,vitals=[94,142,82,97,37.1],mood='agité';
const materials=new Map(),geos=new Map(),white=0xf9fcff,ivory=0xfffaf0,gray=0x94b0cb,metal=0xa4bace,aqua=0x1fb8b4,navy=0x203651,teal=0x007e89,wood=0xf2bc83;
function material(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
function geo(key,f){if(!geos.has(key))geos.set(key,f());return geos.get(key)}
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,x,y,z)=>add(p,new T.Group(),x,y,z);
function mesh(p,g,c,x,y,z){let o=add(p,new T.Mesh(g,material(c)),x,y,z);o.castShadow=!o.material.transparent&&!o.material.isMeshBasicMaterial;o.receiveShadow=!o.material.transparent;return o}
function box(p,c,x,y,z,w,h,d,r=0){let s=mesh(p,geo('b'+[w,h,d,r],()=>r?new RoundedBoxGeometry(w,h,d,r<.06||compact?1:2,r):new T.BoxGeometry(w,h,d)),c,x,y,z);return s}
function ball(p,c,x,y,z,w,h=w,d=w,seg=20){
 const size=Math.max(w,h,d);
 seg=Math.min(seg,size<.09?8:size<.18?12:size<.28?14:compact?20:28);
 let s=mesh(p,geo('s'+seg,()=>new T.SphereGeometry(1,seg,Math.round(seg*.7))),c,x,y,z);s.scale.set(w,h,d);return s}
function cyl(p,c,x,y,z,r,h,r2=r){let o=mesh(p,geo('y'+[r,h,r2],()=>new T.CylinderGeometry(r,r2,h,Math.max(r,r2)<.09?10:18)),c,x,y,z);return o}
function ring(p,c,x,y,z,r,th){return mesh(p,geo('r'+[r,th],()=>new T.TorusGeometry(r,th,6,r<.1?16:24)),c,x,y,z)}
function pipe(p,c,points,r=.025){let curve=new T.CatmullRomCurve3(points.map(v=>vec(...v)));return mesh(p,new T.TubeGeometry(curve,Math.max(8,points.length*(compact&&r<.018?3:4)),r,compact?6:8,false),c,0,0,0)}
function rod(p,c,a,b,r=.04){let A=vec(...a),B=vec(...b),M=A.clone().lerp(B,.5),o=cyl(p,c,...M.toArray(),r,A.distanceTo(B));o.quaternion.setFromUnitVectors(vec(0,1,0),B.sub(A).normalize());return o}
function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d',{willReadFrequently:true});draw(g,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshBasicMaterial({map:t})}
function plane(p,c,x,y,z,w,h){return mesh(p,geo('p'+[w,h],()=>new T.PlaneGeometry(w,h)),c,x,y,z)}
let shadow=paint(96,96,g=>{let grad=g.createRadialGradient(48,48,0,48,48,48);grad.addColorStop(0,'rgba(27,44,74,.85)');grad.addColorStop(.55,'rgba(48,61,97,.37)');grad.addColorStop(1,'rgba(55,74,116,0)');g.fillStyle=grad;g.fillRect(0,0,96,96)});
function shade(p,x,y,z,w,h,alpha=.4,wall=false){let s=shadow.clone();s.transparent=true;s.depthWrite=false;s.opacity=alpha;let o=plane(p,s,x,y,z,w,h);if(!wall)o.rotation.x=-pi/2;return o}
function label(p,txt,c,x,y,z,w,h){return plane(p,paint(512,128,(g,W,H)=>{g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 95px Arial';g.fillText(txt,256,68,470)}),x,y,z,w,h)}
// Regrouper les surfaces fixes évite d'envoyer une commande WebGL par bouton,
// latte ou feuille. Conserver les pivots, les plans texturés et les zones tactiles.
const joinedMaterial=new T.MeshLambertMaterial({vertexColors:true});
function batch(parent,...apart){
 if(!engine?.isWebGLRenderer)return;
 const parts=[];
 parent.updateWorldMatrix(true,true);
 function visit(o){
  if(apart.includes(o))return;
  if(o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.map&&o.castShadow&&!o.children.length)parts.push(o);
  else o.children.forEach(visit);
 }
 visit(parent);if(parts.length<3)return;
 const local=parent.matrixWorld.clone().invert();
 const colored=parts.map(o=>{
   const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld));
   const v=g.attributes.position.count,color=new T.BufferAttribute(new Float32Array(v*3),3);
   for(let j=0;j<v;j++)o.material.color.toArray(color.array,j*3);
   if(!g.index)g.setIndex(Array.from({length:v},(_,j)=>j));
   g.deleteAttribute('uv');
   return g.setAttribute('color',color)
 });
 const merged=mergeGeometries(colored);
 if(!merged)return;
 parts.forEach(o=>o.removeFromParent());
 mesh(parent,merged,joinedMaterial,0,0,0);
}
// A continuous garment from the hips to the shoulders. The neck and arms
// remain independent pivots so the same silhouette works in sitting and supine poses.
const {portrait,shape}=createSculptor({T,geo,mesh,group,ball,pipe,ring,compact});
function tunic(parent,color,width=1,depth=1){
 const coat=shape(parent,'jacket',color,[
  [-.109,.02,.025],[-.103,.358,.25],[-.081,.401,.275],[.048,.389,.259],[.249,.339,.232],
  [.393,.343,.234],[.587,.386,.267],[.68,.383,.248],[.752,.334,.199],[.816,.209,.154],[.827,.112,.12],[.825,.02,.02]
 ],28);
 coat.scale.set(width,1,depth);return coat
}
function garden(p,x,y,z,s=1){
 const pot=group(p,x,y,z);pot.scale.setScalar(s);
 shade(pot,0,.005,0,.75,.49,.6);cyl(pot,ivory,0,.17,0,.235,.34,.17);cyl(pot,0xe39c69,0,.075,0,.2,.04,.196);cyl(pot,0x684343,0,.343,0,.208,.012);
 for(let i=0;i<15;i++){let a=i*2.39,b=.35+rand()*.84,d=.08+rand()*.12;let l=group(pot,0,.34,0);l.rotation.y=a;
 let stem=group(l,0,0,0);stem.rotation.z=-b;let size=.22+rand()*.18;
 let leaf=ball(stem,[0x57b975,0x188971,0x8bcf6c,0x329e71][i%4],0,size+.09,0,d*.52,size,.045,12);leaf.rotation.y=.6;rod(stem,0x3e9b5b,[0,0,0],[0,size+.1,0],.014)}
}
let wallClock,hourHand,minuteHand;
function setTime(id,step){
 // Seules les scènes explicitement horodatées affichent une heure
 // clinique. Le temps de réflexion n'influence jamais les constatations.
 wallClock.visible=id!=='trauma'||step>=4&&step<=7;
 const minutes=id==='trauma'?8*60+30:id==='p10'&&step===5?8*60:10*60+6;
 hourHand.rotation.z=-pi*minutes/360;
 minuteHand.rotation.z=-pi*minutes/30
}
function surroundings(p){
 room.background=new T.Color(0xc9eeff);room.fog=new T.Fog(0xd9f4ff,10,26);
 box(p,0xd3c4b2,0,-.11,1,34,.2,28);for(let i=-6;i<8;i++){box(p,0xc8bcac,i*1.25,0,2,.009,.006,15);box(p,0xc8bcac,0,0,i*1.25,23,.006,.009)}
 let z=-2.24;
 for(const [a,w,y,h] of [[.79,4.58,4,10],[7.665,5.67,4,10],[3.955,1.75,6.905,6.35],[-8.75,6,4,10],[-3.625,4.25,.57,1.14],[-3.625,4.25,6,3]]){
 box(p,0xefe9df,a,y,z,w,h,.22)}
 for(let [a,w] of [[.79,4.58],[7.665,5.67],[-8.75,6]]){
 box(p,0x92b7b4,a,.8,z+.118,w,1.6,.02);box(p,0x886445,a,1.58,z+.16,w,.055,.08);box(p,white,a,1.65,z+.168,w,.085,.1,.02)}
 box(p,0x92b7b4,-3.625,.565,z+.119,4.25,1.13,.03);box(p,0x536e71,-4.71,.08,z+.157,15.46,.16,.12);box(p,0x536e71,8.765,.08,z+.157,7.77,.16,.12);
 // Window and the trees beyond it
 const paysage=parts.paysage=group(p);
 const window=parts.window=group(p,-3.625,2.80,z+.15);
 for(let i of [-1,0,1])box(window,white,i*2.12,0,0,.09,3.55,.19,.015);
 for(let i of [-1,1])box(window,white,0,i*1.69,0,4.38,.13,.2,.02);
 box(window,white,0,.64,0,4.3,.07,.07);box(window,ivory,0,-1.69,.09,4.75,.12,.52,.034);
 let sk=paint(32,512,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#52beef');l.addColorStop(.66,'#c7f5ff');l.addColorStop(1,'#fdffff');g.fillStyle=l;g.fillRect(0,0,w,h)});
 plane(paysage,sk,-6,2,-10,28,12);
 for(let i=0;i<21;i++){let x=-13+i*.65, h=1+rand()*2.2;box(paysage,[0xadd7eb,0xe9f7fe,0x88cce4][i%3],x,h*.5,-7,.6,h,.6,.025);for(let j=0;j<3;j++)box(paysage,0x91c5da,x,h-.18-j*.29,-6.69,.35,.1,.02)}
 for(let i=0;i<55;i++){let r=.38+rand()*.6;ball(paysage,[0x72c886,0x88d984,0x57bc9a,0xbce988][i%4],-9+rand()*8,rand()*1.55,-4-rand()*1.4,r,r*1.2,r,12)}
 for(let i=0;i<2;i++){let c=group(paysage,i?-1.64:-5.72,0,z+.46);
 for(let j=0;j<6;j++){let obj=box(c,j%2?0x618f96:0x77a5a9,(j-2.5)*.136,2.66,.08*cos(pi*j),.21,4.23,.19,.094);obj.castShadow=false}
 box(c,0x4caeb7,0,1.98,.02,.94,.18,.39,.07)}
 garden(p,-3.24,1.18,-1.96,.89);
 // Artwork
 let art=group(p,2.05,3.05,z+.19);shade(art,0,-.05,-.072,2.68,1.93,.44,true);
 box(art,0xd19361,0,0,0,1.72,1.27,.1,.028);box(art,ivory,0,0,.054,1.65,1.2,.03);
 plane(art,paint(500,350,(g,w,h)=>{g.fillStyle='#8cdbed';g.fillRect(0,0,w,h);g.fillStyle='#ffdf86';g.beginPath();g.arc(325,110,66,0,2*pi);g.fill();['#72bbcd','#398ea3','#126b79','#50c191'].forEach((a,i)=>{g.fillStyle=a;g.beginPath();g.moveTo(0,h);for(let j=0;j<510;j++)g.lineTo(j,160+i*43+sin(j*.012+i*2.8)*47+15*cos(j*.023+i*1.8));g.lineTo(w,h);g.fill()})}),0,0,.071,1.47,1.025)
 const cl=wallClock=group(p,.54,3.87,z+.205);shade(cl,0,-.045,-.09,1.14,1.1,.42,true);
 cyl(cl,0x2d687e,0,0,0,.4,.11).rotation.x=pi/2;cyl(cl,white,0,0,.062,.36,.025).rotation.x=pi/2;
 for(let i=0;i<12;i++){let a=pi*i/6;box(cl,navy,.303*sin(a),.303*cos(a),.079,.016,i%3?.035:.057,.01).rotation.z=-a}
 hourHand=group(cl);minuteHand=group(cl);
 rod(hourHand,navy,[0,0,.101],[0,.211,.101],.022);
 rod(minuteHand,navy,[0,0,.114],[0,.266,.114],.014);
 ball(cl,0xfd845e,0,0,.131,.036);setTime('',0);
 // oxygen, call station and service rail
 let cab=parts.cab=group(p,0,2.21,z+.25);
 box(cab,0x9cbacb,0,0,0,2.8,.4,.08,.04);box(cab,white,0,.033,.055,2.82,.38,.105,.04);
 box(cab,0xacc5cf,0,-.094,.12,2.73,.019,.02);
 for(let i=0;i<6;i++){let x=-1.16+i*.455;box(cab,0xe1ecf3,x,.065,.114,.252,.214,.044,.02);cyl(cab,[0xf1ad4f,0x2db5a8,navy,white,white,0xf48276][i],x,.066,.148,.081,.05).rotation.x=pi/2;ball(cab,0x728498,x,.065,.18,.035,.035,.009)}
 box(p,0xc7dce5,0,3.08,-2,2.09,.15,.28,.05);box(p,0xfffcde,0,3.025,-1.935,2.04,.071,.21,.03);
 for(let x of [-1.79,1.81]){
 let table=group(p,x,.03,x<0?-.18:-.52);if(x>0)sideTable=table;else parts.support=table;
 const cupboard=group(table);if(x>0)parts.side=cupboard;
 shade(table,0,0,0,2,1.5,.57);
 for(let k of [-1,1])for(let t of [-1,1]){cyl(cupboard,0x395575,.4*k,.125,t*.306,.105,.093).rotation.z=pi/2;box(cupboard,metal,.4*k,.216,t*.306,.07,.1,.1)}
 box(cupboard,0xe4f1f8,0,.755,0,.98,1.06,.806,.077);box(cupboard,wood,0,1.31,0,1.07,.116,.893,.04);
 for(let i=0;i<3;i++){box(cupboard,i===2?0x6ac4ca:white,0,.427+i*.335,.417,.895,.296,.067,.028);box(cupboard,i===2?white:0x9eb7c9,0,.464+i*.335,.476,.32,.045,.055,.019)}
 if(x>0){garden(table,.16,1.373,-.107,1.05);cyl(table,0x50c4c7,-.242,1.49,.126,.112,.23);cyl(table,ivory,-.242,1.608,.126,.11,.013);ring(table,0x50c4c7,-.35,1.51,.126,.069,.021)}
 }
 let iv=infusion=group(p,1.38,0,-.56);cyl(iv,metal,0,1.72,0,.028,3.38);cyl(iv,0x638d9a,0,1.18,0,.041,1.86);cyl(iv,teal,0,2.13,0,.054,.14);
 pipe(iv,metal,[[-.27,3.385,0],[-.24,3.33,0],[0,3.406,0],[.24,3.33,0],[.27,3.385,0]],.02);
 ring(iv,0x8cbbcb,.238,3.283,0,.066,.012);box(iv,0xeafcff,.235,2.977,0,.331,.534,.142,.042);
 box(iv,0x9ee4f2,.235,2.90,.013,.334,.325,.146,.039);box(iv,white,.235,2.962,.091,.224,.15,.013,.01);cross(iv,.235,2.962,.104,.104,0x29b7b2);
 cyl(iv,aqua,.23,2.68,0,.049,.12);pipe(iv,0xf0faff,[[.23,2.65,0],[.21,2.35,0],[-.08,1.6,.4],[-.14,1.32,.68],[-.55,1.34,.9]],.012);
}
function cross(p,x,y,z,w,c){box(p,c,x,y,z,w,w*.32,.017,.007);box(p,c,x,y,z+.001,w*.32,w,.017,.007)}
function makeMonitor(p){
 let m=monitor=group(p,-1.812,1.405,-.07);m.rotation.y=.52;const old=parts.scope=group(m);
 shade(old,0,0,0,1.25,.65,.56);box(old,0x476581,0,.01,0,.63,.1,.32,.04);box(old,gray,0,.16,0,.173,.33,.2,.03);
 box(old,0x46647a,0,.654,0,1.31,.989,.271,.098);box(old,white,0,.669,.046,1.34,1,.234,.081);box(old,0x25394f,0,.693,.14,1.263,.84,.098,.053);
 screenTex=paint(960,596,(g)=>{g.scale(2,2);screenMap=g});screenTex.map.generateMipmaps=false;screenTex.map.minFilter=T.LinearFilter;parts.screen=plane(m,screenTex,0,.69,.191,1.149,.714);
 for(let i=0;i<4;i++){ball(old,[aqua,0x48a8d1,0xfdaa5b,0xb6cbd7][i],-.47+i*.109,.218,.153,.033,.024,.021)}
 cyl(old,0x89a6b0,.5,.217,.165,.04,.028).rotation.x=pi/2;
 pipe(old,0x597686,[[.63,.536,0],[.77,.385,0],[.807,-.02,.16],[1.019,-.2,.268],[1.28,-.04,.51]],.017);
}
function monitorUpdate(t){
 scope??=monitorView({T,monitor,screenMap,screenTex,webgl:engine?.isWebGLRenderer});
 // Le cinquième nombre du scénario est une température, jamais une PAM.
 scope.pouls(t,vitals.slice(0,4))
}
function makeBed(p){
 let b=group(p,0,0,0),frame=parts.bed=group(b),linen=parts.linen=group(b);shade(b,0,.01,1.26,3.95,6,.63);shade(b,0,.013,1.2,2.7,4.2,.36);
 box(frame,0x8ca8ba,0,.405,1.35,1.96,.19,3.51,.09);
 for(let i of [-1,1]){for(let j of [-.235,2.91]){let wh=group(frame,i*.881,.22,j);cyl(wh,0x283349,0,0,0,.166,.11).rotation.z=pi/2;cyl(wh,gray,0,0,0,.102,.127).rotation.z=pi/2;box(wh,white,0,.11,0,.203,.18,.124,.045);shade(wh,0,-.204,0,.42,.67,.75)}
 box(frame,white,0,.622,1.55,1.31,.35,.256,.07).rotation.x=.5}
 box(frame,0x4e758b,0,.823,1.43,2.45,.203,4.22,.102);box(frame,white,0,.924,1.43,2.49,.193,4.26,.096);
 box(frame,0xe6f4ff,0,1.102,1.43,2.347,.284,4.23,.136);
 box(frame,0x88b6c4,0,1.55,-.682,2.46,1.61,.153,.08);box(frame,white,0,1.55,-.627,2.45,1.61,.168,.08);
 box(frame,0x53b5c3,0,1.678,-.527,2.18,1.06,.052,.034);
 for(let i of [-1,1]){
 let pillow=box(linen,0xf9fcff,.36*i,1.866,-.234,.956,1.338,.502,.185);pillow.rotation.x=-.265;pillow.rotation.z=-i*.112;
 shade(b,.312*i,1.947,.127,.991,1.28,.27,true);
 let rail=group(frame,i*1.198,0,.584);
 box(rail,0x739ab0,0,1.06,.12,.151,.093,1.979,.04);box(rail,white,0,1.46,.1,.148,.158,1.964,.066);
 for(let j of [-.772,.006,.854])box(rail,white,0,1.245,j,.117,.436,.152,.04).rotation.x=.176;
 box(rail,0x56babe,.001,1.53,.1,.154,.061,1.693,.028);
 }
 // duvet follows the flexed knees
 // Les plis suivent les cuisses, le creux des tibias et les pieds.
 const cover=new T.PlaneGeometry(1,1,compact?42:66,80),pos=cover.attributes.position;
 const colors=[],h=T.MathUtils.smoothstep,teinte=new T.Color();
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)*1.927,r=Math.abs(x),v=.5-pos.getY(i);
   const z=.324+.045*r*r+2.572*v;
   const limb=(.358-.082*h(z,.86,1.312)+.083*h(z,1.31,1.61))*(1-h(z,1.67,2.273));
   const along=1-h(r,.337,.82),tuck=h(v,0,.045);
   const folds=.024*Math.sin(16*x+2*z)*Math.sin(4*z-.5)*(.13+.87*h(r,.21,.6))+.011*cos(30*r-4*z)*h(r,.38,.67);
   const y=1.285+(limb*along+folds+.02*sin(5*z))*tuck-.14*h(r,.829,.971)-.13*h(z,2.68,2.96);
   pos.setXYZ(i,x,y,z);
   teinte.setHex(v<.127?0x9ec4d2:v<.147?0xf9f3df:v<.165?0x9ec4d2:0x557c9c);
   colors.push(teinte.r,teinte.g,teinte.b)
 }
 cover.setAttribute('color',new T.Float32BufferAttribute(colors,3));cover.computeVertexNormals();
 const duvet=new T.Mesh(cover,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 duvet.receiveShadow=true;linen.add(duvet);
 shade(b,0,1.31,.539,1.63,.84,.52);
 box(frame,white,0,1.158,3.55,2.48,.823,.151,.075);box(frame,0x72b5c8,0,1.18,3.615,2.21,.538,.054,.024);
 let board=group(linen,.398,1.185,3.274);board.scale.setScalar(.741);box(board,0x315e84,0,0,0,.602,.736,.061,.025);box(board,white,0,-.021,.034,.53,.626,.015,.007);box(board,metal,0,.293,.059,.272,.125,.043,.015);cross(board,0,.137,.05,.135,aqua);for(let j=0;j<4;j++)box(board,0x9bb7c8,0,.011-j*.069,.056,.39,.02,.006)
}
const looks=[
 [1,0xf5b48a,0xe3e1de,0x33b8ae,1],[0,0x935539,0xd4cad0,0x5680d5,0],[1,0xc98253,0xbab4b8,0x7962c1,0],[0,0xf6b589,0xdbdadb,0x3599ba,1],
 [1,0x874c32,0xc9bbba,0xb35c92,1],[0,0xe09b6b,0x655057,0x258b90,0],[1,0xf8c59d,0xc0966e,0x6773ce,0],[0,0xb7704c,0x77747a,0x3996bb,1],
 [1,0xad6d45,0x706264,0x2baba7,1],[0,0xf0b989,0xbab9b6,0x5c82d2,1],[1,0x9b5638,0x433941,0xcf749d,0],[0,0xe39c71,0xeae4df,0x488baf,0],
 [0,0xbd7f59,0xddd4d0,0x6288ba,1],[1,0xf4af81,0xd7d0cd,0x9787e2,0]];
// Variation modérée et constante par avatar, dans toutes ses postures.
// Le tronc et le bassin varient ensemble, sans étirer le visage.
const builds=[.985,1.04,1.018,.963,1.072,.985,.953,1.04,1.026,1.092,.94,.962,1.05,1.078];
function nasalCannula(pt){
 // Les lunettes à oxygène suivent le visage pendant la rotation de tête.
 // La tubulure descend derrière les oreilles et rejoint le côté du lit.
 const tubes=group(pt.face),pale=0xb6edeb;
 for(const i of [-1,1]){
  pipe(tubes,pale,[[0,-.238,.501],[i*.154,-.231,.477],[i*.339,-.179,.371],[i*.456,-.109,.222],[i*.509,.039,.037],[i*.516,-.011,-.081],[i*.494,-.203,-.062],[i*.392,-.531,.067],[i*.247,-.676,.284],[0,-.724,.4]],.013);
  pipe(tubes,0x88cecf,[[i*.059,-.237,.494],[i*.057,-.215,.496],[i*.052,-.204,.483]],.015)
 }
 cyl(tubes,0x51afba,0,-.738,.406,.036,.087);
 pipe(tubes,pale,[[0,-.769,.406],[.213,-.843,.508],[.547,-.944,.552],[.831,-1.171,.358],[.947,-1.512,-.066],[.882,-1.777,-.565],[.606,-1.996,-1.781]],.014);
 batch(tubes);return tubes
}
function patient(idx,staff=null,relative=false){
 const [woman,skin,hair,gown,specs]=staff?(relative?[1,0xd18c60,0x51312b,0xb35e8e,1]:[1,0x99573b,0x33223b,0x148b8a,0]):looks[idx%looks.length];
 const root=group(staff||room,0,1.24,.375),body=group(root,0,0,0),head=group(body,0,.926,-.014);
 const cloth=new T.Color(gown).multiplyScalar(.64).getHex();
 let bracelet;
 const shoulders=[],sleeves=[],arms=[],wrists=[],sweat=[],hands=[],fingertips=[];
 const face=group(head,0,.334,0);face.scale.setScalar(woman?.549:.561);
 const {eyelids,brows,lips,irises,spots,pupils,lights,mouth,openLip,express,glasses}=portrait(face,{woman,skin,hair,specs,variant:idx,older:!staff});
 const earpiece=!staff&&idx===8?hearingAid({group,pipe,ball},face):null;
 if(earpiece){earpiece.visible=false;batch(earpiece)}
 const dental=group(mouth,0,-.013,.003);
 ball(dental,0x522736,0,0,0,.155,.095,.028);
 ball(dental,0xbd5c62,0,-.051,.019,.117,.034,.014);
 for(let j=0;j<6;j++)box(dental,ivory,(j-2.5)*.032,.041+.003*Math.abs(2.5-j),.021,.031,.043,.027,.01);
 // Crête gingivale au contact de l'appareil, dans l'axe du gros plan.
 pipe(dental,0xe39285,[[-.112,-.039,.021],[-.059,-.049,.029],[0,-.054,.031],[.06,-.051,.029],[.111,-.037,.018]],.019);
 for(let j=0;j<6;j++){
   const k=j-2.5;
   box(dental,0xffeee0,k*.03,-.031+.002*k*k,.024-.0008*k*k,.029,.026,.018,.006)
 }
 ball(dental,0xbc4d48,.069,-.053,.046,.023,.011,.003);
 ball(dental,0xf5c1a8,.068,-.054,.049,.014,.006,.002);
 dental.visible=false;batch(dental);
 const build=builds[idx%builds.length];
 body.scale.x=build;head.scale.x=1/build;
 const width=woman?1:1.04;
 const jacket=group(body,0,0,0);
 tunic(jacket,gown,width);
 cyl(body,skin,0,.864,0,.113,.294,.13);
 // Contrasting shirt and piping follow the jacket's changing depth.
 const shirt=shape(body,'shirt',ivory,[[.558,.008,.01,.254],[.645,.091,.02,.252],[.727,.138,.027,.207],[.794,.108,.028,.157],[.824,.036,.012,.141]],16);
 for(const i of [-1,1]){
  pipe(body,cloth,[[0,.547,.268],[i*.119,.69,.241],[i*.144,.771,.176],[i*.112,.826,.091]],.021);
  pipe(body,ivory,[[0,.566,.277],[i*.098,.691,.252],[i*.129,.762,.19],[i*.113,.823,.096]],.012);
  const shoulder=group(body,i*.381*width,.592,.001);
  const sleeve=group(shoulder,0,0,0);
  shoulders.push(shoulder);sleeves.push(sleeve);
  sleeve.rotation.z=i*.191;
  shape(sleeve,'sleeve',gown,[[-.356,.095,.109],[-.254,.111,.125],[-.137,.13,.142],[.009,.136,.152],[.092,.119,.125],[.14,.074,.081],[.153,.016,.018]]);
  cyl(sleeve,cloth,0,-.309,0,.113,.085,.109);
  cyl(sleeve,ivory,0,-.302,0,.114,.014,.114);
  const arm=group(shoulder,i*.068*width,-.374,.018);
  // Humérus et coude découverts quand la manche remonte pour la mesure.
  const upper=ball(shoulder,skin,i*.043*width,-.196,.008,.091,.215,.09);
  upper.rotation.z=i*.191;
  ball(shoulder,skin,i*.068*width,-.348,.016,.091,.106,.094);
  ball(arm,skin,0,.041,0,.087,.103,.089);
  const wrist=group(arm,0,.04,0);wrist.rotation.y=-i*.22;wrists.push(wrist);
  const forearm=shape(wrist,'forearm',skin,[[-.003,.088,.092],[.095,.094,.095],[.217,.088,.084],[.362,.068,.064],[.414,.066,.059]],16);
  forearm.rotation.x=pi/2;
  const hand=group(wrist,0,0,.48);
  hand.rotation.y=i*.065;
  hands.push(hand);
  // Phalanges arrondies. La couleur revient dans le lit de l’ongle,
  // solidaire du doigt même quand la main tourne.
  const pad=geo('finger-pad',()=>new T.SphereGeometry(1,12,10));
  mesh(hand,pad,skin,0,0,-.004).scale.set(.087,.054,.112);
  const nail=new T.Color(skin).lerp(new T.Color(0xffc7ba),.29).getHex();
  for(let j=0;j<4;j++){
   const joint=group(hand,i*(j-1.5)*.039,-.002,.049);
   joint.rotation.set(.16+j*.024,i*(j-1.5)*.039,0);
   joint.scale.z=[.94,1,.938,.786][j];
   const digit=shape(joint,'digit',skin,[[-.033,.013,.017],[.005,.023,.032],[.052,.021,.029],[.092,.019,.023],[.112,.018,.021],[.122,.016,.018],[.129,.011,.013],[.132,0,0]],12);
   digit.rotation.x=pi/2;
   const tip=mesh(joint,pad,nail,0,.0208,.103);
   tip.scale.set(.014,.0039,.02);tip.rotation.x=.113;
   if(!j){
    tip.material=tip.material.clone();tip.castShadow=tip.receiveShadow=false;
    fingertips.push(tip);
   }
  }
  const thumb=mesh(hand,pad,skin,-i*.071,.012,.023);
  thumb.scale.set(.033,.035,.071);thumb.rotation.y=-i*.42;
  if(i===1){
   bracelet=group(wrist,0,0,0);
   cyl(bracelet,white,0,0,.349,.078,.061,.079).rotation.x=pi/2;
   box(bracelet,teal,0,.076,.35,.063,.01,.038,.005)
  }
  arms.push(arm);
  for(let j=0;j<4;j++){
   const mark=ball(wrist,0xe24946,(j%2-.5)*.072,.081,.14+j*.042,.022,.011,.028,10);
   spots.push(mark)
  }
  pipe(jacket,cloth,[[i*.108,.227,.221],[i*.208,.228,.188],[i*.292,.232,.128]],.012);
  pipe(jacket,gown,[[i*.108,.209,.221],[i*.208,.21,.188],[i*.292,.215,.128]],.011);
 }
 pipe(jacket,cloth,[[0,.558,.27],[0,.408,.242],[0,.23,.237],[0,.073,.255],[0,-.08,.27]],.01);
 for(let j=0;j<4;j++)ball(jacket,ivory,.029,.491-j*.152,[.259,.244,.25,.264][j],.021,.021,.01,10);
 if(staff){
  // Même squelette et même style que dans la chambre, sans accessoires médicaux.
  const legs=limbs(root,0xe5f3f5,skin,true);
  bracelet.visible=openLip.visible=false;
  spots.forEach(dot=>dot.visible=false);
  if(!relative){
  for(const a of [-1,1])box(jacket,ivory,a*.26,.483,.183,.143,.112,.024,.016).rotation.y=a*.409;
  box(jacket,navy,-.26,.499,.196,.137,.036,.023,.009).rotation.y=-.409;
  pipe(jacket,navy,[[0,.54,.277],[.122,.699,.201],[.131,.801,.112]],.016);
  pipe(jacket,navy,[[0,.54,.277],[-.122,.699,.201],[-.131,.801,.112]],.016);
  }
  express();batch(body,head,...shoulders,...spots,bracelet);batch(face,...spots,mouth,...lights,...eyelids);
  shoulders.forEach((s,i)=>{batch(s,arms[i]);batch(arms[i],bracelet,...spots)});
  return personnage({root,body,face,head,legs,arms,wrists,shoulders,openLip,eyelids,
    role:()=>relative?'Proche':'Soignante',talking:()=>openLip.visible});
 }
 const patches=shoulders.map((joint,i)=>{
  const side=i?1:-1;
  const p=group(joint,side*.097,-.203,.082);
  p.rotation.y=side*.591;
  cyl(p,0xffdeac,0,0,0,.067,.012).rotation.x=pi/2;
  cyl(p,0xfff0cc,0,0,.007,.058,.005).rotation.x=pi/2;
  for(const z of [-1,1])box(p,0xdfb66f,0,.044*z,.011,.068,.007,.002);
  const x=i?.016:0;
  box(p,0x765643,x,.008,.011,.006,.036,.003);
  box(p,0x765643,x-.008,-.012,.011,.018,.006,.003);
  if(!i){box(p,0x765643,.018,.006,.011,.015,.006,.003);box(p,0x765643,.033,.005,.011,.005,.035,.003)}
  p.visible=false;return p
 });
 // Tunique relevée et ceinture en place. La sonde touche le gel
 // au-dessus du pubis. Un seul profil est visible sur le tronc.
 const abdomen=group(body,0,0,0);
 shape(abdomen,'exam-midriff',skin,[[-.024,.34,.19],[.018,.36,.225],[.091,.352,.263],[.154,.342,.259],[.223,.341,.245],[.279,.339,.222],[.354,.342,.215]],32);
 shape(abdomen,'exam-belt',navy,[[-.119,.325,.203],[-.092,.389,.24],[.005,.391,.261],[.027,.371,.244],[.031,.333,.201]],30);
 shape(abdomen,'belt-seam',0x375273,[[-.017,.396,.265],[.008,.395,.268],[.024,.384,.252]],32);
 shape(abdomen,'raised-jacket',gown,[[.279,.356,.248],[.302,.372,.262],[.327,.357,.245],[.359,.361,.251],
   [.393,.343,.234],[.587,.386,.267],[.68,.383,.248],[.752,.334,.199],[.816,.209,.154],[.827,.112,.12],[.831,.015,.013]],30,
   (x,y,z)=>[x,y+(y<.36?.011*Math.sin(x*11):0),z]).scale.x=width;
 pipe(abdomen,cloth,[[0,.558,.27],[0,.408,.242],[0,.334,.249]],.01);
 for(let j=0;j<2;j++)ball(abdomen,ivory,.029,.491-j*.152,[.259,.262][j],.021,.021,.01,10);
 for(let j=0;j<2;j++)pipe(abdomen,j?cloth:gown,Array.from({length:15},(_,k)=>{
  const t=(k-7)/7;
  return [.363*t,.318-.027*j+.011*Math.sin(t*4),.257*Math.sqrt(1-t*t)]
 }),j?.009:.016);
 ball(abdomen,new T.Color(skin).multiplyScalar(.743).getHex(),.004,.243,.241,.015,.013,.008,10);
 const gel=ball(abdomen,0xbdebeb,0,.148,.258,.139,.092,.008);
 abdomen.visible=false;batch(abdomen,gel);
 const legs=limbs(root,gown,skin),grip=group(arms[1],-.13,.06,.64);
 box(grip,teal,0,0,0,.065,.41,.09,.021);box(grip,metal,.067,-.157,0,.2,.04,.056,.018);
 const jaw=box(grip,navy,.15,0,0,.065,.338,.09,.022);
 cyl(grip,teal,.052,.23,0,.165,.073).rotation.x=pi/2;
 cyl(grip,ivory,.052,.23,.041,.14,.025).rotation.x=pi/2;
 const needle=group(grip,.052,.23,.063);box(needle,0xdb4b3b,0,.041,0,.018,.12,.02);
 ball(grip,navy,.052,.23,.076,.022);
 const red=addFinding(legs[1].bare,'heelRed');
 grip.visible=red.visible=false;
 for(let j=0;j<6;j++){
  const side=j%2?1:-1;
  const drop=group(face,side*(.35+.042*(j>>1)),.32,.36);
  ball(drop,0x62c8df,0,0,0,.018,.031,.019);
  ball(drop,white,-.007,.009,.014,.006,.009,.006);sweat.push(drop)
 }
 const fever=group(head,.461,.195,.184);
 cyl(fever,ivory,0,0,0,.039,.41);ball(fever,0xe5443e,0,-.17,.022,.064);
 const column=cyl(fever,0xf3494e,0,0,.033,.021,.34);
 const lesion=addFinding(legs[0].bare,'sole');
 for(const leg of legs){
  leg.thigh.position.x*=build;leg.thigh.scale.x=build;
  batch(leg.knee,leg.ankle,leg.swelling,red,lesion,leg.shoe,leg.foot,leg.trousers,leg.cuff)
 }
 // Conserver les pivots et chaque signe clinique animé ou activable.
 for(let i=0;i<2;i++){
  batch(eyelids[i],irises[i],lights[i]);batch(irises[i],pupils[i]);batch(brows[i])
 }
 if(glasses)batch(glasses);
 batch(face,...eyelids,...brows,...sweat,...spots,mouth,glasses,earpiece);
 // Les petites ombres portées de la monture et des mèches ressemblaient à
 // des ecchymoses à l’échelle du visage. Garder les ombres sur le décor.
 face.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
 batch(jacket);batch(body,head,...shoulders,...patches,abdomen,jacket);
 for(const sleeve of sleeves)batch(sleeve);
 for(const wrist of wrists)batch(wrist,bracelet,...spots);
 return {root,body,face,head,abdomen,jacket,gel,express,glasses,earpiece,legs,shoulders,sleeves,hands,wrists,bracelet,fingertips,dental,skin,pupils,lights,sweat,fever,column,lesion,patches,grip,needle,jaw,red,arms,eyelids,brows,lips,openLip,irises,spots}
}
// Each episode has a floor or chair pose, a bedside action and an exam target.
let compareView=false,examPart=0;
const restingTint=new T.MeshLambertMaterial({vertexColors:true});
const pressureTint=new T.MeshLambertMaterial({vertexColors:true,color:0xfff1ee});
const seatedCases=['comfort','fluid','pe','footDM','sugar','fragileDM','wardfall','strength','fear','stand','frail','home','heel','knee'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let fallWrap,steadyHands,propsExam,tissue,salon,cane,bedSet,props,chair,mat,plate,water,papers,contact,instruments,story='',sceneStart=0,examStart=0,visibleExam=0,procedure='',examMode='',lastScene='',storyStep=0;
const clamp1=x=>clamp(x,0,1),smooth=x=>{x=clamp1(x);return x*x*(3-2*x)};
// Comparaison des deux genoux découverts. Le relief de la rotule se
// confond progressivement avec le récessus supérieur du côté gonflé.
function examenGenou(leg,visible,skin){
 const {thigh,trouserTop,trousers,cuff,swelling,side}=leg;
 if(!swelling||swelling.visible===visible)return;
 const e=side>0?1:0;
 if(visible&&!leg.distal){
   const distal=leg.distal=group(thigh);
   const id=e?'volume':'temoin';
   const nu=new T.Color(skin);
   const ton=nu.clone().lerp(new T.Color(0xc97b6c),.16*e).getHex();
   shape(distal,'ourlet',0x344c6b,[[-.399,.143,.152],[-.387,.156,.168],[-.361,.157,.171],[-.346,.146,.159]],28);
   shape(distal,'susrotulien-'+id,ton,[[-.66,.038,.06],[-.609,.098+.015*e,.118+.011*e],
    [-.56,.116+.02*e,.127+.016*e],[-.51,.115+.022*e,.119+.023*e],[-.461,.122+.013*e,.124+.018*e],
    [-.40,.134,.144],[-.365,.143,.15],[-.335,.14,.146]],36);
   shape(swelling,'genou-'+id,ton,[[-.5,.057,.058],[-.451,.069,.074],[-.364,.079,.084,-.006],
    [-.296,.092,.102,-.017],[-.23,.106,.114,-.021],[-.179,.103,.111,-.013],[-.135,.098,.103],
    [-.096,.098+.008*e,.106+.007*e],[-.061,.108+.014*e,.114+.014*e],[-.021,.12+.026*e,.118+.023*e],
    [.019,.119+.029*e,.119+.024*e],[.055,.111+.031*e,.106+.033*e,-.005],[.082,.098+.031*e,.094+.03*e,-.012],
    [.104,.076+.034*e,.08+.029*e,-.024],[.121,.054+.026*e,.061+.02*e,-.042],[.135+.01*e,.011,.014,-.063]],40,
    (x,y,z,a)=>{
      const front=Math.max(0,cos(a));
      const patella=Math.exp(-((x/.057)**2)-((y-.002)/.062)**2);
      const ligne=Math.exp(-((y+.058)**2)/.000072);
      return [x,y,z+front*(patella*(.024-.017*e)-.0037*ligne+.003*sin(5*a)*Math.exp(-((y/.14)**2)))]
    });
 }
 if(leg.distal)leg.distal.visible=visible;
 trouserTop.scale.y=visible?.60:1;
 cuff.visible=trousers.visible=!visible;
 swelling.visible=visible
}
function limbs(root,gown,skin,shodOnly=false){
 const pair=[];
 for(const side of [-1,1]){
  const thigh=group(root,side*.178,0,0),knee=group(thigh,0,-.578,0);
  const trouserTop=shape(thigh,'thigh',navy,[[-.639,.116,.127],[-.57,.137,.144],[-.445,.143,.152],[-.184,.174,.181],[-.046,.18,.194],[.051,.15,.152],[.09,.024,.024]]);
  const trousers=shape(knee,'trouser',navy,[[-.431,.104,.112],[-.363,.11,.119],[-.205,.139,.148],[-.077,.129,.135],[.006,.138,.15],[.085,.106,.125],[.119,.024,.024]]);
  const cuff=cyl(knee,0x304b70,0,-.406,0,.12,.064,.115);
  const shoe=group(knee,0,0,0),foot=group(knee,0,0,0);
  cyl(shoe,ivory,0,-.461,0,.094,.095,.092);
  shape(shoe,'slipper',gown,[[-.62,0,0,.065],[-.62,.107,.194,.065],[-.597,.119,.22,.07],[-.554,.121,.211,.066],[-.522,.116,.184,.044],[-.471,.102,.136,.011],[-.457,.093,.092],[-.453,.036,.034]]);
  shape(shoe,'sole',0x344a6e,[[-.669,0,0,.067],[-.668,.017,.029,.067],[-.665,.112,.206,.067],[-.649,.127,.227,.067],[-.626,.126,.226,.067],[-.621,.111,.201,.067]]);
  shape(shoe,'piping',ivory,[[-.64,.124,.224,.067],[-.628,.128,.23,.067],[-.61,.126,.227,.067],[-.598,.115,.214,.067],[-.593,.1,.187,.067]]);
  for(let n=0;n<3;n++)box(shoe,ivory,0,-.471-.013*n,.105+n*.038,.134,.016,.018,.008);
  // Pivot à la cheville et plante au niveau du sol, sans allonger les orteils.
  foot.position.set(0,-.52,0);foot.scale.setScalar(.178);
  batch(shoe);
  if(shodOnly){batch(thigh,knee);batch(knee,shoe);pair.push({thigh,knee,shoe,side});continue}
  const bare=anatomicalFoot(foot,skin,false,side<0);
  const ankle=group(knee,0,0,0);
  shape(ankle,'ankle',0x375273,[[-.465,.099,.108],[-.434,.128,.129],[-.392,.149,.153],[-.305,.158,.165],[-.211,.148,.157],[-.103,.121,.137],[-.087,.098,.112]]);
  const mark=ball(ankle,0x203651,0,-.336,.164,.043,.039,.007);
  const swelling=group(knee);swelling.visible=false;
  pair.push({thigh,knee,side,ankle,mark,swelling,shoe,foot,bare,trouserTop,trousers,cuff})
 }
 return pair
}
function decor(){
 props=group(room,0,0,0);contact=shade(props,0,.018,1.08,2,1.57,.65);
 salon=group(props,0,0,-1.23);
 // Salon domestique, assises, coussins et lampadaire.
 box(salon,0xc17b4c,0,.27,0,3.8,.37,1.4,.15);
 box(salon,0xe3aa6a,0,.84,-.51,3.86,1.21,.4,.16);
 for(const side of [-1,1]){
  box(salon,0xf1bc80,side*.88,.55,.09,1.72,.34,1.04,.15);
  box(salon,0xeaa563,side*1.82,.68,0,.35,.87,1.44,.14);
  box(salon,side===1?0x359a98:0xfdebca,side*1.15,1,-.12,.63,.64,.24,.1).rotation.z=side*.19;
 }
 cyl(salon,wood,-2.36,1.02,0,.039,2);cyl(salon,ivory,-2.36,2.1,0,.29,.43,.46);
 cyl(salon,navy,-2.36,.06,0,.32,.1);
 mat=group(props,0,.016,1.13);
 box(mat,0x679ea8,0,0,.03,4.2,.018,2.1,.008);
 box(mat,0xb7e2e0,0,.01,.03,4.05,.012,1.95,.005);
 for(let i of [-1,1])box(mat,0x8bcac9,i*1.93,.017,.03,.046,.01,1.91);
 cane=group(mat,1.48,.065,.51);cane.rotation.y=.72;
 rod(cane,wood,[-.6,0,0],[.6,0,0],.035);
 pipe(cane,navy,[[-.55,0,0],[-.65,0,0],[-.71,0,.08],[-.61,0,.23]],.053);
 ball(cane,navy,.6,0,0,.06,.055,.057);
 chair=group(props,0,0,.56);const seat=parts.seat=group(chair);
 for(const side of [-1,1]){
  for(const z of [-.35,.35]){cyl(seat,wood,side*.5,.261,z,.048,.486);cyl(seat,teal,side*.5,.04,z,.062,.074)}
  box(seat,wood,side*.69,.92,0,.129,.11,1.1,.045);
  box(seat,metal,side*.69,.7,.41,.062,.43,.062,.02)
 }
 box(seat,0x247582,0,.53,0,1.36,.196,1.14,.085);
 box(seat,0x39949a,0,1.14,-.477,1.4,1.36,.246,.112);
 plate=group(props,-.04,1.66,1.8);
 parts.tray=box(plate,wood,0,0,0,1.81,.078,.87,.037);cyl(plate,ivory,-.1,.079,0,.401,.076,.307);
 const food=group(plate,0,0,0);
 for(let i=0;i<8;i++)ball(food,[0xeb8c45,0x5dab66,ivory][i%3],-.14+.186*cos(i*2.35),.148,.163*sin(i*2.35),.089,.066,.087);
 box(plate,gray,.515,.067,0,.056,.028,.54,.014);ball(plate,gray,.515,.067,-.23,.108,.024,.126);
 water=group(props,.68,1.69,1.58);
 mesh(water,geo('cup-rim',()=>new T.LatheGeometry([[0,0],[.147,0],[.167,.019],[.171,.345],[.178,.366],[.153,.366],[.151,.031],[0,.031]].map(([r,h])=>new T.Vector2(r,h)),32)),0x4695bb,0,0,0);
 ring(water,ivory,0,.365,0,.165,.012).rotation.x=pi/2;
 water.userData.liquid=cyl(water,0x86e1ec,0,.184,0,.152,.332);
 ring(water,0x4695bb,.172,.18,0,.11,.029);
 box(water,0x17496c,0,.183,.171,.09,.309,.011,.005);
 water.userData.level=box(water,0x8bf6f6,0,.183,.177,.067,.3,.008);
 for(let j=1;j<=6;j++)box(water,ivory,-.023,.033+j*.05,.184,.042,.005,.006);
 papers=group(props,.46,1.79,1.59);papers.rotation.set(-.4,.29,-.08);
 box(papers,0x335897,0,0,0,.722,.812,.054,.024);
 box(papers,white,0,0,.041,.65,.746,.018);
 box(papers,gray,0,.35,.076,.323,.091,.055,.016);
 cross(papers,-.19,.224,.056,.135,teal);
 for(let i=0;i<4;i++){box(papers,0x87a9ce,.04,.07-.104*i,.054,.382,.025,.014);ball(papers,aqua,-.22,.07-.104*i,.058,.024)}
 tissue=tissueModel({T,props,group,box,ball,pipe,mesh,label,paint,plane,batch});
 steadyHands=bedsideHands({group,cyl},props);
 propsExam=makeExamProps({props,group,box,ball,cyl,pipe,plane,paint,batch,shape,plate,food,papers});
 instruments=group(props,0,0,0);
 const sensor=group(instruments,0,0,0);
 cyl(sensor,navy,0,0,0,.13,.06).rotation.x=pi/2;
 cyl(sensor,metal,0,0,.036,.106,.028).rotation.x=pi/2;
 ball(sensor,aqua,0,0,.055,.045);
 pipe(sensor,navy,[[0,-.02,.049],[.09,-.324,.16],[.27,-.408,.254],[.69,-.21,.565]],.018);
 const probe=group(instruments,0,0,0);
 box(probe,ivory,0,0,.051,.23,.198,.17,.055);box(probe,aqua,0,.01,.151,.204,.156,.065,.02);
 cyl(probe,navy,0,0,.25,.071,.21).rotation.x=pi/2;
 pipe(probe,white,[[0,0,.34],[.11,-.23,.53],[.47,-.39,.61],[.83,-.31,.545]],.026);
 // Tensiomètre compact de bras, sans tubulure libre. Le brassard se place
 // au-dessus du coude, directement sur la peau, dans le repère du bras.
 const cuff=group(instruments,0,0,0);
 cyl(cuff,0x35557e,0,0,0,.109,.183,.105);
 for(const j of [-1,1])cyl(cuff,0x739ab8,0,.084*j,0,.11,.01);
 box(cuff,ivory,.027,0,.094,.147,.14,.045,.02);
 box(cuff,navy,.027,0,.117,.11,.087,.014,.006);cross(cuff,.026,0,.128,.052,aqua);
 batch(cuff);
}
export function replay(){
 compareView=!compareView;
 aim=compareView?.005:.25;aimY=compareView?1.32:.79;zoom=compareView?1.21:1;focus=0
}
const onFloor=()=>story==='floor'&&storyStep<3||story==='fracture'&&storyStep<2;
const assisted=()=>story==='stand'&&storyStep===0&&examMode==='armed'&&examPart===3;
const bladderScan=()=>shot?.spot==='scan'&&!shot.spoken;
const supine=()=>bladderScan()||story==='stand'&&storyStep===0&&!assisted()||
  (story==='p0'||story==='p1')&&['belly','scan'].includes(shot?.spot)&&shot.protocol;
// The camera travels around a stationary patient, even after turning the phone.
// Angles are relative to the body, so the top of a supine head stays at the top
// of the view. Nothing depends on the frame rate or delays a clinical action.
let shot=null,entryEye,entryRotation,shotBegan=0,sweepBegan=0,pan=0,pitch=0;
const normalUp=vec(0,1,0),lookMatrix=new T.Matrix4(),rotation=new T.Quaternion();
function prepareShot(task){
 const next=task?.shot||null;
 if(next){
  entryEye=camera.position.clone();entryRotation=camera.quaternion.clone();
  shotBegan=performance.now();sweepBegan=shotBegan;pan=0;pitch=0;
  if(next.spoken&&next.role==='patient')actUntil=shotBegan+3000;
  else actUntil=0;
 }else if(shot)actUntil=0;
 shot=next;
}
function closeUp(now,human){
 const {spot,role,spoken}=shot;
 const remote=spoken&&role!=='patient';
 const still=reduced.matches||bladderScan()&&(round?.still||examMode==='done');
 const t=still?6:Math.max(0,(now-sweepBegan)/1000);
 const move=still||bladderScan()||!entryEye.lengthSq()?1:smooth((now-shotBegan)/(spoken?510:650));
 const k=sin(pi*smooth((t-.03)/1.8)),u=smooth((t-.38)/1.7);
 const sweep=still||shot.drag?0:Math.sin(2*pi*u)*Math.sin(pi*u);
 const around=spoken?'talk':spot;
 let center,height=1.65,width=1.38,angle=0,elevation=.08;
 const onBack=onFloor()||supine();
 const fromBody=(x,y,z)=>pt.root.localToWorld(vec(x,y,z));
 const atFace=(x,y,z)=>pt.face.localToWorld(vec(x,y,z));
 if(['head','pupils','talk','mouth'].includes(around)){
   const eyes=around==='pupils',mouth=around==='mouth';
   center=atFace(0,mouth?-.26:eyes?-.041:.027,eyes||mouth?.388:.206);
   height=remote?2.36:spoken?1.64:eyes?.681:mouth?.928:shot.protocol?1.56:1.28;
   width=remote?2.11:eyes?.821:mouth?.78:spoken?1.38:1.12;
   angle=eyes?0:spoken?-.065:-.091+(shot.protocol?.157:.86)*sweep;
   elevation=eyes?.023:mouth?-.04:.09+.105*k;
   if(onBack&&engine.isWebGLRenderer&&['floor','fracture'].includes(story)&&!remote){
    center=fromBody(0,1.115,.119);height=spoken?1.39:1.04;width=spoken?1.22:.97
   }
   if(mouth&&story==='plate'){
     center=pt.dental.localToWorld(vec(0,-.018,.032));
     height=.242;width=.302;angle=.056+.172*sweep;elevation=.053;
   }
 }else if(around==='section'){
   center=tissue.root.localToWorld(vec(0,-.091,-.041));
   height=1.311;width=1.665;angle=.065+.47*sweep;elevation=.386+.226*k;
 }else if(around==='gauze'||around==='surface'){
   center=tissue.root.localToWorld(vec(0,.065,0));height=1.505;width=1.678;
   angle=-.069+.34*sweep;elevation=1.073+.115*k;
 }else if(around==='sips'){
   // Le verre n'est pas porté à la bouche. On observe les apports.
   const cup=water.localToWorld(vec(0,.203,0)),p=still?1:smooth((t-.97)/1.13);
   center=atFace(0,-.114,.231).lerp(cup,p);
   height=1.348-.194*p;width=1.445-.275*p;
   elevation=.091+.46*p;angle=.14+.15*sweep;
 }else if(around==='cuff'){
   center=pt.shoulders[1].localToWorld(vec(0,-.209,.056));height=1.35;width=1.417;
   angle=.42+.16*sweep;elevation=.179;
 }else if(around==='assisted'&&!assisted()){
   center=fromBody(.016,.129,.116);height=3.651;width=2.693;elevation=.244;angle=.25;
 }else if(around==='assisted'||around==='transfer'){
   // Le lever doit montrer l'appui et les deux pieds. Après le malaise,
   // le retour au lit est déjà réalisé au moment du compte rendu.
   center=fromBody(.01,.147,.162);height=around==='assisted'?3.69:3.1;width=2.85;
   angle=around==='transfer'?.691+.16*sweep:-.256+.142*sweep;elevation=.104;
 }else if(around==='chart'){
   center=papers.localToWorld(vec(0,.086,.036));height=1.28;width=1.154;elevation=.285;angle=-.19;
 }else if(around==='neck'){
   center=fromBody(.063,.846,.19);height=1.121;width=1.08;angle=.244+.32*sweep;elevation=.109;
 }else if(around==='scan'){
   const read=smooth((t-1.742)/1.084);
   center=fromBody(-.129-.332*read,.299+.083*read,.439+.19*read);
   height=1.392-.563*read;width=1.846-.788*read;
   angle=-.05+.058*sweep+.183*read;elevation=.082-.119*read;
 }else if(around==='heel'){
   center=pt.legs[1].knee.localToWorld(vec(.005,-.545,.043));
   height=.686;width=.639;elevation=-.378;angle=.516+.235*sweep;
 }else if(around==='shoe'){
   center=propsExam.used.localToWorld(vec(0,.073,0));height=1.103;width=.967;elevation=1.128;angle=-.086+.195*sweep;
 }else if(around==='water'){
   const toward=examPart===3?smooth((t-.97)/1.084):0;
   const up=examPart===3?smooth((t-1.621)/1.084)*(1-smooth((t-3.881)/1.1)):0;
   center=zone('water').lerp(vec(1.13,1.874,1.462),.52-.265*toward);
   if(up>0)center.lerp(atFace(.072,-.013,.292),.622*up);
   height=1.494-.074*toward;width=1.805-.428*toward;elevation=.373-.218*up;angle=-.255-.486*up+.161*sweep;
 }else if(around==='grip'){
   center=pt.grip.localToWorld(vec(.061,.098,.058));height=1.239;width=1.212;elevation=.19;angle=.018;
 }else if(around==='shoulder'){
   center=zone('shoulder');height=.787;width=.829;elevation=.121;angle=(examPart===2?1:-1)*(.684+.139*sweep);
 }else if(around==='sugar'){
   center=propsExam.meter.localToWorld(vec(0,.102,.016));height=1.137;width=1.142;elevation=.398;angle=-.258+.082*sweep;
 }else if(around==='meal'){
   center=zone('meal');height=1.35;width=1.48;elevation=1.03;angle=.09+.3*sweep;
 }else if(['foot','edema','knee'].includes(around)){
   const knee=around==='knee',one=story==='footDM'||story==='heel';
   center=pt.legs[0].knee.localToWorld(vec(0,knee?0:-.364,.135)).lerp(
    pt.legs[1].knee.localToWorld(vec(0,knee?0:-.364,.135)),.5);
   height=knee?1.5:1.26;width=1.49;elevation=onBack?-.37:.26;angle=.18+.49*sweep;
   if(knee&&story==='knee'){
     center.y+=.018;height=.722;width=.849;elevation=.47+.12*k;angle=.05+.29*sweep;
   }
   if(one){angle=-.32+.35*sweep;elevation=.07}
   if(story==='footDM'&&around==='foot'){
    center=pt.legs[0].knee.localToWorld(vec(0,-.571,.134));
    height=.653;width=.632;elevation=-.279;angle=-.12+.27*sweep;
   }
   if(story==='footDM'&&around==='knee')center.y-=.276;
 }else if(around==='hip'&&story==='footDM'){
   center=pt.legs[0].knee.localToWorld(vec(.181,-.491,.115));height=1.02;width=1.04;elevation=.53;angle=-.18+.31*sweep;
 }else if(around==='hip'){
   center=fromBody(0,onBack?-.359:.016,.219);
   height=onBack?2.36:1.764;width=1.77;elevation=onBack?.18:.47;angle=-.115+.28*sweep;
 }else if(around==='pulse'&&!onBack&&['sepsis','loss','heat','mixed','p12','pe'].includes(story)){
   center=pt.arms[1].localToWorld(vec(0,.08,.323));height=1.254;width=1.417;angle=.396+.26*sweep;elevation=.465;
   if(['pe','p12'].includes(story)){
    center=pt.shoulders[1].localToWorld(vec(.014,-.23,.16));height=1.21;width=1.25;angle=.49+.19*sweep;elevation=.239;
   }
   if(['sepsis','loss'].includes(story)){
    center=pt.hands[1].localToWorld(vec(.022,.023,.058));height=.493;width=.534;angle=.291+.16*sweep;elevation=1.078;
   }
 }else if(around==='pulse'&&onBack){
   const wrist=pt.arms[1].localToWorld(vec(0,0,.32));
   const track=still?.68:smooth((t-.496)/1.6);
   center=fromBody(.01,.56,.248).lerp(wrist,.767*track);
   height=1.637-.534*track;width=1.646-.422*track;elevation=.07+.14*k;angle=.09+.29*track+.32*sweep;
 }else if(around==='belly'){
   center=fromBody(0,.271,.235);height=onBack?1.207:1.49;width=onBack?1.407:1.67;elevation=onBack?.044:.29;angle=onBack?.041+.146*sweep:.24+.36*sweep;
 }else if(around==='arms'){
   center=fromBody(0,.677,.49);height=2.392;width=2.141;elevation=.277;angle=.244+.42*sweep;
 }else if(around==='skin'&&story!=='p12'&&story!=='sugar'){
   center=pt.arms[0].localToWorld(vec(0,0,.398));
   height=1.189;width=1.228;elevation=.42;angle=-.18+.45*sweep;
 }else{
   center=fromBody(.036,around==='skin'?.951:.581,.262);
   height=1.75;width=1.67;elevation=.25;angle=.19+.42*sweep;
 }
 if(human&&!remote&&!onBack){
  // Le visage et les poignets suivent le squelette réellement affiché.
  if(['head','talk','pupils'].includes(around)){
    const eyes=around==='pupils';
    center=human.eye.clone();
    // Voir les deux commissures sous le même angle lors de l'épreuve du sourire.
    if(human.front&&story==='stroke'&&!spoken)angle=Math.atan2(human.front.x,human.front.z)+.036*sweep;
    center.y+=eyes?.012:spoken?-.022:.005;
    height=eyes?.275:spoken?1.02:story==='stroke'?.62:.761;
    width=eyes?.297:spoken?.867:story==='stroke'?.556:.686;
    elevation=eyes?.006:spoken?.017:.017+.061*k;
  }else if(around==='skin'&&['p12','sugar'].includes(story)){
    const mains=story==='sugar'?(still?1:smooth((t-1.6)/1.21)):0;
    center=human.eye.clone();center.y-=.03+.428*mains;
    height=.828+1.062*mains;width=.712+.856*mains;
    angle=-.127+.18*sweep;elevation=.144+.061*mains;
  }else if(around==='arms'&&story==='comfort'){
    center=fromBody(.011,.78,.28);height=1.849;width=1.57;elevation=.121;angle=.09+.16*sweep;
  }else if(around==='hip'&&story==='agitation'){
    center=fromBody(.026,.846,.279);height=2.233;width=1.64;elevation=.169;angle=.189+.082*sweep;
  }else if(around==='foot'&&story==='wardfall'){
    center=fromBody(0,-.611,.652);height=.826;width=1.137;
    elevation=.212;angle=.762+.381*sweep;
  }else if(around==='pulse'&&story==='wardfall'){
    const track=still?1:smooth((t-.44)/1.29);
    center=fromBody(.004,.623,.205).lerp(human.wrist,track*.85);
    height=1.491-.605*track;width=1.441-.469*track;
    angle=-.22-.187*track;elevation=.224+.273*track;
  }else if(around==='arms'&&story==='stroke'){
    center=fromBody(.01,.676,.386);height=1.95;width=1.935;elevation=.179;angle=.196+.135*sweep;
  }else if(around==='arms'&&story==='trauma'){
    center=fromBody(0,.711,.525);height=1.899;width=1.697;elevation=.418;angle=.31+.221*sweep;
  }
 }
 // Projection uses the visible width before the floating desktop panel.
 const span=2*Math.tan(camera.fov*pi/360);
 const visibleWidth=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0);
 height=Math.max(height,width/(visibleWidth/canvas.clientHeight));
 const up=onBack?vec(0,0,-1):normalUp;
 const a=angle+pan,e=clamp(elevation+pitch,-.79,1.31);
 const forward=vec(sin(a)*cos(e),sin(e),cos(a)*cos(e));
 if(onBack)forward.applyAxisAngle(vec(1,0,0),-pi/2);
 if(shot.protocol)center.addScaledVector(up,.047*height);
 if(spoken){
  center.addScaledVector(up,-height*(remote?.1:.143));
  if(remote)center.x+=height*.24;
 }
 const eye=center.clone().addScaledVector(forward,height/span);
 rotation.setFromRotationMatrix(lookMatrix.lookAt(eye,center,up));
 camera.position.lerpVectors(entryEye,eye,move);
 camera.quaternion.slerpQuaternions(entryRotation,rotation,move);
 camera.updateMatrixWorld();
}
export function showCare(config){
 acoustique.cut();
 if(!cart)cart=createCareTray({T,actor:patient,group,box,ball,cyl,pipe,ring,rod,mesh,label,plane,paint,batch,shade,canvas,overlay,reduced,fire:listen});
 activity?.enter(null);prepareShot(null);scene=film=pdown=round=null;roundScene?.enter(null);pins=[];
 cart.enter({...config,skin:looks[config.avatar%looks.length][1]});requestResize();
}
export function bedside(id,step,mode,focus,button,n=0,atHome=false,task=null){
 cart?.exit();motionStart=visibleTime.now();
 if(id!==story||step!==storyStep)acoustique.cut();
 if(task?.shot&&!task.shot.spoken){
  const alt={dressing:{hip:'section',skin:'gauze'},kidney:{pulse:'chart'},mixed:{mouth:'sips'},footDM:{hip:'shoe'},murmur:{head:'neck'},loss:{belly:'chart'},heat:{mouth:'talk'}};
  const actual=alt[id]?.[focus];
  if(actual)task.shot={...task.shot,spot:actual};
 }
 prepareShot(task?.round?.role==='vessie'?{shot:{spot:'scan',protocol:true}}:task);
 propsExam.enter(id,shot,n);
 tissue.enter(id,shot?.spoken?null:shot?.spot);
 requestResize();
 scene=task?.scene||null;
 if(scene&&!fallSet)fallSet=createFallSet({T,props,group,box,ball,cyl,ring,pipe,rod,cross,label,shade,tunic,portrait,batch,zone,point,overlay,reduced});
 if(atHome&&!homeInterior)homeInterior=createHomeInterior({props,group,box,ball,garden,batch});
 if(homeInterior)homeInterior.visible=atHome;
 staticRoom.visible=!atHome;
 sideTable.visible=!scene;
 infusion.visible=!scene;
 film=task?.player||null;lastShadow=-Infinity;
 round=task?.round;
 if(!round)scope?.invalidate();
 if(round){scope??=monitorView({T,monitor,screenMap,screenTex,webgl:engine?.isWebGLRenderer});scope.reset()}
 else lastTrace=-1;
 if(round&&!roundScene)roundScene=createRoundScene({T,mesh,props,actor:patient,chair,contact,bedSet,instruments,label,group,box,ball,cyl,pipe,plane,paint,shade,batch,ring,rod,garden});
 if(round)round.onFloor=id==='fracture'&&step<2;
 roundScene?.enter(round);
 salon.visible=atHome;
 const begin=id!==story||step===0&&storyStep>0;
 if(begin){sceneStart=performance.now();compareView=false;story=id;cameraAction('home')}
 setTime(id,step);
 story=id;storyStep=step;procedure=focus;examMode=mode;examPart=n;
 if(round||[id,step,mode,n,focus].join('/')!==lastScene){examStart=performance.now();visibleExam=visibleTime.now(examStart);lastScene=[id,step,mode,n,focus].join('/')}
 const oxygen=id==='p11'&&step<=7||!!round?.oxygen;
 if(oxygen&&!pt.cannula)pt.cannula=nasalCannula(pt);
 if(pt.cannula)pt.cannula.visible=oxygen;
 const lying=onFloor();cane.visible=lying;
 const warm=id==='fracture'&&lying&&(round?.answered||step===1);
 if(warm&&!fallWrap)fallWrap=thermalCover(mat,{T,group,box,batch});
 if(fallWrap)fallWrap.visible=!!warm;
 const seat=lying?false:round?(round.place!=='lit'||round.standing||round.sit||round.action==='lever'):(seatedCases.includes(id)||atHome&&!lying),ambulating=(id==='strength'&&(step===5||step===6)||id==='frail'&&step===0)&&mode!==''&&!round;
 walking=ambulating;
 readTrack=walking?task?.readTrack:null;
 if(walking&&!track)track=gaitSpace({props,group,box,ball,cyl,pipe,label,shade,batch,actor:patient,garden});
 if(track)track.main.visible=walking;
 if(walking)staticRoom.visible=sideTable.visible=infusion.visible=false;
 const upright=assisted();
 const reclining=supine();
 bedSet.visible=!(lying||seat);mat.visible=lying;chair.visible=seat&&!ambulating&&!reclining&&!upright;contact.visible=!walking&&(seat||lying);
 bedSet.position.x=upright?-2.126:0;
 if(reclining||upright){bedSet.visible=true;contact.visible=upright}
 pt.patches.forEach((p,j)=>p.visible=id==='patch'&&step<3&&n>1&&(j===1||n>=3));
 pt.abdomen.visible=reclining&&(bladderScan()||['p0','p1'].includes(id));pt.jacket.visible=!pt.abdomen.visible;pt.gel.visible=shot?.spot==='scan';
 pt.grip.visible=focus==='grip'&&!!mode;
 pt.red.visible=id==='heel'&&step<3;
 for(let leg of pt.legs)leg.thigh.visible=!bedSet.visible||reclining||upright;
 plate.visible=['plate','weight','bmi','swallow','p8'].includes(id)&&!(id==='swallow'&&step>0)&&shot?.spot!=='chart';
 water.visible=['sip','heat'].includes(id)||plate.visible||shot?.spot==='sips'&&!shot.spoken;
 papers.visible=shot?.spot==='chart';
 const ultrasound=shot?.spot==='scan';
 const listen=mode==='observed'&&(id==='murmur'&&['head','ecg'].includes(focus)||
    id==='fluid'&&focus==='breath'||id==='lung'&&focus==='ecg');
 const measure=mode==='observed'&&focus==='pulse'&&['pe','p12'].includes(id)||id==='stand'&&mode==='armed'&&!!shot;
 instruments.visible=ultrasound||listen||measure;
 instruments.children.forEach((g,i)=>g.visible=i===(ultrasound?1:measure?2:0));
 if(lying){
  compareView=focus==='foot'||focus==='hip';aim=compareView?.005:.23;aimY=compareView?1.32:.82;zoom=compareView?1.16:1
 }else if(mode==='observed'){
   aim=.035;aimY=focus==='edema'||focus==='foot'?.41:.1;
   zoom=focus==='pupils'?2.35:focus==='edema'||focus==='foot'||focus==='knee'?1.81:focus==='arms'?1.31:1.28;
   if(focus==='talk'&&!shot)actUntil=performance.now()+2400;
 }else if(reclining){aim=.45;aimY=.72;zoom=1.04}else if(mode==='armed'||mode==='done'){
   aim=ambulating?.06:focus==='foot'?.58:.26;aimY=ambulating?.25:seat?.285:.24;zoom=ambulating?.92:seat?1.08:1.21;
   if(focus==='talk')actUntil=performance.now()+3200
 }else if(!begin&&mode==='')cameraAction('home');
 overlay.innerHTML=button||'';pins=[];
 if(film){
   aim=lying?0:focus==='breath'?.66:focus==='walk'?.045:0;
   aimY=lying?1.42:focus==='walk'?.21:.12;
   zoom=lying?1.07:focus==='walk'?.91:focus==='breath'?1.46:1.32;
   angle=aim;tilt=aimY;scale=zoom;
   actUntil=0;instruments.visible=false;
 }
 fallSet?.enter(scene&&shot?{...scene,shot}:scene);
 if(scene){
   instruments.visible=false;cane.visible=false;
   cameraAction('home');
   angle=aim;tilt=aimY;scale=zoom;look=0;
 }
 activity?.enter(film||scene?null:task);
 if(shot?.spoken)instruments.visible=false;
 if(shot?.spoken)actUntil=shot.role==='patient'&&!reduced.matches?shotBegan+2800:0;
 if(pt.earpiece)pt.earpiece.visible=id==='memory'&&step>1;
 if(pt.glasses){
   pt.glasses.visible=id!=='agitation'||step>3||step===3&&round?.answered;
   pt.glasses.position.set(0,0,0);pt.glasses.rotation.set(0,0,0)
 }
 if(round){
  actUntil=0;sideTable.visible=infusion.visible=plate.visible=water.visible=papers.visible=false;instruments.visible=bladderScan();
  for(const leg of pt.legs){
    leg.shoe.visible=!lying;leg.foot.visible=lying;leg.ankle.visible=false;examenGenou(leg,false,pt.skin);
    leg.knee.scale.set(1,1,1);leg.thigh.position.y=0
  }
  pt.patches.forEach(o=>o.visible=false);
  for(const o of [...pt.sweat,pt.fever,pt.dental,pt.lesion])o.visible=false;
  staticRoom.visible=round.place==='lit';
  contact.visible=seat||lying;
  if(round.role==='tug')chair.visible=contact.visible=false;
 }
}
function zone(spot){
 const active=spot||(shot?.protocol&&shot.spot)||procedure;
 if(story==='p1'&&!storyStep&&!examMode&&active==='talk')return pt.root.localToWorld(vec(.108,.622,.254));
 if(story==='p1'&&!storyStep&&!examMode&&active==='pulse'&&monitor.userData.centre)return monitor.localToWorld(monitor.userData.centre.clone());
 const pos={
  head:engine.isWebGLRenderer&&onFloor()?[0,1.17,.155]:[0,1.403,.29],talk:[-.296,1.187,.243],mouth:[0,1.058,.237],skin:[-.49,.55,.18],
  breath:[.17,.617,.355],ecg:[-.19,.636,.33],belly:[0,.16,.381],balance:[.49,.21,.23],
  hip:[-.263,-.035,.162],knee:[.2,-.02,.5],foot:[.205,-.5,.715],pulse:[.442,.367,.265],sugar:[.295,.48,.66]
 };
 if(active==='surface'||active==='section')return tissue.root.localToWorld(vec(.58,-.021,.151));
 if(active==='chart')return papers.localToWorld(vec(.316,.327,.088));
 if(active==='shoulder')return pt.patches[examPart===2?1:0].localToWorld(vec(0,0,.03));
 if(active==='heel')return pt.red.localToWorld(vec(0,0,0));
 if(active==='pupils')return pt.eyelids[1].localToWorld(vec(.09,.04,.05));
 if(active==='arms')return pt.arms[0].localToWorld(vec(.04,0,.48));
 if(active==='edema')return pt.legs[1].ankle.localToWorld(vec(0,story==='pe'?-.2:-.336,.17));
 if(active==='scan')return pt.root.localToWorld(vec(-.118,.254,.415));
 if(active==='grip')return pt.grip.localToWorld(vec(.12,.05,.083));
 if(active==='walk')return pt.root.localToWorld(vec(-.51,.21,0));
 if(onFloor()&&examPart>=2)return pt.legs[0].knee.localToWorld(vec(0,-.55,.27));
 if(active==='rx')return papers.localToWorld(vec(0,0,.1));
 if(active==='sugar'&&propsExam.meter.visible)return propsExam.meter.localToWorld(vec(0,.35,0));
 if(active==='water')return water.localToWorld(vec(0,.27,0));
 if(active==='meal')return plate.localToWorld(vec(0,.19,0));
 if(active==='foot'||active==='knee')return pt.legs[onFloor()?0:1].knee.localToWorld(vec(0,active==='foot'?-.49:0,.165));
 return pt.root.localToWorld(vec(...(pos[active]||[0,.62,.3])))
}
function motion(t,ms,frame){
 const elapsed=reduced.matches?100:(ms-examStart)/1000;
 const {root,body,head,arms,legs,openLip}=pt,exam=!!examMode,settle=smooth(elapsed*2.4);
 const lying=onFloor(),seat=assisted()||(seatedCases.includes(story)||salon.visible)&&!bedSet.visible;
 root.rotation.set(0,0,0);root.position.set(0,1.24,.375);
 contact.position.set(0,.054,1.08);contact.scale.set(1,1,1);
 if(walking)return;
 for(const leg of legs){leg.shoe.rotation.set(0,0,0);leg.shoe.position.set(0,0,0)}
 if(round&&!lying&&!bladderScan())return;
 if(lying){
  // Supine and still. Only the camera moves during inspection.
  root.position.set(0,.345,1.51);root.rotation.set(-pi/2,0,0,'YXZ');
  body.rotation.set(-.018,0,0);head.rotation.set(.035,0,0);
  if(!reduced.matches)body.scale.z=1+(shot?.spot==='pulse'?.095:.044)*sin(t*1.72);
  if(shot?.spoken&&!reduced.matches&&ms<actUntil){
   openLip.visible=true;openLip.scale.y=.035+.02*sin(t*21);
  }
  legs.forEach(({thigh,knee,side},i)=>{
   thigh.rotation.set(.149,i?0:-.91,side*.112,'ZXY');
   knee.rotation.x=i?.095:.15;
   thigh.position.y=i?0:.142;
   // Rest the forearm next to the hip. No prescribed movement in a suspected fracture.
   arms[i].rotation.set(i?1.84:1.79,side*(i?.26:.14),-side*.109,'XYZ')
  });
  pt.wrists[1].rotation.z=pi;
  contact.scale.set(1.05,2.1,1);
  if(fallWrap?.visible){
   const moved=smooth(elapsed*2.7),pulse=shot?.spot==='pulse'?moved:0,hip=shot?.spot==='hip'?moved:0;
   fallWrap.scale.z=1-.55*pulse-.4*hip;
   fallWrap.position.y=.653-mat.position.y+(reduced.matches?0:.008*sin(t*1.72));
   fallWrap.position.z=1.164-mat.position.z+.945*pulse-.21*hip
  }
 }else if(seat){
  const standing=story==='stand'&&storyStep===0&&examMode==='armed';
  const up=standing?1:0, recoil=story==='fear'&&exam?.5+.5*sin(t*3):0;
  root.position.set(0,.729+.533*up,.705+.48*up);
  body.rotation.x=-.02-.21*recoil;
  root.rotation.z=story==='stand'&&up>.96?.065*sin(t*3):0;
  legs.forEach(({thigh,knee,side},i)=>{
   const flexion=!up&&['footDM','heel','knee'].includes(story)?1.431:1.52;
   thigh.position.y=0;thigh.rotation.set(-flexion*(1-up),0,0);
   knee.rotation.x=flexion*(1-up);
   if(i===1&&story==='heel')knee.rotation.x-=.4;
   if(story==='heel'&&i===1&&shot?.spot==='heel')knee.rotation.x-=.91*(reduced.matches?1:smooth(elapsed*1.72));
   if(story==='footDM'&&i===0&&procedure==='foot')knee.rotation.x-=1.1*(reduced.matches?1:smooth(elapsed*1.28));
   arms[i].rotation.set(.114-.35*recoil,side*.35,0)
  });
  if(pt.grip.visible){
   arms[1].rotation.set(-.21,-.19,0);
   const closing=examPart>=2?sin(pi*clamp1(elapsed/.95)):0;
   const load=[0,0,13,14,12][examPart]||0;
   pt.jaw.position.x=.15-.083*closing;pt.needle.rotation.z=1.31-load*.117*smooth(elapsed*2.7)
  }
  if(pt.red.visible)pt.red.material=examPart===2?pressureTint:restingTint;

 }else{
  if(supine()){
   root.position.set(0,1.703,1.69);root.rotation.set(-pi/2,0,0,'YXZ');
   body.rotation.x=-.04;head.rotation.x=.04;
   arms.forEach((a,i)=>a.rotation.set(1.622,i?.168:-.168,0));
   legs.forEach(({thigh,knee,side})=>{thigh.position.y=0;thigh.rotation.set(-.055,0,.057*side);knee.rotation.x=.148})
  }
  if(['lung','fluid','pe','sepsis','swallow','p11','pump'].includes(story)){
   const r=story==='pump'?(storyStep===8?6:26):story==='p11'?(storyStep>=4?14:8):story==='lung'?32:24,h=sin(t*r*pi/30);
   body.scale.z=1+.1*h;body.rotation.x+=.051*h;
   arms[1].rotation.x=-.45+.09*h;openLip.visible=true;openLip.scale.y=.035+.02*h;
   if(story==='swallow'&&storyStep===0)head.rotation.x+=.14*Math.max(0,cos(t*6))**4
  }
  if(!supine()&&['p1','anti','stool','agitation','comfort'].includes(story)&&mood!=='calm'&&mood!=='well'){
   body.rotation.x=.118+.084*sin(t*2);head.rotation.x=.185;arms[0].rotation.x=.13;arms[0].rotation.y=.62
  }
  if(story==='p0'&&storyStep===0&&mood==='agit'){
   let push=Math.max(0,sin(t*3.65));arms[1].rotation.x=-1.18+1.04*push;body.rotation.y=.19*cos(t*3.65);head.rotation.y-=.37*push
  }
  if(story==='stroke'){
   if(examPart>=3||storyStep>=2||examMode==='done'){arms[0].rotation.x=-.58+1.49*smooth(elapsed/1.82);arms[1].rotation.x=-.58}
   if(examPart>=2||storyStep>=2||examMode==='done')pt.lips.forEach((l,j)=>l.position.y+=.101*(j/8)**2-.036)
  }
  if(story==='mixed'&&storyStep<7){head.rotation.y=.48*sin(t*1.1);pt.irises.forEach(a=>a.position.x=.042*sin(t*3.1))}
  if(story==='quiet'&&examPart>1){pt.eyelids.forEach(e=>e.scale.y=examPart===2?.86:.09);head.rotation.x=examPart===2?.025:.31}
  if(story==='p11'&&examPart===2){let ph=cos(4*pi*clamp1(elapsed/3.75));body.scale.z=1.04-.16*ph;body.rotation.x=.084*ph}
  if(story==='p0'&&!supine()&&storyStep>=1&&mood==='agit'){arms[1].rotation.x=-.23;arms[0].rotation.x=-.33;head.rotation.y=.034*sin(t*2.1)}
  if(story==='p1'&&examMode==='done'&&!supine()){body.rotation.x=.14;arms[0].rotation.x=.24}
  if(story==='patch'&&examPart>=2){body.rotation.y=0;head.rotation.y=0;
   arms[0].rotation.x=arms[1].rotation.x=.219;
   for(const sleeve of pt.sleeves){sleeve.scale.y=.35;sleeve.position.y=.019}
  }

  if(story==='sip'||story==='heat'){arms[1].rotation.x=-.18+.16*sin(t*2.4);arms[1].rotation.y=.58;head.rotation.y+=.21}
  else if(plate.visible){head.rotation.x=.15+.11*sin(t*1.9);arms[1].rotation.x=-.61-.37*sin(t*1.9)}
 }
 if(water.visible){
   if(story==='sip')cupMotion(water,pt,elapsed,examPart,examMode==='armed',examMode==='done'||storyStep>0,reduced.matches);
   else{
     water.position.set(.66,plate.visible?1.716:1.54,1.58);water.rotation.set(0,0,0);
     const {liquid,level}=water.userData;liquid.scale.y=level.scale.y=1;liquid.position.y=level.position.y=.184
   }
 }
 if(papers.visible){papers.position.set(.387,1.96-(1-settle)*.39,1.651);papers.rotation.set(-.271,-.194,-.042)}
 const pressure=instruments.visible&&instruments.children[2].visible;
 if(pressure){pt.sleeves[1].scale.y=.395;pt.sleeves[1].position.y=.045}
 instruments.rotation.set(0,0,0);
 if(instruments.visible){
  if(shot?.spot==='scan')instruments.position.copy(zone('scan'));
  else if(shot?.spot==='neck')instruments.position.copy(pt.root.localToWorld(vec(.124,.87,.13)));
  else if(pressure)return; // Ajuster au bras après l’animation respiratoire.
  else instruments.position.copy(zone());
  instruments.position.z+=(1-settle)*.87;
  instruments.position.x+=(1-settle)*.84;
  if(shot?.spot==='scan')instruments.position.x+=.061*sin(t*3);
 }
}


let angle=.503,tilt=.321,scale=1,aim=.503,aimY=.321,zoom=1,look=0,pdown=null,dragged=false,actUntil=0,listen=null,focus=0,rxVisible=false,zoomNow=1;
const nailTint=new T.Color(0xffc7ba),refillTint=new T.Color(0xffeed9);
function clinicalMotion(t,ms){
 const elapsed=(ms-examStart)/1000,slow=reduced.matches;
 const observed=examMode==='observed',light=observed&&procedure==='pupils';
 const danger=story==='trauma'&&storyStep>=4;
 const temp=Number(vitals[4])||37;
 const sweating=(story==='sugar'&&storyStep<6&&mood!=='well')||story==='low'&&storyStep<=1||story==='p12'&&storyStep<=4;
 pt.sweat.forEach((g,j)=>{
  g.visible=sweating;if(!sweating)return;
  const f=slow?.42:((elapsed*.55+j*.27)%1);
  g.position.y=.23-.46*f;g.position.z=.342-(j>>1)*.056-.04*(f-.5)**2;
  g.scale.setScalar(slow?1.2:.26+1.26*sin(pi*f));
 });
 pt.fever.visible=temp>=38.3&&(!observed||['head','talk'].includes(procedure));
 pt.dental.visible=story==='plate'&&observed&&procedure==='mouth';
 if(pt.dental.visible){
  pt.dental.scale.y=slow?1:.05+.95*smooth((elapsed-.24)/.54);
  pt.head.rotation.set(-.024,.027,0);pt.openLip.visible=false;
 }
 // Recoloration lente illustrée, sans score chronométré.
 const refill=observed&&procedure==='pulse'&&['loss','sepsis'].includes(story);
 propsExam.touch(pt,observed&&procedure==='pulse'&&onFloor()&&!shot?.spoken,refill,elapsed,slow,smooth);
 for(const [j,tip] of pt.fingertips.entries()){
  if(refill&&j===1){
   const pale=slow?.62:smooth((elapsed-.57)/.49)*(1-smooth((elapsed-1.67)/3.56));
   tip.material.color.set(pt.skin).lerp(refillTint,.19+.76*pale);
  }else tip.material.color.set(pt.skin).lerp(nailTint,.29);
 }
 pt.column.scale.y=slow?1:.76+.2*smooth(elapsed);
 pt.column.position.y=-(1-pt.column.scale.y)*.17;
 pt.lesion.visible=story==='footDM'&&storyStep<5&&procedure!=='hip';
 for(let j=0;j<2;j++){
  const sweep=slow?1:(.5-.5*cos(elapsed*3));
  const poor=danger&&j===0;
  let p=light?(poor?1.12-.06*sweep:.92-.52*sweep):1;
  pt.pupils[j].scale.set(.052*p,.065*p,.022);
  pt.lights[j].visible=light&&(slow||sweep>.3);
  if(light){
   pt.eyelids[j].scale.y=1;pt.irises[j].position.x=0;pt.head.rotation.set(0,0,0)
  }
  if(story==='trauma'&&observed&&procedure==='arms'){
   const drift=danger&&j===1?(slow?1:smooth((elapsed-.84)/1.28)):0;
   const lift=(slow?1:smooth(elapsed/.59))*(1-.95*drift);
   pt.shoulders[j].rotation.x=-1.38*lift;
   pt.arms[j].rotation.set(1.38*lift-.14+.41*drift,(j?1:-1)*.15,0);
   pt.eyelids[j].scale.y=.86;
  }
  if(story==='trauma'&&danger&&shot?.spoken){
   pt.eyelids[j].scale.y=slow?.51:.16+.55*Math.exp(-elapsed*.55);
   pt.head.rotation.x=.13;pt.openLip.visible=!slow&&ms<actUntil;
   pt.openLip.scale.y=.035+.02*sin(t*16);
  }
  if(story==='trauma'&&procedure==='head'&&observed)pt.eyelids[j].scale.y=danger?(slow?.42:.08+.69*Math.max(0,sin(elapsed*2))):1;
  const leg=pt.legs[j];
  examenGenou(leg,story==='knee'&&observed&&['knee','foot'].includes(procedure),pt.skin);
  if(observed&&['sodium','heat','sepsis','mixed','quiet'].includes(story)&&['head','talk'].includes(procedure)){
   const alert=slow?.42:Math.exp(-elapsed*.88);
   pt.eyelids[j].scale.y=.14+.85*alert;
   pt.head.rotation.x=.21-.2*alert;
  }
  if(observed&&['comfort','agitation','anti','stool','knee'].includes(story)){
    const guard=slow?.7:smooth(elapsed*2);
    pt.brows[j].rotation.z=(j?-1:1)*.39*guard;
    pt.head.rotation.x=.18*guard;
    pt.eyelids[j].scale.y=1-.48*guard;
    pt.arms[0].rotation.x=-.2+.65*guard;
    pt.arms[0].rotation.y=.88*guard;
  }
  if(observed&&procedure==='pulse'&&['loss','sepsis'].includes(story)){
    pt.arms[1].rotation.set(-.674,.276,-.027);
  }
  leg.foot.visible=story==='footDM'||story==='heel'||story==='knee'||onFloor();
  leg.shoe.visible=!leg.foot.visible;
  leg.ankle.visible=story==='fluid';
  leg.knee.scale.set(story==='pe'&&j===1?1.19:1,1,story==='pe'&&j===1?1.16:1);
  leg.mark.visible=story==='fluid'&&procedure==='edema';
  if(leg.mark.visible){const pressure=slow?.7:smooth(elapsed*2.7)*(1-.68*smooth((elapsed-1.6)/2));leg.mark.position.z=.166-.004*pressure;leg.mark.scale.x=.023+.023*pressure}
 }
 if(['fluid','pe','lung','sepsis'].includes(story)&&mood!=='well'){
  const r=story==='lung'?32:24,h=slow?.65:sin(t*r*pi/30);
  pt.body.scale.z=1.09+.13*h;pt.body.rotation.x=.066+.049*h;
  pt.openLip.visible=true;pt.openLip.scale.y=.043+.024*h;
  pt.arms[0].rotation.x=-.41+.09*h;
 }
 if(instruments.visible&&instruments.children[2].visible){
  const shoulder=pt.shoulders[1],settled=slow?1:smooth(elapsed*2.35);
  instruments.position.copy(shoulder.localToWorld(vec(.041,-.212,.009)));
  shoulder.getWorldQuaternion(instruments.quaternion);instruments.rotateZ(.19);
  instruments.position.addScaledVector(vec(.39,.21,.23),1-settled);
 }
 if(story==='swallow'&&examMode==='armed'){
  const cough=slow?0:Math.pow(Math.max(0,Math.sin(elapsed*7.9)),6)*(1-smooth((elapsed-1.42)/.26));
  pt.head.rotation.x+=examPart===2?.104*cough:-.055;
  pt.openLip.visible=true;
  pt.openLip.scale.y=examPart===2?.042+.058*cough:.042+(slow?0:.024*Math.sin(t*21.2));
  pt.body.rotation.x+=.112*cough
 }
 if(story==='comfort'&&observed&&procedure==='arms'){
  // Montrer le geste de protection sans refaire un soin douloureux.
  const raised=slow?1:smooth((elapsed-.19)/.68);
  pt.shoulders[1].rotation.x=-.57*raised;
  pt.arms[1].rotation.set(-.42*raised,-.227*raised,.051);
  pt.wrists[1].rotation.x=-.495*raised;
 }
 if(story==='stroke'&&salon.visible){
  if(examMode==='armed'&&examPart===4){pt.openLip.visible=true;pt.openLip.scale.y=slow?.037:.034+.023*sin(t*16.43)}
  if(examMode==='armed')pt.head.rotation.set(0,.012,0);
  if(examPart>=2||storyStep>=2)pt.lips.forEach((l,j)=>l.position.y+=.101*(j/8)**2-.036);
  if(examPart>=3||storyStep>=2){
   // La chute n'est jouée qu'une fois. L'asymétrie persiste pendant l'entretien.
   const show=examPart===3&&examMode==='armed'&&!slow;
   const drift=show?smooth((elapsed-.84)/1.28):1;
   pt.arms.forEach((arm,j)=>{
    const down=j===0?drift:0;
    const raise=examPart===3?(show?smooth(elapsed/.59):1):0;
    const lift=1.38*raise*(1-.95*down);
    pt.shoulders[j].rotation.x=-lift;
    arm.rotation.set(lift-.14+.41*down,(j?1:-1)*.15,0);
   });
  }
 }
}
function animatePatient(t){
 const {head,arms,eyelids,brows,lips,openLip,body,irises,spots}=pt;
 let agitated=mood==='agit'||mood==='panic',sleep=mood==='sleep',trem=mood==='tremor',dizzy=mood==='dizzy'||mood==='sick',low=mood==='sad',bad=dizzy||trem||agitated||low||mood==='rash',happy=mood==='well',talk=performance.now()<actUntil&&(!sleep||story==='quiet');
 body.rotation.x=-.109+sin(t*(agitated?3.5:2))*.016+(dizzy?.092:0);body.rotation.z=trem?.012*cos(20*t):0;
 head.rotation.y=angle*.68+sin(t*1.6)*.059+(agitated?.245*sin(t*3.4):sleep?-.15:trem?.027*sin(t*17):0);
 head.rotation.z=sin(t*1.7)*.036+(agitated?.068*cos(t*3.1):dizzy?.114:sleep?-.16:0);
 head.rotation.x=(sleep?.13:dizzy?.174:low?.066:-.023)+.027*sin(t*1.85)+(talk?.042*cos(t*8):0);
 arms.forEach((a,i)=>{a.rotation.x=(bad?-.079:.071)-.029*sin(t*2.7)+(agitated?-(.62+.54*sin(t*3.1+i*3)):trem?-.51+.063*cos(t*23+i*2):talk&&i===1?-.71+.154*sin(t*4.4):0);a.rotation.z=(i?1:-1)*.07+(trem?.09*sin(22*t):0);
 // En mouvement réduit, ne pas figer le clignement à sa première image.
 const blink=reduced.matches?0:Math.pow(Math.max(0,cos(t*1.94)),150);
 eyelids[i].scale.y=sleep?.058:Math.max(.063,(dizzy?.76:low?.8:1)-blink);
 irises[i].position.x=.017*sin(.63*t)+(agitated?.009*cos(t*6):0);
 brows[i].rotation.z=(i?1:-1)*(agitated?.356:bad?-.31:-.063);
 brows[i].position.y=.151+(talk?.026*cos(t*6):.01*sin(t*3))+(bad?.019:0)
 });
 lips.forEach((a,j)=>a.position.y=((j-4)/4)**2*(happy?.047:bad?-.036:.017));openLip.visible=talk||agitated;openLip.scale.y=talk?.037+.028*sin(t*20):.019;
 spots.forEach(o=>o.visible=mood==='rash');
 body.rotation.y=0;body.scale.z=1;arms.forEach(a=>{a.rotation.y=0;a.rotation.z=0});
 pt.bracelet.visible=!salon.visible;pt.wrists[1].rotation.z=0;pt.wrists[1].rotation.x=0;
 pt.hands.forEach((a,j)=>a.rotation.set(0,j?.065:-.065,0));
 pt.shoulders.forEach(a=>a.rotation.set(0,0,0));pt.sleeves.forEach(s=>{s.scale.y=1;s.position.y=0})
}
function changePatient(i){if(pt){room.remove(pt.root);pt.root.traverse(m=>{if(m.geometry?.type==='TubeGeometry'||m.material===joinedMaterial)m.geometry.dispose();if(pt.fingertips.includes(m))m.material.dispose()})}pt=patient(i);current=i}
let pins=[],overlay=document.querySelector('#pins');
function point(x,y,z){let a=vec(x,y,z).project(camera);return [(a.x+1)*canvas.clientWidth/2,(1-a.y)*canvas.clientHeight/2]}
let cameraSize,drawnFilm,drawnFrame,lastShadow=-Infinity;
let motionStart=0,paintedRest=false,pixels=1,shadowScene='';
const targetRatio=renderBudget();
const fixedViews=new Set(['reins','diurese','collecteur','tiroir','lot','bonExamen','doseNote','gcsNote','portion','bpDiff']);
function resolution(t,moving,restart){
 if(!engine.isWebGLRenderer)return;
 const normal=clamp(window.devicePixelRatio,1,compact?1.4:1.55);
 const ratio=targetRatio(t,moving,pixels,normal,restart);
 const level=moving?targetRatio.niveau():0;
 // Pendant les films de signes, préserver le niveau anatomique du
 // maillage. Seule la surface rasterisée peut baisser sur un GPU lent.
 // Garder les instruments, les textes et la lecture à pleine résolution.
 const clinical=!!(shot||round||activity?.active||cart?.active||decorService?.observing||film&&!film.playing);
 const desired=clinical?Math.max(1,ratio):ratio;
 if(canvas.dataset.qualite!==String(level))canvas.dataset.qualite=level;
 if(engine.getPixelRatio()!==desired)engine.setPixelRatio(desired)
}
let sizePending=true;
function requestResize(){sizePending=true}
function resize(){
 let W=view.clientWidth,H=view.clientHeight;if(!W||!H)return;let p=document.querySelector('#drawer'),desk=innerWidth>850;
 if(W<innerWidth-5)desk=false;let width=desk?W-p.offsetWidth-16:W,aspect=width/H;
 const nextSize=[W,H,width].join('/');if(cameraSize===nextSize)return;cameraSize=nextSize;drawnFilm=null;
 pixels=W*H;
 let span=Math.max(desk?4.18:3.88,(desk?5.85:5.09)/aspect);
 if(desk&&H<625)span=Math.max(span,4.72);
 if(!desk&&aspect<1.17)span=4.77/aspect;
 camera.aspect=aspect;camera.fov=360/pi*Math.atan(span/(2*7.42));camera.setViewOffset(width,H,0,0,W,H);camera.updateProjectionMatrix();engine.setSize(W,H,false);
 return true;
}
function tick(tms){
 requestAnimationFrame(tick);
 if(document.hidden||view.parentElement.hidden||document.body.classList.contains('practiceOnly')||document.getElementById('modal').open)return;
 // Le changement de taille efface le canevas. Toujours le repeindre dans
 // la même image, y compris au retour du panneau de correction sur mobile.
 const requested=sizePending;
 if(requested)resize();sizePending=false;
 if(cart?.active){
   if(cart.frame(tms,requested,engine.isWebGLRenderer)){
     resolution(tms,cart.moving,requested);
     const patches=cart.scene.getObjectByName('controle-patchs')?.dossierPatient;
     const render=()=>engine.render(cart.scene,cart.camera);
     if(patches&&patches.root.parent?.visible)planPatient(patches,true,tms*.001,reduced.matches,false,render);
     else render()
   }
   return
 }
 const direct=!!(pdown||activity?.dragging);
 const chasing=Math.abs(aim-angle)+Math.abs(aimY-tilt)+Math.abs(zoom-scale)+Math.abs(focus-look)>.001;
 const age=visibleTime.now(tms)-motionStart;
 const reading=round&&!round.playing&&(round.still||!round.answered&&fixedViews.has(round.role));
 const examining=shot&&tms-sweepBegan<(comparaison(story,storyStep,procedure)?3970:2350);
 // La dernière image est nette et reste composée pendant la lecture. Ne
 // jamais l'effacer sans peindre celle qui la remplace (rotation, retour).
 const parole=!reduced.matches&&sound.speaking;
 const atRest=!parole&&!direct&&!decorService?.moving&&!!(reading||!activity?.active&&(
   film?!film.playing&&film===drawnFilm&&drawnFrame===film.fraction:
   !chasing&&!round?.playing&&(
     reduced.matches||scene&&!examining&&age>(storyStep===5?640:3430)||
     round&&age>5700&&!['scope','resp'].includes(round.role)
   )
 ));
 if(!requested&&atRest&&paintedRest)return;
 const active=!atRest&&(parole||film?.playing||decorService?.moving||activity?.active||examMode||tms<actUntil||chasing||age<1800||!!scene);
 const interval=direct?14:engine.isWebGLRenderer?(active?15:48):65;
 if(!requested&&!atRest&&tms-lastDraw<interval)return;
 paintedRest=atRest;
 resolution(tms,!atRest&&!reduced.matches,requested);
 if(engine.isWebGLRenderer){
   // The patient stays at rest in this story. Redraw contact shadows on a
   // change of scene or action, rather than recalculating the entire set per frame.
   const quality=Number(canvas.dataset.qualite);
   const signature=[story,storyStep,round?.role,procedure,quality].join('/');
   if(lastShadow<examStart||signature!==shadowScene||!scene&&quality<2&&
       (tms-lastShadow>(quality===1?415:decorService?.moving?61:220)||film&&!film.playing)){
     shadowScene=signature;
     engine.shadowMap.needsUpdate=true;lastShadow=tms;
   }
 }
 let t=tms/1000;let mix=1-Math.exp(-Math.min((tms-lastDraw),100)*.009);lastDraw=tms;
 angle+=(aim-angle)*mix;tilt+=(aimY-tilt)*mix;scale+=(zoom-scale)*mix;look+=(focus-look)*mix;
 let target=vec(-.02-look*.57,1.94+.28*(scale-1)+(innerWidth<=850?.13:0),.57);
 if(onFloor())target.set(0,.53,compareView?1.48:.96);
 else if(supine())target.set(0,1.66,1.28);else if(!bedSet.visible)target.set(0,1.49,.96);
 if(film&&!onFloor()){
   if(procedure==='walk')target.set(0,1.3,1.14);
   else target.set(0,bedSet.visible?2.08:1.41,bedSet.visible?.59:.88);
 }else if(examMode==='observed'&&!onFloor()){
   const seated=!bedSet.visible;
   const nearLeg=['edema','foot','knee'].includes(procedure);
   target.set(0,nearLeg?(procedure==='knee'?.96:.34):procedure==='pupils'?(seated?2.08:2.61):procedure==='arms'||procedure==='breath'?(seated?1.41:1.95):(seated?1.58:2.15),nearLeg?1.38:seated?.87:.55)
 }
 let d=7.42/scale;
 if(scene){
   const lab=storyStep===5;
   if(lab)target.set(0,1.54,5.46);
   else if(onFloor())target.set(0,.61,1.06);
   else target.set(0,storyStep===9?1.27:1.81,storyStep===9?.75:1.41);
   const span=2*Math.tan(camera.fov*pi/360);
   d=Math.max((lab?6.42:onFloor()?4.97:5.09)/span,(lab?4.67:storyStep===2?3.89:5.12)/(span*camera.aspect));
 }
 camera.position.set(target.x+d*sin(angle)*cos(tilt),target.y+d*sin(tilt),target.z+d*cos(angle)*cos(tilt));camera.lookAt(target);camera.updateMatrixWorld();
 const frame=film?.frame(tms);drawnFilm=film;drawnFrame=frame;
 const poseTime=film?frame*5:reduced.matches?0:t;
 const examStamp=examStart+Math.max(0,visibleTime.now(tms)-visibleExam);
 animatePatient(poseTime);motion(poseTime,examStamp,frame);if(!round)clinicalMotion(film?poseTime:t,film?examStart+poseTime*1000:examStamp);
 if(film){
   poseSign(story,pt,frame,film.spontaneous);
   if(story==='fracture'){
     // Move the camera alone. Do not animate movement of a suspected fracture.
     const k=smooth(frame);
     const d=7.42/(.94+.13*k),a=.39*(1-k),e=.86+.56*k;
     camera.position.set(target.x+d*sin(a)*cos(e),target.y+d*sin(e),target.z+d*cos(a)*cos(e));
     camera.lookAt(target);camera.updateMatrixWorld();
   }
 }
 pt.express();
 const fixedScan=bladderScan()&&(reduced.matches||round?.still||examMode==='done');
 if(bladderScan()&&propsExam.readScan(story,fixedScan?13:(examStamp-examStart)/1000)&&shot.onReading){
   const announce=shot.onReading;shot.onReading=null;announce()
 }
 steadyHands.show(pt,{id:story,spot:shot?.spoken?null:shot?.spot,mode:examMode,n:examPart,elapsed:(examStamp-examStart)/1000,
  probe:instruments,scan:propsExam.scan,meter:propsExam.meter,papers,water,slow:reduced.matches||fixedScan});
 if(bladderScan())closeUp(shotBegan+Math.max(0,examStamp-examStart));
 else if(round){
   const elapsed=Math.max(0,(examStamp-examStart)/1000);
   roundScene.frame(pt,camera,elapsed,reduced.matches);
   if(round.role==='scope'||round.role==='resp')scope.frame(camera,round.still||reduced.matches?13:elapsed,round.monitor,round.rates)
 }
 else if(walking){
   const duration=gaitSeconds[story];
   const u=film?frame:examMode==='done'||reduced.matches?1:clamp1((examStamp-examStart)/(1000*duration));
   const gait=track.frame(pt,camera,story,u);
   readTrack?.(duration*u,gait.step/1.8);
 }else if(shot)closeUp(tms);
 if(!round&&bedSet.visible&&(tms-lastTrace>32||lastTrace<0||film&&!film.playing)){monitorUpdate(poseTime);lastTrace=tms}
 if(overlay.firstElementChild?.classList.contains('talkList')){
   const width=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0);
   overlay.firstElementChild.style.width=Math.min(648,width-20)+'px';
   overlay.firstElementChild.style.left=width/2+'px';
 }
 if(engine.isWebGLRenderer){
   decorService?.frame({story,step:storyStep,round,shot,still:reduced.matches,ms:visibleTime.now(tms),camera,drag:direct&&dragged||film||scene||walking,mode:examMode});
 }
 const inspecting=!!decorService?.observing;
 if(overlay.dataset.observing!==String(inspecting)){
   overlay.dataset.observing=String(inspecting);
   overlay.style.visibility=inspecting?'hidden':''
 }
 const calme=decorService?.cinema&&!overlay.contains(document.activeElement)&&!overlay.matches(':hover');
 overlay.style.opacity=calme?'.27':'';
 if(!inspecting&&overlay.firstElementChild?.dataset.spot){
  const w=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth:0);
  const placed=[];
  for(const [j,el] of [...overlay.children].entries()){
   let [x,y]=point(...zone(el.dataset.spot).toArray());

   const chambre=story==='p1'&&!storyStep;
   const dx=chambre&&j===1&&w<460?0:(chambre?1:(j%2?1:-1))*Math.min(chambre?64:56,w*.16);
   let a=clamp(x+dx,25,w-25),b=clamp(y,54,canvas.clientHeight-25);
   for(const [ox,oy] of [[dx,0],[dx,47],[dx,-47],[-dx,0],[-dx,47],[-dx,-47],[dx,94],[dx,-94]]){
     const u=clamp(x+ox,25,w-25),v=clamp(y+oy,54,canvas.clientHeight-25);
     if(placed.every(([px,py])=>Math.hypot(u-px,v-py)>46)){a=u;b=v;break}
   }
   placed.push([a,b]);
   el.style.transform='translate3d('+Math.round(a)+'px,'+Math.round(b)+'px,0) translate(-50%,-50%)';
   el.style.setProperty('--leader',Math.hypot(x-a,y-b)+'px');el.style.setProperty('--theta',Math.atan2(y-b,x-a)+'rad');
  }
 }
 if(examMode==='armed'&&overlay.firstElementChild){
  let [x,y]=point(...zone().toArray());
  let w=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth:0);
  overlay.firstElementChild.style.transform='translate3d('+Math.round(clamp(x+(x>w*.5?-45:45),31,w-31))+'px,'+Math.round(clamp(y,58,canvas.clientHeight-42))+'px,0) translate(-50%,-50%)';
 }
 if(pins.length&&!view.classList.contains('advancedChat')){
  // Dégager le visage et les constantes. Les cibles ne doivent pas
  // glisser sous le doigt pendant les mouvements de la caméra.
  const w=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0);
  const side=w<420?9:17;
  const room=document.getElementById('room'),hud=document.getElementById('hud');
  const top=room.offsetTop+room.offsetHeight+9,low=hud.offsetTop-6;
  const mid=(top+low)*.5;
  for(const [j,[pin,x,y,z]] of pins.entries()){
    const H=pin.offsetHeight*.5,W=pin.offsetWidth*.5;
    const a=j?w-side-W:side+W;
    const b=w<525?[mid-11,top+H,low-H][j]:
     clamp(point(x,y,z)[1],j===2?mid+6+H:top+H,j===1?mid-6-H:low-H);
    pin.style.transform='translate3d('+Math.round(a)+'px,'+Math.round(b)+'px,0) translate(-50%,-50%)'
  }
 }
 activity?.frame(tms,canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0),canvas.clientHeight,inspecting||decorService?.cinema);
 if(scene)fallSet.frame(tms,camera);
 const draw=()=>{
   if(scene)fallSet.align(canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0),canvas.clientHeight);
   // Sur un appareil en difficulté, seuls les objets fixes participent à
   // l'ombre de la pièce. Les appuis au sol suivent encore les personnages.
   const hidden=[];
   if(engine.isWebGLRenderer&&engine.shadowMap.needsUpdate&&canvas.dataset.qualite==='2'){
     room.traverseVisible(m=>{
       if(m.castShadow&&(m.isSkinnedMesh||m.userData.part&&m.userData.part!=='fixe')){
         hidden.push(m);m.castShadow=false
       }
     })
   }
   acoustique.listen(camera,decorService?.ecran);
   try{engine.render(room,camera)}finally{for(const m of hidden)m.castShadow=true}
 };
 if(engine.isWebGLRenderer){
   const comparing=!!shot&&examMode==='observed'&&comparaison(story,storyStep,procedure);
   const visitSign=round?.indice&&!round.answered;
   const when=film?poseTime:comparing?Math.max(0,(tms-sweepBegan)/1000):Math.max(0,(examStamp-examStart)/1000);
   const label=document.getElementById('soinPhase');
   if(label){
    const text=reduced.matches?'Pendant le soin':when<.63?'Au repos':when<2.49?'Pendant le soin':'Après l’arrêt';
    if(label.textContent!==text)label.textContent=text
   }
   renderEquipe(canvas,visibleTime.now(tms)/1000,reduced.matches,()=>renderPatient({pt,canvas,story,storyStep,examPart,procedure,round,film,examMode,signalFrame:frame,shot,bed:bedSet.visible&&!walking&&!assisted()&&(!shot||comparing||shot.spot==='skin'&&story==='p12'),accueil:canvas.dataset.chambre==='accueil',releve:decorService?.temps||0,i:current,look:looks[current%looks.length],width:builds[current%builds.length],woman:looks[current%looks.length][0],walk:walking||round?.role==='tug',lying:onFloor()||supine(),calm:mood==='well'||mood==='calm',still:reduced.matches,age:reduced.matches?0:when,t:reduced.matches?0:visibleTime.now(tms)/1000},anchor=>{
    if(anchor&&shot&&!round&&!walking&&!film)closeUp(tms,anchor);
    if(anchor&&visitSign){
     const u=reduced.matches?1:smooth((when-.12)/.65)*(1-smooth((when-3.8)/1.44));
     const span=2*Math.tan(camera.fov*pi/360);
     const width=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0);
     const dist=Math.max(1.287,1.13*canvas.clientHeight/width)/span;
     const goal=anchor.eye.clone();goal.y-=.151;
     const target=goal.clone().addScaledVector(vec(-.103,.117,1).normalize(),dist);
     const before=camera.position.clone(),q=camera.quaternion.clone();
     camera.position.copy(target);camera.lookAt(goal);
     camera.quaternion.slerp(q,1-u);
     camera.position.lerp(before,1-u);camera.updateMatrixWorld()
    }
    if(anchor&&film&&(story==='comfort'||story==='low')){
      const soin=story==='comfort',f=reduced.matches?.54:frame;
      const open=smooth((f-(soin?.292:.11))/(soin?.536:.511));
      // Cadre fixe pendant la crispation, puis élargissement vers le bras.
      const centre=pt.root.localToWorld(vec(0,(soin?1.269:1.518)-open*.36,.116+.104*open));
      const span=2*Math.tan(camera.fov*pi/360);
      const width=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0);
      const d=Math.max(.944+.943*open,(.936+.63*open)*canvas.clientHeight/width)/span;
      camera.position.copy(centre).addScaledVector(vec(soin?-.188:.177,.128+.066*open,1).normalize(),d);
      camera.lookAt(centre);camera.updateMatrixWorld()
    }
    if(anchor&&story==='p11'&&film){
     // Repère fixe sur le lit pour ne pas compenser l'amplitude respiratoire.
     const center=pt.root.localToWorld(vec(0,.664,.067));
     const span=2*Math.tan(camera.fov*pi/360);
     const available=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0);
     const depth=Math.max(1.994,1.681*canvas.clientHeight/available)/span;
     camera.position.copy(center).addScaledVector(vec(.789,.141,.617).normalize(),depth);
     camera.lookAt(center);camera.updateMatrixWorld();
    }
    draw();
    if(story==='stroke'&&examMode==='armed'&&when>=(examPart===3?2.12:.7)){
     canvas.dataset.examReady=String(examPart)
    }
   }))
 }else draw();
}
function controls(){
 canvas.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||!decorService?.key(e.key))return;
   e.preventDefault();e.stopPropagation()
 });
 let az,el;
 canvas.addEventListener('pointerdown',e=>{if(round||bladderScan()||cart?.pointer('down',e))return;canvas.setPointerCapture(e.pointerId);pdown=[e.clientX,e.clientY];dragged=false;az=shot?pan:aim;el=shot?pitch:aimY;focus=0});
 canvas.addEventListener('pointermove',e=>{if(cart?.pointer('move',e)||!pdown)return;let x=e.clientX-pdown[0],y=e.clientY-pdown[1];dragged||=Math.abs(x)+Math.abs(y)>6;if(film)return;
 if(shot){
   shot.drag=true;pan=clamp(az-x*.008,-1.13,1.13);pitch=clamp(el+y*.005,-.51,.49);
   return
 }
 if(scene){
   if(storyStep!==5){aim=clamp(az-x*.004,-.39,.42);aimY=clamp(el+y*.003,onFloor()?.58:.15,onFloor()?1.48:.56)}
   return
 }
 aim=clamp(az-x*.004,-.85,1.19);aimY=clamp(el+y*.003,.067,onFloor()?1.46:.72)});
 canvas.addEventListener('lostpointercapture',e=>{cart?.pointer('cancel',e);pdown=null});
 canvas.addEventListener('pointercancel',e=>cart?.pointer('cancel',e));
 canvas.addEventListener('pointerup',e=>{pdown=null;if(cart?.pointer('up',e))return;if(dragged||!listen||shot&&!shot.protocol)return;
 let R=canvas.getBoundingClientRect();if(!decorService?.observing&&activity?.touch(e.clientX-R.left,e.clientY-R.top)||shot)return;let ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-R.left)/R.width-1,y:1-(e.clientY-R.top)*2/R.height},camera);
 if(scene)return fallSet.hit(ray,e.clientX-R.left,e.clientY-R.top);
 const touches=root=>ray.intersectObject(root).some(({object})=>{
   for(let p=object;p;p=p.parent)if(!p.visible)return false;
   return true
 });
 if(film){
   if(story==='stroke'){
     const side=pt.shoulders.findIndex(touches);
     if(side>=0)listen('arm:'+side);
   }else if((story==='p11'||story==='lung')&&touches(pt.body))listen('breath');
   return;
 }
 if(round)return;
 if(decorService?.action(ray,camera,pt.root))return;
 if(decorService?.observing)return;
 if(story==='p1'&&!storyStep&&overlay.querySelector('[data-spot]')){
  if(touches(monitor))overlay.querySelector('[data-spot="pulse"]:not(:disabled)')?.click();
  else if(touches(pt.root))overlay.querySelector('[data-spot="talk"]:not(:disabled)')?.click()
 }else if(touches(pt.root))listen('chat');else if(touches(monitor))listen('obs')});
 canvas.addEventListener('wheel',e=>{if(cart?.active)return cart.wheel(e);if(round||film||scene||shot)return;e.preventDefault();zoom=clamp(zoom-e.deltaY*.001,.84,1.51)},{passive:false});
 new ResizeObserver(requestResize).observe(view);
 window.addEventListener('resize',requestResize);
 window.addEventListener('pageshow',requestResize);
 document.addEventListener('visibilitychange',requestResize);
 canvas.addEventListener('webglcontextrestored',()=>{lastShadow=-Infinity;requestResize()});
 reduced.addEventListener?.('change',requestResize);
 document.fonts?.ready.then(requestResize)
}
export function cameraAction(which){
 if(typeof which==='string'&&which.startsWith('piece:'))return decorService?.key(which.slice(6));
 if(['in','out'].includes(which))decorService?.cancel();
 requestResize();
 if(cart?.active)return cart.adjust(which);
 if(which==='signe'&&round?.indice&&!round.answered){
   visibleExam=motionStart=visibleTime.now();examStart=performance.now();
   return
 }
 if(shot&&which==='sweep'){
   sweepBegan=performance.now();shot.drag=false;pan=pitch=0;
   return
 }
 if(shot&&['left','right'].includes(which)){shot.drag=true;pan=clamp(pan+(which==='left'?-.34:.34),-1.13,1.13);return}
 if(which.startsWith('apply:')){
   activity?.apply(+which.split(':')[1]);
   if(story==='p1'&&!storyStep&&which==='apply:1')decorService?.focusScope();
   return
 }
 if(scene&&which==='home'){
  aim=storyStep===5||storyStep===2?0:storyStep===1?-.22:storyStep===8?-.19:.165;
  aimY=storyStep===5?1.54:storyStep===2?1.42:onFloor()?.83:storyStep===9?.38:.279;
  zoom=1;focus=0;return
 }
 if(which==='home'){aim=onFloor()?.23:.503;aimY=onFloor()?.82:.321;zoom=1;focus=0}else if(which==='in'||which==='out')zoom=clamp(zoom+(which==='in'?.17:-.17),.84,1.51);else if(which==='chat'){aim=.295;zoom=1.27;aimY=.232;focus=0;actUntil=performance.now()+3400}else if(which==='obs'){aim=.34;zoom=1.12;focus=1;aimY=.256}}
export function setState(i,m,v){requestResize();if(!pt||i!==current)changePatient(i);mood=m;vitals=v}
export function markers(html,speaker='',spot=''){
 motionStart=visibleTime.now();
 if(walking){walking=false;track.main.visible=false;staticRoom.visible=true;readTrack=null}
 if(round){round=null;roundScene.enter(null)}
 if(pt.earpiece)pt.earpiece.visible=false;
 if(pt.cannula)pt.cannula.visible=false;
 if(pt.glasses){pt.glasses.visible=true;pt.glasses.position.set(0,0,0);pt.glasses.rotation.set(0,0,0)}
 cart?.exit();
 requestResize();propsExam.enter('',null,0);tissue.enter('',null);
 const task=speaker?{speaker,shot:{spot:'talk',spoken:true,role:speaker}}:null;
 if((speaker==='proche'||speaker==='équipe')&&!activity)activity=createActivity({T,props,group,box,ball,cyl,pipe,ring,cross,portrait,shape,batch,view,canvas,camera,zone,point,overlay,reduced,fire:listen});
 // Les accessoires des autres chambres ne doivent pas apparaître pendant l’entretien.
 salon.visible=mat.visible=chair.visible=contact.visible=plate.visible=water.visible=instruments.visible=false;
 activity?.enter(task);
 prepareShot(task);
 if(speaker==='proche')actUntil=0;
 papers.visible=spot==='rx';
 if(papers.visible){papers.position.set(.56,1.928,1.716);aim=.146;aimY=.246;zoom=1.17}

 overlay.innerHTML=html;pins=overlay.firstElementChild?.hasAttribute('data-pack')?[]:[...overlay.children].map((e,i)=>[e,...[[-1.89,2.836,.09],[1.042,2.974,.36],[.12,1.64,2.098]][i]])}
export function start(onLook){
 listen=onLook;staticRoom=group(room,0,0,0);surroundings(staticRoom);bedSet=group(staticRoom,0,0,0);makeBed(bedSet);makeMonitor(bedSet);decor();
 if(document.body.classList.contains('sprint'))activity=createActivity({T,props,group,box,ball,cyl,pipe,ring,cross,portrait,shape,batch,view,canvas,camera,zone,point,overlay,reduced,fire:onLook});
 let hemi=new T.HemisphereLight(0xfff9f1,0xc0d5df,1.61);room.add(hemi);
 let sun=new T.DirectionalLight(0xfff0d7,1.814);sun.position.set(-4,7,3);room.add(sun);
 sun.castShadow=true;const shadowSize=innerWidth<=500?512:innerWidth<=850?768:1024;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.5,far:18});sun.shadow.normalBias=.018;sun.shadow.bias=-.00042;sun.shadow.radius=4;
 let edge=new T.DirectionalLight(0xcfe8ff,.98);edge.position.set(1,4,-4);room.add(edge);
 let fill=new T.DirectionalLight(0xfff4f6,.615);fill.position.set(3,2,4);room.add(fill);
 // À la résolution d'un téléphone, préférer des ombres simples au
 // multi-échantillonnage de la totalité du décor.
 const lowCores=navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=6;
 const options={alpha:false,powerPreference:'high-performance',antialias:!lowCores&&(!compact||window.devicePixelRatio<1.3)};
 let gl=canvas.getContext('webgl2',options);
 if(gl){
 engine=new T.WebGLRenderer({canvas,context:gl,...options});engine.shadowMap.enabled=true;engine.shadowMap.autoUpdate=false;engine.shadowMap.type=T.PCFSoftShadowMap;
 engine.setPixelRatio(clamp(window.devicePixelRatio,1,compact?1.4:1.55));
 batch(staticRoom,sideTable,infusion,bedSet,wallClock,parts.paysage,parts.window,parts.cab,parts.support);
 for(const p of [parts.paysage,parts.window,parts.cab,parts.support,parts.bed,parts.side,parts.seat,parts.scope])batch(p);
 batch(wallClock,hourHand,minuteHand);
 batch(bedSet,monitor,parts.bed);
 for(const p of [infusion,salon])batch(p);
 batch(sideTable,parts.side);
 decorService=service({T,room,canvas,staticRoom,bedSet,chair,plate,sideTable,infusion,monitor,screenTex,parts,group,shade,box,plane,paint,
  refresh(){paintedRest=false;lastShadow=0;engine.shadowMap.needsUpdate=true;requestResize()}
 });
 }else{engine=software(canvas)}
 if(gl)readyPatient(()=>{paintedRest=false;lastShadow=0;engine.shadowMap.needsUpdate=true;requestResize()});changePatient(0);controls();requestAnimationFrame(tick)
}
// CPU rasterizer for browsers with WebGL disabled. Same geometry, depth testing and controls.
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),clip=new T.Matrix4(),vp=new T.Matrix4(),nm=new T.Matrix3(),frustum=new T.Frustum();
 let W,H,img,pixels,zbuf,cacheZ,cacheRGB,last='',ao,soft,SS;
 let careRendering=false;
 let vertices=new Float32Array(150000),depth=new Float32Array(18000);
 // Les très grands plans du sol et des murs peuvent traverser la caméra
 // pendant une inspection. Découper à la profondeur du plan proche avant
 // la division perspective, comme WebGL. Un triangle produit au plus un quad.
 function clipNear(v,a,b,c,out,near){
  let base=out;
  for(let i=0;i<3;i++){
   const j=i===0?a:i===1?b:c,k=i===0?b:i===1?c:a;
   const from=depth[j>>3],to=depth[k>>3];
   if(from>=near){for(let q=0;q<8;q++)v[out++]=v[j+q]}
   if((from>=near)===(to>=near))continue;
   const t=(near-from)/(to-from),u=(1-t)*Math.max(near,from)/near,w=t*Math.max(near,to)/near;
   v[out++]=u*v[j]+w*v[k];v[out++]=u*v[j+1]+w*v[k+1];v[out++]=1/near;
   for(let q=3;q<6;q++)v[out++]=(1-t)*v[j+q]+t*v[k+q];
   v[out++]=u*v[j+6]+w*v[k+6];v[out++]=u*v[j+7]+w*v[k+7];
  }
  return (out-base)/8;
 }
 function setSize(w,h){let ratio=Math.min(1.48,Math.sqrt(970000/(w*h)));W=canvas.width=2*Math.ceil(w*ratio/2);H=canvas.height=2*Math.ceil(h*ratio/2);SS=W/w;
 img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);zbuf=new Float32Array(W*H);cacheZ=new Float32Array(W*H);cacheRGB=new Uint32Array(W*H);ao=new Uint8Array(W*H);soft=new Uint8Array(W*H);last=''}
 function draw(o){
 if(!o.isMesh||!frustum.intersectsObject(o))return;
 let mat=o.material,geom=o.geometry,idx=geom.index?.array,attrs=geom.attributes,coords=attrs.position.array,norm=attrs.normal.array,uv=attrs.uv?.array,n=coords.length;
 const scratch=n/3*8,near=camera.near;
 if(scratch+32>vertices.length){vertices=new Float32Array(scratch+32);depth=new Float32Array(n/3)}
 if(n/3>depth.length)depth=new Float32Array(n/3);
 let v=vertices,M=clip.multiplyMatrices(vp,o.matrixWorld).elements,N=nm.getNormalMatrix(o.matrixWorld).elements;
 let base=mat.color.clone().convertLinearToSRGB(),R=base.r*255,G=base.g*255,B=base.b*255;
 const colors=geom.userData.rgb,winding=o.matrixWorld.determinant()<0?-1:1;
 let tex=mat.map,arr=null,tw=0,th=0;
 if(tex){let src=tex.image;tw=src.width;th=src.height;arr=tex.userData.bytes;
 if(!arr||mat===screenTex)arr=tex.userData.bytes=src.getContext('2d').getImageData(0,0,tw,th).data}
 for(let i=0,j=0,u=0;i<n;i+=3,j+=8,u+=2){
 let x=coords[i],y=coords[i+1],z=coords[i+2],d=M[3]*x+M[7]*y+M[11]*z+M[15],inv=1/Math.max(near,d);depth[i/3]=d;
 v[j]=(1+inv*(M[0]*x+M[4]*y+M[8]*z+M[12]))*.5*W;v[j+1]=(1-inv*(M[1]*x+M[5]*y+M[9]*z+M[13]))*.5*H;v[j+2]=inv;
 if(tex){v[j+6]=uv[u]*(tw-1)*inv;v[j+7]=(1-uv[u+1])*(th-1)*inv;continue}
 x=norm[i];y=norm[i+1];z=norm[i+2];let a=N[0]*x+N[3]*y+N[6]*z,b=N[1]*x+N[4]*y+N[7]*z,c=N[2]*x+N[5]*y+N[8]*z;let s=1/Math.sqrt(a*a+b*b+c*c);a*=s;b*=s;c*=s;
 let l=Math.max(0,-a*.565+b*.697+c*.439),f=Math.max(0,.84*a+.18*b-.51*c);
 let bright=.805+b*.088+l*.274+f*.092,glow=24*f**4,ff=careRendering?0:clamp((d-10)*.056,0,.7),bri=bright*(1-ff);
 if(colors){R=colors[i];G=colors[i+1];B=colors[i+2]}
 v[j+3]=Math.min(255,R*(bri-.053*(1-l))+glow+ff*222+l*12);
 v[j+4]=Math.min(255,G*bri+glow+ff*244+4);
 v[j+5]=Math.min(255,B*(bri+.079*(1-l))+glow+ff*255+7);
 }
 // Les matériaux posés progressivement partagent la plage de triangles WebGL.
 const start=geom.drawRange.start,limit=geom.drawRange.count;
 let count=Math.min(idx?idx.length:n/3,start+limit),extra=false;
 for(let h=start;h<count||extra;){
 let a,b,c;
 if(extra){a=scratch;b=a+16;c=a+24;extra=false}
 else{
  a=(idx?idx[h]:h)*8;b=(idx?idx[h+1]:h+1)*8;c=(idx?idx[h+2]:h+2)*8;h+=3;
  if(depth[a>>3]<near||depth[b>>3]<near||depth[c>>3]<near){
   const len=clipNear(v,a,b,c,scratch,near);
   if(len<3)continue;
   a=scratch;b=a+8;c=a+16;extra=len===4;
  }
 }
 let x0=v[a],y0=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1];
 let ab=x1-x0,ac=x2-x0,bc=y1-y0,ca=y2-y0,A=ab*ca-bc*ac;
 if(A*winding>=-.001)continue;
 let xL=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),xR=Math.min(W-1,Math.floor(Math.max(x0,x1,x2))),yT=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),yB=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)));
 if(yB<yT||xR<xL)continue;
 let dx1=ca/A,dx2=-bc/A,dy1=-ac/A,dy2=ab/A;
 for(let y=yT;y<=yB;y++){
 let u=(xL-x0)*dx1+(y-y0)*dy1,k=(xL-x0)*dx2+(y-y0)*dy2;
 for(let x=xL,p=y*W+xL;x<=xR;x++,p++,u+=dx1,k+=dx2){
 if(u<-.00001||k<-.00001||u+k>1.00001)continue;
 let w=1-u-k,Z=w*v[a+2]+u*v[b+2]+k*v[c+2];if(Z<=zbuf[p])continue;
 if(tex){let j=((Math.round((v[a+7]*w+v[b+7]*u+v[c+7]*k)/Z)*tw)+Math.round((v[a+6]*w+v[b+6]*u+v[c+6]*k)/Z))*4;
 if(mat.transparent){let mix=1-arr[j+3]*mat.opacity*.003;let rgb=pixels[p];pixels[p]=255<<24|((rgb&255)*mix)|((((rgb>>8)&255)*mix)<<8)|((((rgb>>16)&255)*(.16+.84*mix))<<16);continue}
 pixels[p]=255<<24|arr[j]|(arr[j+1]<<8)|(arr[j+2]<<16);
 }else pixels[p]=255<<24|(v[a+3]*w+v[b+3]*u+v[c+3]*k)|((v[a+4]*w+v[b+4]*u+v[c+4]*k)<<8)|((v[a+5]*w+v[b+5]*u+v[c+5]*k)<<16);
 zbuf[p]=Z;
 }}}
 }
 // Ambient occlusion about silhouettes, contacts and folds
 function occlude(x0,y0,x1,y1){
 let taps=[2,W*3,4*W+3,4*W-6,9,-10*W+4,7*W+11,15*W-10,-20*W+1,22*W+16,27*W-18,30];
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2){
 let z=zbuf[i],occ=0;
 for(let t=0;t<12;t++){let d=taps[t],j=zbuf[i+d]-z,k=zbuf[i-d]-z,lim=.002+.00095*t;
 if(j>.00012&&j<lim&&j+k>.00013)occ+=1-j/lim;if(k>.00012&&k<lim&&k+j>.00013)occ+=1-k/lim}
 ao[i]=Math.min(91,occ*7)
 }
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2)soft[i]=((ao[i-4]||0)+(ao[i-2]||0)+ao[i]+(ao[i+2]||0)+(ao[i+4]||0))/5;
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2){let occ=((soft[i-4*W]||0)+(soft[i-2*W]||0)+soft[i]+(soft[i+2*W]||0)+(soft[i+4*W]||0))*.000784;
 if(occ<.003)continue;
 for(let j=0;j<4;j++){let p=i+(j&1)+(j>1?W:0),rgb=pixels[p];pixels[p]=255<<24|((rgb&255)*(1-occ))|((((rgb>>8)&255)*(1-occ*.96))<<8)|((((rgb>>16)&255)*(1-occ*.8))<<16)}
 }}
 function render(scene,cam){
 scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 careRendering=!!scene.userData.care;
 if(careRendering){
   const shade=[];
   pixels.fill(0xffe7e6cd);zbuf.fill(0);
   scene.traverseVisible(o=>o.isMesh&&o.material.transparent?shade.push(o):draw(o));shade.forEach(draw);
   occlude(0,0,W-1,H-1);ctx.putImageData(img,0,0);last='';return
 }
 let key=[+staticRoom.visible,+sideTable.visible,storyStep,bedSet.position.x,angle,tilt,scale,look,+bedSet.visible,+mat.visible,+chair.visible,+cane.visible,cam.position.x,cam.position.y,cam.position.z,cam.quaternion.x,cam.quaternion.y].map(x=>Math.round(x*1200)).join(',');
 let change=last!==key;if(change){last=key;pixels.fill(0xffffedcc);zbuf.fill(0);let shadows=[];staticRoom.traverseVisible(o=>{if(o.isMesh&&o.material!==screenTex){if(o.material.transparent)shadows.push(o);else draw(o)}});shadows.forEach(draw);cacheZ.set(zbuf);cacheRGB.set(pixels)}
 else{pixels.set(cacheRGB);zbuf.set(cacheZ)}
 props.traverseVisible(draw);if(bedSet.visible)monitor.traverseVisible(o=>{if(o.material===screenTex)draw(o)});pt.root.traverseVisible(draw);
 if(!shot)occlude(0,0,W-1,H-1);ctx.putImageData(img,0,0)
 }
 return {setSize,render}
}
