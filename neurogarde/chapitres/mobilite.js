import {mediaPath} from '../src/media-path.js';
import {movement} from '../src/modeles-tripo.js';
// Une seule échelle pour les six séquences. Longueurs de fémur et de tibia
// prises sur le squelette utilisé dans le jeu, sans modifier la taille du patient.
import * as T from 'three';
import distance from './distance.json' with {type:'json'};
import {actor,skinData} from '../src/actor.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const {sin,cos,min,max,PI,hypot,acos,atan2,sqrt}=Math;
const V=(...a)=>new T.Vector3(...a),s=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const f=.168,upper=hypot(3.70,.31)*f,lower=hypot(4.51,.3)*f,shoe=.139;
const dist=upper+lower;
let pending;
const topology={};
function levels(body,key){
 // Les normales sont celles du maillage complet. Les indices ne changent
 // que dans les vues en pied des fiches, jamais pour un examen clinique.
 const geo=body.geometry,n=geo.index.count;
 if(!topology[key]){
   const small=new Uint16Array(Uint8Array.from(atob(distance[key]),b=>b.charCodeAt(0)).buffer);
   const all=new Uint16Array(n+small.length);
   all.set(geo.index.array);all.set(small,n);
   topology[key]=all
 }
 // Le zoom modifie uniquement la plage à dessiner. Pas de nouveau tampon GPU.
 const both=topology[key];
 geo.setIndex(new T.BufferAttribute(both,1));
 return near=>geo.setDrawRange(near?0:n,near?n:both.length-n)
}
function ready(){
 return pending??=skinData(mediaPath('marcel.bin')).catch(e=>{pending=null;throw e})
}
// k est un demi-cycle de marche. Les deux appuis restent stables pendant
// les transferts de charge. Le pied en phase oscillante rejoint le repère suivant.
export function phase(kind,t){
 const slow=kind===1,hemi=kind===2;
 const n=slow?8:5,delta=slow?.235:.54;
 const time=(slow?(t-.085*s(.03,.286,t))/.915:t)*n;
 const k=min(n-1,Math.floor(time)),u=time-k;
 const prog=k===0?.5*u*u:k===n-1?k-.5+u-.5*u*u:k-.5+u;
 const center=prog*delta;
 const cycle=sin(PI*s(.06,.94,u))**2;
 const legs=[0,1].map(j=>{
   const right=j===0,move=(j===k%2),swing=move?s(.065,.935,u):0;
   const rear=max(0,k-1),front=min(n-1,k+1);
   const at=delta*(move?rear+(front-rear)*swing:k),effort=move?cycle:0,deficit=hemi&&right;
   const pitch=deficit?.159*effort:(slow?.055:.189)*sin(2*PI*swing)*effort;
   return {z:at-center,at,out:deficit?.272*effort:0,pitch,
    lift:(deficit?.038:slow?.036:.142)*effort+max(0,pitch*.262,-pitch*.096)}
 });
 const y=min(1.503-(slow?.04:0)-.025*cos(PI*u)**2,...legs.map(l=>shoe+l.lift+sqrt(max(.001,(dist-.009)**2-l.z*l.z-l.out*l.out))));
 return {legs,y,x:center-delta*(n-1)/2,wave:sin(PI*time)*s(0,.58,time)*s(0,.58,n-time),lean:slow?.253:hemi?.105:.084}
}
// X latéral, Y haut, Z antérieur. Angles locaux corrigés de la pose de repos.
function legPose(a,j,dy,dz,out,pitch=0){
 const [upper,lower,sole]=a.lengths||[hypot(3.70,.31)*f,hypot(4.51,.3)*f,shoe],dist=upper+lower;
 if(a.lengths)dy+=shoe-sole;
 const u=a.lengths?-.0237:.084,v=a.lengths?-.065:-.067;
 const k=j?'.L':'.R',sgn=j?1:-1;
 const L=hypot(dy,dz,out),d=T.MathUtils.clamp(L,.156,dist-.001);
 const bend=acos(T.MathUtils.clamp((d*d-upper*upper-lower*lower)/(2*upper*lower),-1,1));
 const angle=-atan2(dz,hypot(dy,out))-atan2(lower*sin(bend),upper+lower*cos(bend));
 const lateral=sgn*atan2(out,dy);
 a.map['upperleg01'+k].rotation.set(angle+u,0,lateral,'ZXY');
 a.map['lowerleg01'+k].rotation.set(bend+v-u,0,0);
 a.map['foot'+k].rotation.set(pitch-angle-bend-v,.07*sgn,-lateral*.64,'XYZ');
}
function shape(parent,c,w,h,d,x,y,z,r=.035){
 const g=new RoundedBoxGeometry(w,h,d,2,min(w/2,h/2,d/2,r)),o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.83}));
 o.position.set(x,y,z);parent.add(o);return o
}
function line(parent,points,color,r=.012){
 const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),32,r,6,false),new T.MeshBasicMaterial({color}));
 parent.add(m);return m
}
const pin=(caption,...at)=>({caption,at});
export function motion(root,model,opt){
 const walking=model==='gait',bed=model==='relief',fall=model==='transfers'&&opt===1;
 const base=new T.Group();root.add(base);
 // Axe du déplacement matérialisé par des repères fixes au sol.
 shape(root,0x446c79,4.52,.095,2.035,0,-.061,0,.048);
 for(let j=-4;j<=4;j++)shape(root,0x628b91,.014,.006,1.93,j*.497,-.009,0);
 const body=new T.Group();base.add(body);
 let a,lod,closed=false;
 const pins=walking?[pin(['Longueur du pas','Petits pas','Pied droit'][opt],0,0,0),pin(['Balancement des bras','Ballant réduit','Coude droit fléchi'][opt],0,0,0)]:
 bed?[pin('Sacrum',.213,.78,.26),pin('Cale dorsale',0,.67,.67)]:
 fall?[pin('Appui',0,.1,0),pin('Bassin',0,1.36,0)]:[pin('Pieds au sol',.6,.1,.23),pin('Tronc',0,2,.22)];
 let wedge,guide,lengths=[0];
 if(!walking&&!bed&&!fall){
  shape(root,0x359993,1.18,.18,1.11,-.39,.695,0,.079);
  const back=shape(root,0x1b8683,.165,1.195,1.11,-.922,1.31,0,.08);back.rotation.z=.082;
  for(let x of [-.811,.046])for(let z of [-.443,.443])shape(root,0xe6b078,.093,.65,.09,x,.317,z);
 }else if(bed){
  shape(root,0x759ba4,3.91,.191,1.87,0,.211,0);
  shape(root,0xd3e7ed,3.86,.237,1.81,0,.421,0,.118);
  shape(root,0xfffcf4,.733,.224,1.12,-1.152,.604,.019,.111).rotation.z=-.064;
  // Répartir l'appui sous les mollets, avec une extrémité libre au talon.
  shape(root,0xe1eee5,.568,.161,1.08,1.021,.608,0,.071).rotation.z=.046;
  wedge=shape(root,0x21a39b,1.646,.379,.46,-.145,.687,.53,.129);
  wedge.rotation.x=.417;
 }else if(walking){
  for(let side of [-1,1]){
    shape(root,0xe0b26c,4.35,.013,.024,0,.001,.67*side);
    for(let i=0;i<8;i++)shape(root,0xc0ebe4,.035,.01,.101,-1.75+i*.5,.002,side*.608);
  }
  // Trajectoire de la chaussure du côté examiné, tracée uniquement au passage.
  const path=[];
  for(let i=0;i<=120;i++){
    const p=phase(opt,i/120),l=p.legs[0];
    path.push(V(p.x+l.z+.18,.016+l.lift,.294+l.out))
  }
  for(let i=1;i<path.length;i++)lengths[i]=lengths[i-1]+path[i-1].distanceTo(path[i]);
  const compact=path.filter((p,i)=>!i||path[i-1].distanceTo(p)>.0001);
  guide=line(root,compact,0xffbf55,.016)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 point;void main(){point=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 point;void main(){float a=1.-smoothstep(.0,.50,length(point));gl_FragColor=vec4(.02,.09,.13,a*.62);}'
 }));
 shade.rotation.x=-PI/2;root.add(shade);
 const feet=walking?[shade.clone(),shade.clone()]:[];
 for(const shadow of feet)root.add(shadow);
 let last=0;
 function move(t){
   last=t;
   if(!a)return;
   const {map:m}=a;
   a.pose(t*4.8,'neutral',0);
   a.form.position.set(0,-.87,.04);
   body.rotation.set(0,PI/2,0,'YXZ');
   body.position.set(0,1.49,0);
   const drive=(j,dz,reach=0,flex=0,twist=.032)=>a.armDrive(j?1:-1,reach,twist,dz,t*4.8,flex);
   let lean=.062,roll=0;
   if(walking){
     const p=phase(opt,t);
     if(a.lengths){
       const [u,v,sole]=a.lengths;
       p.y=min(p.y,...p.legs.map(l=>sole+l.lift+sqrt(max(.001,(u+v-.004)**2-l.z*l.z-l.out*l.out))))
     }
     body.position.set(p.x,p.y,-.038*p.wave);lean=p.lean;
     m.spine03.rotation.y=.048*p.wave;
     roll=p.wave*(opt===2?.067:.024);
     p.legs.forEach(({z,out,lift,pitch},j)=>{
       legPose(a,j,p.y-shoe-lift,z,out,pitch);
       feet[j].position.set(p.x+z+.073,.008,(j?-1:1)*(.237+out)+body.position.z);
       feet[j].scale.set(.319+lift,.151+lift,1);
       if(opt===2&&j===0)drive(j,.093,.49,.376,.474);
       else drive(j,-z*(opt===1?.101:.74),opt===1?.039:0,opt===1?.11:0)
     });
     pins[0].at=[p.x+p.legs[0].z+.179,.113+p.legs[0].lift,.295+p.legs[0].out];
     guide.geometry.setDrawRange(0,Math.floor(32*lengths[Math.round(t*120)]/lengths[120])*36);
   }else if(bed){
     const turn=s(.08,.804,t);
     body.position.set(.085,.845+.026*turn,-.055*turn);
     body.rotation.set(-PI/2,PI/2,0,'YXZ');
     body.rotateY(turn*.518);
     m.spine03.rotation.y=turn*.024;
     wedge.visible=t>.382;wedge.position.z=.916-.495*s(.382,.912,t);
     for(const j of [0,1]){
       legPose(a,j,1.347-.075*j*turn,.056+j*.128*turn,.013,.198);
       drive(j,.028,.11,.015,.075)
     }
     pins[0].at=[.173,.57+.126*turn,.08+.156*turn];
     pins[1].at=[-.147,.802,wedge.position.z];pins[1].hide=!wedge.visible;lean=.026
   }else if(fall){
     // Ralenti illustratif d’une perte latérale. Aucun geste de chute à reproduire.
     const drop=s(.235,.97,t*t),catchUp=s(.01,.49,t),flex=s(.176,.94,t);
     const angle=1.414*drop+.145*catchUp;
     body.rotation.set(0,.263,angle,'YXZ');
     // Le pied latéral garde sa position pendant la bascule. Arrêt au
     // premier contact, sans simuler les lésions ni une remise debout.
     const support=V(-.274,-1.342+.061*flex,-.044).applyQuaternion(body.quaternion);
     body.position.set(.762,.14,.026).sub(support);
     for(let j=0;j<2;j++){
       legPose(a,j,1.342-.061*flex,j?.13:-.044,j?.085:.005,.06*flex);
       drive(j,.04,.074+.172*catchUp,.068,.136)
     }
     pins[0].at=[.778,.106,.066];pins[1].at=body.position.toArray();
     lean=.069+.133*flex;
   }else{
     const advance=s(.05,.78,t),rise=s(.246,.907,t);
     body.position.set(-.303+.652*advance,.938+.54*rise,0);
     for(let j=0;j<2;j++){
       legPose(a,j,body.position.y-shoe,.342-body.position.x,.014);
       drive(j,.15+.359*(1-rise),.183*(1-rise),.056,.08)
     }
     lean=.093+.458*s(.014,.377,t)*(1-s(.377,1,t));
   }
   m.spine02.rotation.set(lean*.53,0,roll);m.spine01.rotation.x=lean*.47;
   m.head.rotation.x=-.07-lean*.47;
   body.updateMatrixWorld(true);
   if(walking||!bed&&!fall){
    const at=m[walking?'wrist.R':'spine01'].getWorldPosition(V());
    pins[1].at=[at.x,at.y,at.z]
   }
   shade.position.set(body.position.x,bed?.545:.004,body.position.z);
   shade.scale.set(bed?1.8:fall?.88+.89*s(.67,.97,t):.87,.551,1);
 }
 const load=async()=>{
   try{
    const person=await movement(body);
    if(closed){person.skel.dispose();person.root.removeFromParent();return}
    a=person;lod=[person.level];level(false);move(last);return
   }catch{}
   await ready();
   if(closed)return;
   a=actor(body,false,{index:3,coat:0x296580,hair:0xa8a6a0,complexion:0xe9aa81,glasses:!bed,wideShot:true,slippers:bed?'socks':false});
   lod=[levels(a.bare,'face'),levels(a.clothed,'suit')];
   level(false);move(last)
 };
 function level(near){lod?.forEach(select=>select(near))}
 return {pins,load,move,level,dispose(){closed=true;a?.skel.dispose()},duration:walking?5700:fall?3900:4320,
  w:bed?4.237:walking?4.026:fall?4.64:3.03,h:bed?2.954:4.23,yaw:walking&&opt===2?.618:bed?-.206:fall?.223:.281,
  pitch:bed?.611:fall?.25:.135,up:bed?.58:fall?1.522:1.551}
}
