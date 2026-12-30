import {tripo,notifyScene,planPatient} from './modeles-tripo.js';
import {levels} from './detail.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {equipePrete} from './equipe.js';
// Les repères et le temps sont toujours ceux du cas. Aucun nouveau gestionnaire de progression.
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {actor,skinData} from './actor.js';
import {sound} from './dialogues.js';
const {sin,cos,min,max,exp,abs}=Math;
const palette=[0x197c76,0x32566f,0xb64d43,0x245768,0x7d4771,0x19526d,0x6a4992,0xa5553e,0x266880,0x3e6681,0x246e65,0x264867,0x3c5961,0x974452];
let female,male,loading=false,maleReady=false;
// Les branches reposent sur les tempes. Elles suivent la tête et restent indépendantes du mouvement des lèvres.
function eyewear(head){
 const group=new T.Group();head.add(group);
 const wire=new T.MeshStandardMaterial({color:0x573f3d,roughness:.43,metalness:.18});
 function curve(nodes,r,closed=false){
  const pts=nodes.map(([x,y,z])=>new T.Vector3(x,y-.996,z+.009));
  const path=new T.CatmullRomCurve3(pts,closed);
  group.add(new T.Mesh(new T.TubeGeometry(path,closed?40:18,r,7,closed),wire))
 }
 for(const s of [-1,1]){
  const ring=Array.from({length:28},(_,i)=>{
   const a=i/14*Math.PI,sx=cos(a),sy=sin(a);
   return [s*(.0264+.0182*sx),1.0585+.0127*sy,.0618-.0062*sx]
  });
  curve(ring,.00132,true);
  curve([[s*.0466,1.059,.056],[s*.054,1.06,.045],[s*.060,1.056,.013],[s*.062,1.05,-.015]],.0011)
 }
 curve([[-.007,1.058,.068],[0,1.062,.069],[.007,1.058,.068]],.00116);
 return group
}
function buildWoman(g){
 const object=g.scene,bones={},mixer=new T.AnimationMixer(object),clothing=new T.Color(),tone={value:1},hair={value:1};
 let skin;
 object.traverse(o=>{
  if(o.isBone)bones[o.name]=o;
  if(!o.isSkinnedMesh)return;
  skin=o;skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;
  const geo=skin.geometry,a=geo.attributes.position;
  // Recaler les repères du visage sur le plan médian du cou, au repos.
  // Les poids du rig, les UV et les expressions restent ceux du maillage.
  for(let n=0;n<a.count;n++){
   const x=a.getX(n),y=a.getY(n),z=a.getZ(n);
   if(y<.96||y>1.14)continue;
   const near=(v,w)=>exp(-((v/w)**2)),front=T.MathUtils.smoothstep(z,.008,.047);
   const iris=near(y-1.057,.017)*near(abs(x)-.025,.018)*front;
   const lip=near(y-1.015,.014)*near(abs(x)-.019,.018)*front;
   const center=.0033*near(y-1.01,.028)-.0011*near(y-1.055,.019);
   const temple=T.MathUtils.smoothstep(abs(x),.063,.079)*near(y-1.036,.016);
   a.setXYZ(n,x-center*front-.004*Math.sign(x)*temple,
    y-Math.tanh(70*x)*(.00083*iris+.00078*lip)+temple*.008,z);
  }
  a.needsUpdate=true;
  // Deux déformations locales en coordonnées de repos, avec un masque doux sur la commissure et le menton.
  const lips=new Float32Array(3*a.count),jaw=new Float32Array(3*a.count);
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   if(y<.973||y>1.085||z<.028||abs(x)>.061)continue;
   const near=(p,q,r,s)=>exp(-(((abs(x)-p)/q)**2+((y-r)/s)**2))*T.MathUtils.smoothstep(z,.028,.049);
   lips[3*i+1]=-.0076*near(.023,.014,1.014,.016)+.0024*near(0,.01,1.013,.014)-.003*near(.033,.019,1.049,.011)+.0028*near(.009,.013,1.071,.009);
   jaw[3*i+1]=-.0068*near(.004,.024,1.003,.011);
   jaw[3*i+2]=.0018*near(0,.027,1.005,.014);
  }
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[lips,jaw].map(x=>new T.BufferAttribute(x,3));skin.updateMorphTargets();
  const mat=o.material;mat.roughness=1;
  mat.onBeforeCompile=s=>{
   s.uniforms.knit={value:clothing};s.uniforms.complexion=tone;s.uniforms.silver=hair;
   s.vertexShader='varying vec3 rest;\\n'.replace('\\n','\n')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;');
   s.fragmentShader='varying vec3 rest;\nuniform vec3 knit;\nuniform float complexion,silver;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 tex=diffuseColor.rgb;
     float jacket=(1.-(1.-smoothstep(.043,.065,abs(rest.x)))*smoothstep(.901,.936,rest.y))*smoothstep(.533,.589,rest.y)*(1.-smoothstep(.955,.969,rest.y))*smoothstep(.04,.18,tex.r-tex.g)*(1.-smoothstep(.20,.38,tex.g));
     float hands=smoothstep(.187,.23,abs(rest.x))*(1.-smoothstep(.629,.655,rest.y));
     jacket*=1.-hands;
     float mask=max(hands,smoothstep(.91,.97,rest.y))*smoothstep(.015,.09,tex.r-tex.g);
     vec3 warmth=tex*mix(vec3(1.),vec3(complexion,complexion*.965,complexion*.95),mask);
     float strands=smoothstep(1.055,1.085,rest.y)*(1.-smoothstep(.041,.125,tex.r-tex.g));
     strands=max(strands,smoothstep(.954,1.055,rest.y)*(1.-smoothstep(-.032,-.005,rest.z)));
     warmth*=mix(1.,silver,strands);
     diffuseColor.rgb=mix(warmth,knit*(.25+1.91*tex.r),jacket);
   `);
  }
 });
 if(!bones.Pelvis||!skin)throw Error('Squelette incomplet');
 const frames=eyewear(bones.Head),level=levels(skin.geometry);
 const scale=2.28;object.scale.setScalar(scale);const base=bones.ThighR.position.y;
 const clips=g.animations.map(c=>mixer.clipAction(c));
 const rest=Object.values(bones).map(b=>[b,b.quaternion.clone(),b.position.clone()]);
 let curr;
 return {root:object,pose(o){
  const {pt,i,t,age,spoken,lying,walk,restricted,calm,still,hand}=o;
  for(const [b,r,p] of rest){b.quaternion.copy(r);b.position.copy(p)}
  o.canvas.dataset.triangles=String(level(!!o.shot||!!o.film&&!walk));
  const n=lying||walk||still?0:hand?2:spoken?1:0;
  if(curr!==clips[n]){mixer.stopAllAction();curr=clips[n];curr.play()}
  curr.time=still?0:n?min(age,4.78):t%4.8;mixer.update(0);
  for(const [b,r,p] of rest){r.copy(b.quaternion);p.copy(b.position)}
  clothing.setHex(palette[i%palette.length]);
  frames.visible=!!o.look[4]&&!lying;
  tone.value=({4:.38,8:.55,10:.43,2:.69})[i]??1;
  hair.value=({0:1.55,2:1.34,4:1.24,6:.86,8:.60,10:.43})[i]??1.07;
  object.scale.x=scale*(.47+.53*o.width);
  object.position.set(0,-bones.Pelvis.position.y*scale,lying?-.035:.031);
  skin.morphTargetInfluences[0]=lying?1.04:restricted?.92:calm?.42:.72;
  skin.morphTargetInfluences[1]=spoken&&!still?.5+.33*sin(t*21)+.16*sin(t*32):!still&&o.breath?.26+.18*sin(2*t):0;
  if(lying){
   for(const name of ['Head','Neck','Spine','Chest','Pelvis'])bones[name].rotation.set(0,0,0);
   bones.Chest.scale.z=1+(still?0:.018*sin(t*1.72));
   bones.Head.rotation.x=.037;
  }else{
   bones.Chest.scale.z=T.MathUtils.clamp(pt.body.scale.z,.92,1.18);
   bones.Spine.rotation.x+=pt.body.rotation.x*.77;
   bones.Head.rotation.z*=.36;
   bones.Head.rotation.x+=pt.head.rotation.x*.74;
   bones.Head.rotation.y+=T.MathUtils.clamp(pt.head.rotation.y,-.32,.32);
  }
  for(const [j,l] of pt.legs.entries()){
   const k=j?'L':'R',thigh=bones['Thigh'+k],calf=bones['Calf'+k],foot=bones['Foot'+k];
   thigh.position.y=base+l.thigh.position.y/scale;
   thigh.quaternion.copy(l.thigh.quaternion);calf.quaternion.copy(l.knee.quaternion);
   foot.rotation.set(l.shoe.rotation.x,0,0);
   if(!l.thigh.visible){thigh.rotation.set(-1.48,0,0);calf.rotation.set(.16,0,0)}
   if(walk){
    const sweep=pt.shoulders[j].rotation.x;
    bones['Arm'+k].rotation.x+=sweep*.74;
    bones['Clavicle'+k].rotation.y+=(j?1:-1)*sweep*.117;
    bones['Elbow'+k].rotation.x-=.046+.12*Math.max(0,-sweep);
    bones['Wrist'+k].rotation.x-=sweep*.115;
   }
   if(lying){bones['Arm'+k].rotation.x+=.103;bones['Elbow'+k].rotation.x+=.177}
  }
 }}
}
function buildMan(o){
 const [_,complexion,hair,,glasses]=o.look;
 const root=new T.Group(),a=actor(root,false,{index:o.story==='trauma'?17:o.i,slippers:o.story==='wardfall',complexion,hair:o.story==='trauma'?0x9e9991:hair,glasses,coat:o.story==='trauma'?0x25695d:palette[o.i%palette.length]}),map=a.map,base=map['upperleg01.R'].position.y;
 root.scale.set(.838*(.48+.52*o.width),.838,.838);
 return {root,index:o.i,variant:o.story,aim(){
    return {eye:a.face.localToWorld(new T.Vector3(0,7.926,1.392)),wrist:map['wrist.R'].getWorldPosition(new T.Vector3())}
  },dispose(){
  root.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose()}});
  a.skel.dispose()
 },pose(o){
  const {pt,lying,t,age,spoken,still,walk}=o;
  a.pose(lying?0:o.hand&&still?2:spoken||o.hand?min(age,4.6):t%4.85,lying||still&&!o.hand?'neutral':o.hand?'wrist':spoken?'turn':'neutral',0);
  a.form.position.z=-.106;
  root.position.set(0,o.story==='wardfall'&&pt.legs[0].thigh.rotation.x< -1.35?-1.277:-1.254,lying?-.019:.018);
  map.spine02.rotation.set(lying?0:.05+pt.body.rotation.x*.83,0,0);
  map.head.rotation.y=0;map.head.rotation.z=0;
  if(!spoken)map.head.rotation.x=-.083;
  map.spine01.rotation.x=lying?0:.035;
  map.spine01.scale.z=pt.body.scale.z;
  map.neck01.scale.z=1/pt.body.scale.z;
  if(a.portraitRig.oxygen)a.portraitRig.oxygen.visible=!!pt.cannula?.visible;
  map.head.rotation.x+=pt.head.rotation.x*.78;
  map.head.rotation.y+=T.MathUtils.clamp(pt.head.rotation.y,-.44,.44);
  if(lying){map.head.rotation.set(.042,0,0);map.neck01.rotation.set(0,0,0)}
  const examine=o.procedure==='pupils';
  const neuro=o.story==='stroke',arms=neuro&&(o.examPart===3||o.film)||o.story==='trauma'&&o.procedure==='arms';
  if(arms)a.armsOnRequest(pt.shoulders,t);
  if(neuro){
    const sign=o.examPart>=2||o.storyStep>=2;
    const smile=sign?(o.examPart===2?still?1:T.MathUtils.smoothstep(age,.05,.47):.58):0;
    a.bare.morphTargetInfluences[3]=smile;
    if(sign)map.head.rotation.y=0;
    if(o.examPart===4&&!o.shot?.spoken)map.jaw.rotation.x=.06
  }
  if(!lying){
   map.head.rotation.x-=.096;
   if(examine)map.head.rotation.set(-.192,0,0);
   else if(spoken){map.head.rotation.y*=.281;map.head.rotation.x-=.048}
   else if(o.shot?.spot==='head'){map.head.rotation.y*=.25;map.head.rotation.x-=.048}
   map.head.rotation.z+=pt.head.rotation.z*(o.story==='stand'?.83:.44);
  }
  a.portraitRig.articulate({spoken:(spoken||neuro&&o.examPart===4&&!o.shot?.spoken)&&!still,still,lying,age,t,pt,mood:o.restricted,examine,air:o.breath&&!still})
  pt.legs.forEach((l,j)=>{
    const end=j?'.L':'.R',thigh=map['upperleg01'+end],calf=map['lowerleg01'+end],foot=map['foot'+end];
    thigh.position.y=base+l.thigh.position.y/.141;
    thigh.quaternion.copy(l.thigh.quaternion);calf.quaternion.copy(l.knee.quaternion);
    foot.rotation.set(l.shoe.rotation.x,j?.08:-.08,0);
    if(!l.thigh.visible){thigh.rotation.set(-1.49,0,0);calf.rotation.set(.17,0,0)}
    if(walk)map['upperarm01'+end].rotation.x+=pt.shoulders[j].rotation.x*.81
  })
 }}
}
export function readyPatient(update){
 notifyScene(update);
 if(loading)return;loading=true;
 skinData().then(()=>{maleReady=true;update()}).catch(()=>{loading=false});
 new GLTFLoader().load('patiente.glb',g=>{const source=clone(g.scene);female=buildWoman(g);equipePrete(source,eyewear,g.animations[0]);update()},undefined,()=>{loading=false})
}
export function paint(o,render){
 const {pt,canvas,story,procedure,round,film,walk,lying,shot,still}=o;
 // Les accessoires spécialisés et les signes qui changent au cours de l'examen restent sur leur montage d'origine.
 delete canvas.dataset.indices;delete canvas.dataset.identite;delete canvas.dataset.commissure;
 const oxygenFit=story==='p11'&&o.i===11&&!o.woman;
 const neuro=story==='stroke'&&!o.woman;
 const signes=story==='comfort'||story==='agitation'&&o.storyStep<=2||round?.indice&&!round.answered||!round&&pt.sweat.some(s=>s.visible);
 const focal=shot&&!shot.spoken?shot.spot:null;
 // Le matériel doit suivre les pivots réellement touchés. Garder le même
 // visage sur le montage de soin, même si la caméra montre aussi le tronc.
 const faceExam=pt.dental.visible||pt.earpiece?.visible||pt.cannula?.visible&&!oxygenFit||focal==='pupils'||round&&['auditif','lunettes'].includes(round.role);
 const tool=pt.abdomen.visible||pt.patches.some(p=>p.visible)||pt.spots.some(s=>s.visible)||
   focal&&['heel','foot','knee','scan','grip','sugar','shoulder','edema','water','sips','cuff'].includes(focal)||
   story==='footDM'&&focal==='shoe'||story==='patch'&&focal==='skin'||
   focal==='pulse'&&(['loss','sepsis','pe','p12'].includes(story)||lying&&story!=='stand')||
   !signes&&focal==='arms'&&!neuro&&story!=='trauma'||
   film&&!signes&&!neuro&&!lying&&!walk&&!oxygenFit&&!['low','quiet','memory'].includes(story)||
   round&&['brassard','repriseBras','renfort','perfusion','boire','leverAide'].includes(round.role);
 const old=faceExam||tool;
 const elise=o.woman;
 const imported=!old?tripo(elise?'elise':'patient'):null;
 delete canvas.dataset.soin;delete canvas.dataset.geste;
 if(tool&&!faceExam&&pt.root.visible){
   delete canvas.dataset.tripo;delete canvas.dataset.triangles;
   canvas.dataset.portrait='instrument';canvas.dataset.geste=String(focal||round?.role||procedure||'soin');
   return planPatient(pt,o.woman,o.t,still,pt.openLip.visible||sound.speaker===(o.woman?'Patiente':'Patient'),ok=>{
    if(ok)canvas.dataset.soin=o.woman?'elise':'patient';
    return render()
   })
 }
 if(imported)canvas.dataset.tripo=elise?'elise':'patient';else delete canvas.dataset.tripo;
 if(!imported&&!old&&maleReady&&!o.woman&&(male?.index!==o.i||male.variant!==o.story)){male?.dispose();male=buildMan(o)}
 const body=old?null:imported||(o.woman?female:male);
 if(!o.woman||old)delete canvas.dataset.triangles;
 if(!body||!pt.root.visible){delete canvas.dataset.geste;canvas.dataset.portrait=old?'instrument':'classic';return render()}
 const ownVoice=sound.speaker===(o.woman?'Patiente':'Patient');
 const spoken=!!(sound.speaker?ownVoice:(shot?.spoken&&shot.role==='patient'&&pt.openLip.visible||round?.role==='p'&&pt.openLip.visible));
 const hand=story!=='trauma'&&!lying&&!round&&!spoken&&!walk&&['pulse','arms'].includes(shot?.spot)&&!['loss','sepsis'].includes(story);
 body.pose({...o,spoken,hand,restricted:['floor','fracture','fluid','lung','pe','sepsis','comfort'].includes(story),breath:['fluid','lung','pe','p11'].includes(story)});
 canvas.dataset.portrait=o.woman?'patiente':'patient';
 canvas.dataset.geste=canvas.dataset.indices||(neuro&&o.examPart>=2?['sourire','bras','parole'][o.examPart-2]:walk?'marche':spoken?'parole':lying?'sol':hand?'poignet':'repos');
 const children=pt.root.children.filter(c=>c.visible);
 for(const child of children)child.visible=false;
 pt.root.add(body.root);
 try{return render(body.aim?.())}finally{pt.root.remove(body.root);for(const child of children)child.visible=true}
}
