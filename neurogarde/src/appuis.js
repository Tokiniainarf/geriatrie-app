// Une unité du parcours de marche vaut 1 / 1,8 m. Les articulations du GLB
// sont exprimées en fraction de stature. Les contacts sont en unités de scène.
import {Vector3 as Vector,Quaternion,Matrix4,Euler,MathUtils} from 'three';
const V=(...a)=>new Vector(...a),Q=()=>new Quaternion(),r=(x,y,z)=>Q().setFromEuler(new Euler(x,y,z,'YXZ'));
const {cos,sin,PI,hypot}=Math,H=MathUtils.smoothstep;
export const taille={patient:3.024,medecin:3.222,soignante:2.988,aidante:2.916,elise:2.79};
// Huit placements successifs, du couloir à l'appui tourné vers André.
const route=[[4.02,-2.92,-.03],[4,-2.32,-.05],[3.92,-1.55,-.25],[3.56,-.88,-.61],[3.01,-.26,-.77],[2.43,.34,-.88],[1.84,.77,-1.16],[1.55,.91,-1.77]];
const yaw=(x,z,a)=>[x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a)];
function plante(i,j){
 const [x,z,a]=route[i],s=j?1:-1;
 const [dx,dz]=yaw(.178*s,-.072,a);
 return {x:x+dx,z:z+dz,a:a+.076*s}
}
function ligne(i,k,t){
 const v=j=>route[Math.max(0,Math.min(7,j))][k];
 const a=v(i),b=v(i+1),d=(v(i+1)-v(i-1))*.5,e=(v(i+2)-v(i))*.5;
 return a+(b-a)*t*t*(3-2*t)+t*(1-t)*(d*(1-t)-e*t)
}
export function marche(sec){
 const t=MathUtils.clamp((sec-.27)/.476,0,8),n=Math.min(7,Math.floor(t)),p=t-n;
 const d=n===0?.5*p*p:n===7?6.5+p-.5*p*p:t-.5;
 const k=Math.floor(d),u=d-k;
 const a=ligne(k,2,u),wave=(n%2?1:-1)*sin(PI*p)**2;
 const x=ligne(k,0,u)+.049*wave*cos(a),z=ligne(k,1,u)-.049*wave*sin(a);
 const legs=[0,1].map(j=>{
   const moving=j===n%2,lo=moving?Math.max(n-1,0):n,hi=moving?Math.min(n+1,7):n;
   const rear=plante(lo,j),front=plante(hi,j);
   const v=H(p,.065,.947),b=sin(PI*v);
   const X=rear.x+(front.x-rear.x)*v,Z=rear.z+(front.z-rear.z)*v;
   const [dx,dz]=yaw(X-x,Z-z,-a);
   const pitch=moving?.228*b*sin(2*PI*v):0;
   const rise=moving?.087*b*b+Math.max(0,.27*sin(pitch),-.095*sin(pitch)):0;
   return {dx,dz,angle:rear.a+(front.a-rear.a)*v-a,pitch,rise,moving,X,Z}
 });
 // Abaisser le centre de masse juste assez en double appui.
 const hip=Math.min(1.448-.028*cos(PI*p)**2*H(t,0,.7)*H(8-t,0,.7),...legs.map(l=>.195+l.rise+Math.sqrt(1.256**2-(l.dz-.009)**2)));
 return {x,z,a,hip,legs,wave,t,phase:t/8,pace:H(t,0,.62)*H(8-t,0,.87)}
}
// Solveur en coordonnées du modèle. La direction du coude ou du genou est
// définie indépendamment de la cible. Les longueurs des deux segments sont fixes.
function global(b){
 const q=b.quaternion.clone();
 while((b=b.parent)?.isBone)q.premultiply(b.quaternion);
 return q
}
export function origine(b){
 const out=b.position.clone();
 while((b=b.parent)?.isBone)out.applyQuaternion(b.quaternion).add(b.position);
 return out
}
function orient(b,q){b.quaternion.copy(global(b.parent).invert().multiply(q))}
function chaine(upper,lower,tip,goal,pole){
 const a=origine(upper),dir=goal.clone().sub(a);
 const h=lower.position.length(),d=tip.length(),len=MathUtils.clamp(dir.length(),Math.abs(h-d)+.0001,h+d-.00003);
 dir.normalize();
 const along=(h*h+len*len-d*d)/(2*len);
 pole.addScaledVector(dir,-pole.dot(dir)).normalize().multiplyScalar(Math.sqrt(Math.max(0,h*h-along*along)));
 const bent=pole.addScaledVector(dir,along);
 orient(upper,Q().setFromUnitVectors(lower.position.clone().normalize(),bent.clone().normalize()));
 orient(lower,Q().setFromUnitVectors(tip.clone().normalize(),dir.multiplyScalar(len).sub(bent).normalize()));
}
function axes(direction,palm){
 const z=direction.normalize(),y=palm.addScaledVector(z,-palm.dot(z)).normalize();
 return Q().setFromRotationMatrix(new Matrix4().makeBasis(V().crossVectors(y,z),y,z))
}
export function doigts(b,L,curl,pinch=0){
 const s=L==='L'?1:-1;
 for(const [i,d] of ['Index','Middle','Ring','Little'].entries()){
   const c=curl*(.69+.128*i);
   b[d+'1'+L].rotation.set(.019*(i-1),.012*(i-1)*s,-s*c*.68);
   b[d+'2'+L].rotation.set(0,0,-s*c*.94)
 }
 b['Thumb1'+L].rotation.set(.12+.26*pinch,-s*(.14+.26*pinch),-s*.19*pinch);
 b['Thumb2'+L].rotation.set(.14*pinch,0,-s*.18*pinch)
}
export function appuiMain(b,j,h,goal,direction,palm,curl,pinch=0,spread=.58){
 const L=j?'L':'R',s=j?1:-1;
 const shoulder=b['Arm'+L],elbow=b['Elbow'+L],twist=b['Twist'+L],hand=b['Wrist'+L];
 const target=goal.multiplyScalar(1/h).add(b.Pelvis.position);
 const tip=twist.position.clone().add(hand.position);
 chaine(shoulder,elbow,tip,target,V(s*spread,-1,-.77));
 const mid=b['Middle1'+L].position;
 const q=axes(direction,palm).multiply(axes(mid.clone(),V(-s,0,0)).invert());
 // Torsion répartie le long de l'avant-bras, en gardant le poignet sur sa cible.
 const rel=global(elbow).invert().multiply(q),axis=hand.position.clone().normalize();
 const w=2*Math.atan2(axis.x*rel.x+axis.y*rel.y+axis.z*rel.z,rel.w);
 twist.quaternion.setFromAxisAngle(axis,Math.atan2(sin(w),cos(w))*.69);
 orient(hand,q);
 doigts(b,L,curl,pinch)
}
export function pieds(b,h,pos){
 for(let j=0;j<2;j++){
  const L=j?'L':'R',s=j?1:-1,leg=pos.legs[j];
  const foot=b['Foot'+L];
  const ankle=V(leg.dx,(h*.065+(h===taille.soignante?.0004:.006)+leg.rise)-pos.hip,leg.dz).multiplyScalar(1/h).add(b.Pelvis.position);
  chaine(b['Thigh'+L],b['Calf'+L],foot.position,ankle,V(s*.075,-.093,1));
  orient(foot,r(leg.pitch,leg.angle,0));
  b['Ball'+L].rotation.x=-.8*Math.max(0,leg.pitch)
 }
}
export function infirmiere(b,h,o,time,still){
 const {stride:g,rise,r:gesture}=o,phase=g.t*PI;
 const swing=g.pace*cos(phase-.11);
 b.Pelvis.rotation.set(.019,.087*swing,.032*g.wave);
 b.Spine.rotation.set(.032+.031*rise,-.068*swing,-.029*g.wave);
 b.Spine2.rotation.set(.017*gesture,-.064*swing-.086*rise,0);
 b.Chest.rotation.y=-.062*swing+.102*gesture;
 b.Neck.rotation.y=.104*rise-.101*g.pace;
 b.Head.rotation.set(.022+.175*rise+.036*gesture,g.pace*(-.32+.19*H(g.t,4,7))+.073*rise,-.028*rise);
 pieds(b,h,g);
 for(let j=0;j<2;j++){
   const L=j?'L':'R',s=j?1:-1,leg=g.legs[j];
   const gain=(1-j)*gesture;
   const counter=(leg.dz+.07)*.77+.041*s*sin(phase-.3)*g.pace;
   b['Clavicle'+L].rotation.set(.018*counter,-s*(.13*gain+.09*counter),s*.035*gain);
   b['Arm'+L].rotation.set(.065+counter-.36*gain,.04*s,-s*(.161-.04*gain),'ZXY');
   b['Elbow'+L].rotation.set(-.19-.11*Math.max(0,-counter)-.79*gain,-s*.046,0);
   b['Twist'+L].rotation.y=s*(.098+.72*gain);
   b['Wrist'+L].rotation.x=.06-.13*gain;
   doigts(b,L,.29+.065*s-.17*gain);
 }
}
export function prescripteur(b,h,o,time,still){
 const take=o.note;
 b.Pelvis.rotation.y=-.045;
 b.Spine.rotation.set(.027+.03*take,.076,.015);
 b.Spine2.rotation.x=.021+.064*take;
 b.Chest.rotation.y=.074*(1-take);
 b.Neck.rotation.set(.105*take,.09*(1-take),0);
 b.Head.rotation.set(.089+.31*take,.122*(1-take),-.052*take);
 pieds(b,h,{hip:h*.487,legs:[{dx:-.223,dz:-.18,angle:-.23,pitch:0,rise:0},{dx:.241,dz:.089,angle:.078,pitch:0,rise:0}]});
 // Le dossier et ses deux prises utilisent une même transformation de référence.
 const tilt=-.24-.08*take,turn=.082*(1-take),rot=r(tilt,turn,0);
 const center=V(.018,.357+.019*take,.561-.019*take);
 for(let j=0;j<2;j++){
  const s=j?1:-1,L=j?'L':'R';
  b['Clavicle'+L].rotation.y=-s*.114;
  appuiMain(b,j,h,V(s*.383,-.081,-.143).applyQuaternion(rot).add(center),V(-s*.62,-.062,.83).applyQuaternion(rot),V(-s*.18,.95,-.2).applyQuaternion(rot),.121,.67,.47);
  // Tenir le dossier par sa tranche. L'opposition du pouce suit l'inclinaison.
  const thumb=b['Thumb1'+L];
  thumb.rotation.x+=.1;thumb.rotation.y+=s*.3;thumb.rotation.z+=s*(j?.288:.268)
 }
 return {center:center.multiplyScalar(1/h).add(b.Pelvis.position),rot}
}
export function demiAssis(b,h,t,u,still,hand,appuis=true){
 const shift=H(u,1.08,1.9)-H(u,2.3,3.8);
 const look=H(u,1.55,3.42),nod=H(u,4.14,4.51)-H(u,4.51,4.96);
 b.Pelvis.rotation.set(-.044,-.066*shift,.006);
 b.Spine.rotation.set(-.12+.093*look,-.06*shift+.14*look,.026*shift);
 b.Spine2.rotation.set(-.032+.041*look,.093*look,-.062*look);
 b.Chest.rotation.y=.069*look;
 b.Neck.rotation.set(.082,.116*look-.08*(1-look),-.025*look);
 b.Head.rotation.set(.159+.105*nod+.071*look+(still?0:.012*sin(1.78*t)),-.25+.511*look,.013-.051*look);
 for(const j of [0,1]){
  const L=j?'L':'R',s=j?1:-1;
  b['Thigh'+L].rotation.set(-1.63,s*.075,0);
  b['Calf'+L].rotation.x=.235;
  b['Foot'+L].rotation.x=.49;
 }
 if(appuis)appuisLit(b,h,u,hand)
}
export function appuisLit(b,h,u,hand){
 const shift=H(u,1.08,1.9)-H(u,2.3,3.8);
 for(const j of [0,1]){
  const L=j?'L':'R',s=j?1:-1;
  if(hand&&j===0)continue;
  const slide=j?H(u,3.08,4.31):.18*shift;
  b['Clavicle'+L].rotation.set(0,-.077*s*slide,-.024*s);
  // Avec les mains ouvertes, la face palmaire suit le relief du duvet.
  // La main gauche avance avec le regard puis se repose sur une zone plus basse.
  const contact=h===taille.elise
    ?(j?.259-.025*slide:.251+.009*slide)
    :(j?.359-.015*slide:.368+.009*slide);
  appuiMain(b,j,h,V(s*(.382-.051*slide),contact+.061*sin(PI*slide),.453+.081*slide),V(-s*(.63+.09*slide),.011,.884),V(-s*.24,-1,.018),.126+.019*s,.07,.87)
 }
}
