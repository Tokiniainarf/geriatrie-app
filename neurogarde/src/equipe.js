import {tripo} from './modeles-tripo.js';
import {nouveauVisage} from './soignante.js';
import {levels} from './detail.js';
// Une seule doublure articulée pour chaque rôle visible, partagée entre les
// décors. Les squelettes de jeu restent responsables des gestes et des cibles.
import * as T from 'three';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {sound} from './dialogues.js';
const {sin,cos,min,max,abs,exp}=Math;
const places=[],pool=new Map();
let model,frames,idle;
export function personnage(ref){places.push(ref);return ref}
export function equipePrete(scene,lunettes,clip){model=scene;frames=lunettes;idle=clip}
const clamp=T.MathUtils.clamp;
function textile(src,ide,portrait){
 const m=src.clone();m.roughness=.95;
 m.customProgramCacheKey=()=> 'service-3/'+Number(ide)+'/'+Number(portrait);
 m.onBeforeCompile=s=>{
  const vars='varying vec3 original,localPose;\n';
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noriginal=position;')
   .replace('#include <skinning_vertex>','#include <skinning_vertex>\nlocalPose=transformed;');
  s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    ${portrait?'if(localPose.y<.815||abs(localPose.x)>.15)discard;':''}
    vec3 tex=diffuseColor.rgb;
    float x=original.x,y=original.y,z=original.z,u=abs(x);
    float hand=smoothstep(.187,.232,u)*(1.-smoothstep(.625,.652,y));
    float face=smoothstep(.942,.959,y);
    float hair=face*(1.-smoothstep(.022,.137,tex.r-tex.g));
    hair*=max(smoothstep(1.05,1.093,y),max(1.-smoothstep(-.037,-.002,z),smoothstep(.052,.067,u)));
    vec3 locks=vec3(${ide?'.045,.025,.02':'.118,.044,.024'})*(.3+2.7*tex.g);
    float detailMask=smoothstep(-.022,.028,z)*(1.-smoothstep(.046,.068,u));
    float eyes=exp(-pow(abs((u-.024)/.021),2.)-pow(abs((y-1.058)/.015),2.));
    float lips=exp(-pow(abs(x/.025),2.)-pow(abs((y-1.014)/.008),2.));
    vec3 skinTint=vec3(${ide?'.58,.424,.333':'.94,.85,.77'});
    vec3 skin=tex*skinTint;
    float tone=clamp(.6*tex.r+.4*tex.g,.056,.61);
    vec3 cheek=mix(vec3(.23,.092,.057),vec3(.77,.409,.254),smoothstep(.061,.55,tone))*skinTint;
    float evenness=face*detailMask*(1.-max(eyes,lips))*(1.-smoothstep(1.083,1.112,y));
    ${ide?'cheek=mix(cheek,skinTint*vec3(.476,.209,.118),.52);':''}
    skin=mix(skin,cheek,evenness*${ide?'.65':'.28'});
    skin=mix(skin,locks,hair);
    float top=smoothstep(.546,.551,y);
    float front=smoothstep(.003,.051,z);
    float v=y-.847-u*1.43;
    vec3 base=vec3(${ide?'.018,.29,.315':'.458,.078,.115'});
    float lightness=clamp(.56+1.23*tex.r+.31*tex.g,.44,1.31);
    vec3 blouse=base*lightness;
    ${ide?`
     float neckline=smoothstep(-.005,.0,v)*front;
     blouse=mix(blouse,vec3(.74,.87,.85)*(.82+.21*tex.g),neckline);
     blouse=mix(blouse,vec3(.01,.155,.184),front*(1.-smoothstep(.005,.007,abs(v+.007))));
     float welt=(1.-smoothstep(.0012,.0023,abs(y-.686)))*step(.024,u)*step(u,.103);
     blouse=mix(blouse,vec3(.032,.19,.207),welt*front);
    `:`
     blouse=mix(blouse,vec3(.94,.733,.464)*lightness,step(.008,z)*smoothstep(.0,.004,v+.04));
     blouse=mix(blouse,vec3(.308,.045,.086),front*(1.-smoothstep(.004,.006,abs(x))));
    `}
    vec3 legs=vec3(${ide?'.024,.082,.132':'.048,.061,.084'})*(.75+2.3*tex.b);
    legs=mix(vec3(.73,.85,.86)*(.69+.56*tex.r),legs,smoothstep(.079,.092,y));
    float nick=y-.892-u*1.35;
    float neck=smoothstep(-.002,.002,nick);
    vec3 throat=vec3(.443,.133,.067);
    skin=mix(throat,skin,max(smoothstep(.983,.993,y),hand));
    blouse=mix(blouse,base*.56,(1.-smoothstep(.002,.005,abs(nick+.002)))*front);
    vec3 dressed=mix(legs,blouse,top);
    diffuseColor.rgb=mix(dressed,skin,max(max(face,hand),neck));
  `);
 };
 return m
}
function accessories(bones,ide,portrait,service=false){
 if(!ide){frames(bones.Head);return}
 // Badge sur la poitrine et stéthoscope porté autour du cou.
 const group=new T.Group();bones.Chest.add(group);
 const make=(g,c,x=0,y=0,z=0)=>{
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.6}));
  group.add(mesh);mesh.position.set(x,y,z);return mesh
 };
 const wire=(points,r,c)=>make(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),26,r,7,false),c);
 const drop=portrait?.015:-.045;
 if(service)wire([[-.036,.14,.012],[-.052,.124,-.027],[0,.117,-.059],[.056,.12,-.023],[.042,.136,.021]],.0042,0x112f53);
 wire([[-.036,.14,.012],[-.068,.11,.053],[-.078,.092,.076],[-.081,.045,.113],[-.072,drop+.011,.132],[-.049,drop,.132],[.007,portrait?.04:.014,.134],[.049,.081,.098],[.054,.116,.048],[.042,.136,.021]],.0042,0x112f53);
 wire([[-.036,.14,.012],[-.065,.105,.054],[-.061,.066,.094],[-.047,.044,.114]],.0026,0xc0d4da);
 const chestpiece=make(new T.CylinderGeometry(.016,.016,.009,30),0xc8d7dc,-.048,.043,.121);chestpiece.rotation.x=Math.PI/2;
 make(new T.SphereGeometry(.012,18,12),0x14394a,-.048,.043,.126).scale.z=.45;
 if(portrait)return group;
 const badge=make(new T.BoxGeometry(.058,.034,.004),0xf3ffff,.064,-.018,.123);
 badge.rotation.y=.264;
 function stripe(c,x,y,w,h){const strip=make(new T.BoxGeometry(w,h,.001),c);badge.add(strip);strip.position.set(x,y,.0028)}
 stripe(0x107991,0,.012,.057,.007);stripe(0x116c78,-.017,-.004,.012,.016);stripe(0x33637c,.007,-.001,.023,.003);stripe(0x4c838b,.005,-.008,.02,.002);
 return group
}
function rig(role,portrait){
 const root=clone(model),bones={},ide=role==='Soignante';
 let skin;
 root.traverse(obj=>{
  if(obj.isBone)bones[obj.name]=obj;
  if(obj.isSkinnedMesh){
   skin=obj;skin.frustumCulled=false;skin.castShadow=!portrait;skin.receiveShadow=false;
   // Différencier les tempes, pommettes, mâchoire et coiffure des deux
   // intervenantes sans transformer les mains et les points d'appui.
   const geo=skin.geometry=skin.geometry.clone(),p=geo.attributes.position;
   const bell=(a,r)=>exp(-((a/r)**2));
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=abs(x);
    if(y<.968)continue;
    const front=T.MathUtils.smoothstep(z,.0,.035);
    const hair=T.MathUtils.smoothstep(y,1.077,1.115);
    const bun=T.MathUtils.smoothstep(-z,.049,.079)*(1.-T.MathUtils.smoothstep(y,1.043,1.093));
    const cheek=bell(u-.034,.017)*bell(y-1.031,.020)*front;
    const jaw=bell(y-1.006,.021)*front;
    const side=T.MathUtils.smoothstep(u,.059,.074)*bell(y-1.053,.04);
    p.setXYZ(i,
      x*(1.-(ide?.083:-.045)*hair-.037*jaw+(ide?.076:.094)*cheek)-Math.sign(x)*side*(ide?.009:-.002),
      y+.003*cheek+(ide?.064:.005)*bun+(ide?.003:-.002)*hair-(ide?0:.017)*side,
      z+.0024*cheek-.003*jaw-.006*hair+(ide?.004:.015)*bun);
   }
   p.needsUpdate=true;
   skin.material=textile(obj.material,ide,portrait);
   skin.updateMorphTargets();
  }
 });
 const level=levels(skin.geometry,ide);
 level(portrait);
 const expression=ide?nouveauVisage(bones.Head):null;
 accessories(bones,ide,portrait);
 const scale=portrait?5.05:2.31;
 const mix=new T.AnimationMixer(root);
 // Le mélangeur ne réécrit pas les pistes immobiles. Les gestes sont
 // toujours appliqués à la pose de la piste, même après une longue pause.
 const neutral=Object.values(bones).map(b=>[b,b.quaternion.clone(),b.position.clone()]);
 mix.clipAction(idle).play();
 const set=(p,t,still)=>{
   const speaking=sound.speaker===role||(!sound.speaker&&p.talking?.());
   for(const [b,r,v] of neutral){b.quaternion.copy(r);b.position.copy(v)}
   mix.setTime(still?0:t%4.8);
   for(const [b,r,v] of neutral){r.copy(b.quaternion);v.copy(b.position)}
   const b=bones,head=p.head.rotation,lean=p.body?.rotation.x||0;
   root.scale.set(scale*(ide?.964:1),scale,portrait?3.29:scale);
   root.position.set(0,portrait?.304-1.04*scale:(p.floor?1.269:0)-b.Pelvis.position.y*scale,portrait?.469:.028);
   b.Pelvis.rotation.set(0,0,0);
   b.Spine.rotation.set(lean,0,0);
   b.Chest.rotation.set(still?0:.006*sin(t*2),0,0);
   b.Chest.scale.z=1+(still?0:.009*sin(t*2));
   b.Neck.rotation.set(-.04,0,0);
   b.Head.rotation.set(head.x*.72-(speaking&&!still?.026*sin(t*6.4):0),clamp(head.y,-.65,.65),.37*head.z);
   b.Head.scale.set(ide?1.054:1.02,ide?1.047:.98,1.);
   const show=still?0:Math.min(1,Math.max(0,1.23-(p.arms?.[0]?.rotation.x??1.23)));
   expression?.(t,speaking,still,show);
   if(!still){
     b.Head.rotation.x+=.028*Math.sin(t*2.39)+.037*show;
     b.Neck.rotation.y+=.038*Math.sin(t*1.6);
     b.Spine.rotation.y-=.056*show;
     b.Chest.rotation.y-=.042*show
   }
   skin.morphTargetInfluences[0]=speaking?.075:.21;
   skin.morphTargetInfluences[1]=speaking&&!still?.61+.24*sin(t*16.4)+.14*sin(t*27):0;
   for(const [j,end] of ['R','L'].entries()){
     const leg=p.legs?.[j],arm=p.arms?.[j],shoulder=p.shoulders?.[j];
     if(leg){
       b['Thigh'+end].quaternion.copy(leg.thigh.quaternion);
       b['Calf'+end].quaternion.copy(leg.knee.quaternion);
       b['Foot'+end].rotation.set(leg.shoe.rotation.x,0,0);
     }
     if(!arm)continue;
     // Les anciens avant-bras partaient vers l'avant (+Z). Sur le rig
     // anatomique ils partent vers le bas. Seul l'écart de flexion est reporté.
     const reach=p.floor?clamp(.65-arm.rotation.x,0,1.48):clamp(1.23-arm.rotation.x,0,1.55);
     const upper=b['Arm'+end],elbow=b['Elbow'+end];
     upper.rotation.x+=(shoulder?.rotation.x||0)-.18*reach;
     upper.rotation.y+=.21*arm.rotation.y;
     elbow.rotation.x-=.73*reach;
     elbow.rotation.y+=.53*arm.rotation.y;
     const side=j?1:-1;
     b['Clavicle'+end].rotation.z+=side*.074*reach;
     b['Clavicle'+end].rotation.y-=side*.09*reach;
     b['Twist'+end].rotation.y+=side*.38*reach;
     b['Wrist'+end].rotation.x-=.16*reach;
     if(!p.floor){
       b['Wrist'+end].rotation.z+=side*.139*reach;
       for(const digit of ['Index','Middle','Ring','Little']){
         b[digit+'2'+end].rotation.z+=side*.17*reach
       }
     }
   }
   const mobile=p.telephone?.();
   if(mobile?.visible){
     // Un même téléphone pour l'affichage, le repère et le lancer de rayon.
     if(mobile.parent!==p.root)p.root.add(mobile);
     const point=b.WristR.localToWorld(new T.Vector3(-.038,-.038,.052));
     mobile.position.copy(root.worldToLocal(point)).multiply(root.scale).add(root.position);
     mobile.position.y-=.151;
     mobile.rotation.set(-.085,-.33,.038);
   }
 };
 return {root,set}
}
function visible(obj){
 for(let a=obj;a;a=a.parent)if(!a.visible)return false;
 return true
}
export function renderEquipe(canvas,t,still,render){
 if(!model)return render();
 const used=[],saved=[];
 delete canvas.dataset.tripoIde;delete canvas.dataset.ideTriangles;delete canvas.dataset.arrive;delete canvas.dataset.tripoFamille;delete canvas.dataset.tripoMedecin;
 for(const p of places){
   if(!visible(p.root))continue;
   const role=p.role(),key=role+(p.screen?' écran':'');
   const soignante=role==='Soignante',famille=role==='Proche';
   const imported=tripo(soignante?'soignante':famille?'aidante':'medecin',!!p.screen);
   if(!imported&&(p.consult||p.arrive))continue;
   let body=imported||pool.get(key);
   if(imported){
     const component=p.screen?'portrait':'service';
     if(soignante)canvas.dataset.tripoIde=component;
     else if(famille)canvas.dataset.tripoFamille=component;
     else canvas.dataset.tripoMedecin=component;
     if(!body.uniform&&soignante){
       body.uniform=accessories(body.bones,true,!!p.screen,true);
       body.uniform.scale.set(.78,.79,.711);
       body.uniform.position.set(0,-.004,-.004)
     }
   }
   if(!body){body=rig(role,p.screen);pool.set(key,body)}
   if(body.root.parent)continue;
   const replaced=p.replace||p.root.children.slice();
   for(const m of replaced)if(m.visible&&m!==p.telephone?.()){m.visible=false;saved.push(m)}
   body.set(p,t,still,sound.speaker===role||(!sound.speaker&&p.talking?.()),canvas);
   p.root.add(body.root);used.push([p,body,key]);
 }
 canvas.dataset.equipe=used.map(u=>u[2]).join(',');
 try{return render()}finally{
   for(const [p,body] of used)p.root.remove(body.root);
   for(const old of saved)old.visible=true
 }
}
