// Real skin and garment rig. MakeHuman hm08 CC0, original style and pose solver.
import * as T from 'three';
import man from './marcel.json' with {type:'json'};
import {portrait} from './portrait-age.js';
import {strides} from './gait.js';
const {sin,cos,PI,abs,max,min}=Math;
const v=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion(),Y=v(0,1,0),Z=v(0,0,1);
const group=p=>{const o=new T.Group();p.add(o);return o};
const ad=(s,type)=>new type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
let data;
export async function skinData(url='marcel.bin'){
 if(data)return;
 const res=await fetch(url);
 if(!res.ok)throw Error('Maillage absent');
 const buffer=await res.arrayBuffer();
 const {n,indices,bytes}=man.skin;
 if(buffer.byteLength!==bytes)throw Error('Maillage tronqué');
 let p=0;
 const read=(Kind,count)=>{const a=new Kind(buffer,p,count);p+=count*Kind.BYTES_PER_ELEMENT;return a};
 data={
  xyz:Float32Array.from(read(Int16Array,n*3),a=>a/2600),
  triangles:read(Uint16Array,indices),ids:read(Uint8Array,n*4),
  weights:read(Uint8Array,n*4),tint:read(Uint8Array,n*3),morph:read(Int8Array,n*9)
 };
 if(p!==buffer.byteLength)throw Error('Format de la peau non reconnu')
}
function tailoring(lady,skin,color,slippers){
 const mat=new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>String(color)+slippers;
 mat.onBeforeCompile=shader=>{
   const vars='varying vec3 restP;varying vec3 seams;\\n'.replace('\\n','\n');
   shader.vertexShader=vars+'attribute vec3 clothControl;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestP=position;seams=clothControl;');
   shader.fragmentShader=vars+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cloth=vec3(${(new T.Color(color)).toArray().join(',')});
   vec3 silk=vec3(${(new T.Color(lady?0xffedda:0xd9e4dc)).toArray().join(',')});
   vec3 jean=vec3(${(new T.Color(lady?0x354868:0x715242)).toArray().join(',')});
   vec3 button=vec3(.85,.51,.22);
   float hand=seams.y;
   float x=restP.x, u=abs(x),y=seams.x,z=restP.z;
   float body=1.-smoothstep(.07,.53,hand);
   float front=smoothstep(.35,.91,z)*body;
   float hem=smoothstep(-.062,-.026,y);
   float V=restP.y-${lady?'3.93':'4.58'}-u*1.94;
   float neckline=V*smoothstep(.16,.449,z)-(1.-smoothstep(.16,.449,z))*2.;
   float roll=restP.y-6.41+.124*z-.46*x*x;
   neckline=max(neckline,roll);
   silk*=1.-.143*exp(-208.*roll*roll);
   silk*=.97+.021*cos(restP.x*122.+restP.z*160.);
   float trim=1.-smoothstep(.075,.101,abs(neckline+.07));
   vec3 wool=cloth*(.97+.052*cos(y*9.+3.*x)*sin(2.4*z+12.*x));
   wool=mix(wool,silk,smoothstep(.009,.051,neckline));
   wool=mix(wool,cloth*.629,trim);
   wool=mix(wool,silk,.52*(1.-smoothstep(.011,.026,abs(neckline+.123))));
   float stripe=step(y,.352)*body+smoothstep(.43,.88,hand)*(1.-smoothstep(.34,.45,seams.z));
   wool*=mix(1.,.817+.096*cos(68.*(x+z)+y*16.),clamp(stripe,0.,1.));
   ${lady?`
   wool=mix(wool,cloth*.71,front*(1.-smoothstep(.087,.113,u))*step(y,4.056));
   wool=mix(wool,button,front*(1.-smoothstep(.069,.082,length(vec2(x,mod(y+.06,.725)-.36))))*step(y,3.405));
   `:`
   float band=step(2.792,y)*step(y,3.87)*body*step(-.5,z);
   float diamond=abs(mod(1.287*x+.5,1.)-.5)+abs(mod(1.581*y+.316,1.)-.5);
   wool=mix(wool,vec3(.098,.234,.241),band*(1.-smoothstep(.387,.449,diamond)));
   wool=mix(wool,silk,.379*band*(1.-smoothstep(.017,.041,abs(diamond-.521))));
   `}
   float angle=atan(x,z);
   float denim=.958+.047*cos(32.*x+41.*y-5.*z);
   vec3 fabric=mix(jean*denim,wool,hem);
   float shoeY=restP.y+${lady?'7.90':'8.14'};
   vec3 shoe=vec3(${(new T.Color(lady?0x216764:0x462928)).toArray().join(',')});
   shoe=mix(vec3(.79,.71,.58),shoe,smoothstep(.155,.192,shoeY));
   shoe=mix(shoe,vec3(.04,.04,.055),1.-smoothstep(.013,.029,abs(shoeY-.19)));
   float lace=mod(z+.043,.228)-.114;
   shoe=mix(shoe,silk,.87*step(.813,z)*step(z,1.52)*step(.427,shoeY)*(1.-smoothstep(.013,.029,abs(lace))));
   ${slippers==='socks'?`
   shoe=vec3(.39,.62,.65)*(.94+.047*cos(51.*x+7.*z));
   shoe*=.72+.28*smoothstep(.04,.08,abs(shoeY-.94));
   `:slippers?`
   // Chausson sans contrefort. Chaussette visible sur tout l'arrière-pied.
   float frontEdge=z-.309-.42*shoeY;
   vec3 sock=vec3(.612,.729,.712)*(.93+.061*cos(64.*x+9.*z));
   vec3 upper=vec3(.026,.11,.154)*(.936+.046*cos(x*24.)*cos(z*24.));
   upper=mix(upper,vec3(.286,.632,.644),1.-smoothstep(.016,.059,abs(frontEdge-.061)));
   shoe=mix(shoe,mix(sock,upper,smoothstep(-.038,.009,frontEdge)),smoothstep(.181,.202,shoeY));
   `:''}
   fabric=mix(shoe,fabric,smoothstep(1.133,1.157,shoeY));
   fabric*=1.-.286*exp(-abs(shoeY-1.11)*12.);
   float stitch=sin((x+y)*118.)*sin((y-z)*118.);
   fabric*=1.+.077*stitch*(1.-smoothstep(.007,.028,length(fwidth(restP))));
   diffuseColor.rgb=fabric;
   `);
 };return mat
}
function basis(dir,side){
 const a=dir.clone().normalize(),b=side.clone().addScaledVector(a,-side.dot(a)).normalize();
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,b,v().crossVectors(a,b)))
}
function aim(d,side,target,out){return basis(target,out).multiply(basis(d,side).invert())}
const smooth=T.MathUtils.smoothstep;
export function actor(scene,lady,appearance){
 const {complexion,hair,glasses,index,coat}=appearance;
 const asset=man;
 const root=group(scene),form=group(root),bs=asset.joints.map(()=>new T.Bone()),map={},P={},D={};
 const material=new T.MeshStandardMaterial({color:complexion,roughness:.798,vertexColors:true});
 const skin=material.color.getHex();
 for(let [i,name] of asset.joints.entries()){
   let b=bs[i],start=v(...asset.bones[i][0]),parent=asset.topology[i];
   b.name=name;b.position.copy(start);
   if(parent>=0)b.position.sub(v(...asset.bones[parent][0]));
   (parent===-1?form:bs[parent]).add(b);map[name]=b;P[name]=start;D[name]=v(...asset.bones[i][1]).sub(start)
 }
 form.updateMatrixWorld(true);const skel=new T.Skeleton(bs);
 function mount(g,mat){
   g.computeVertexNormals();
   const body=new T.SkinnedMesh(g,mat);body.normalizeSkinWeights();body.bind(skel);form.add(body);
   body.frustumCulled=false;body.castShadow=body.receiveShadow=true;return body
 }
 const garment=new T.BufferGeometry(),epidermis=new T.BufferGeometry(),d=asset.suit;
 const attr=(g,name,array,n,normalized=false)=>g.setAttribute(name,new T.BufferAttribute(array,n,normalized));
 attr(garment,'position',Float32Array.from(ad(d.p,Int16Array),n=>n/2600),3);
 const vert=garment.attributes.position;
 for(let i=0;i<vert.count;i++){
   const x=vert.getX(i),y=vert.getY(i),z=vert.getZ(i);
   const collar=smooth(y,6.05,6.58)*(1.-smooth(x*x,.53,.82));
   vert.setXYZ(i,x*(1.-.063*collar),y-.049*collar,z-collar*(z-.247)*.187)
 }
 attr(garment,'skinIndex',ad(d.i,Uint8Array),4);
 attr(garment,'skinWeight',ad(d.w,Uint16Array),4,true);
 attr(garment,'clothControl',Float32Array.from(ad(d.a,Int16Array),n=>n/1800),3);
 garment.setIndex(new T.BufferAttribute(ad(d.f,Uint16Array),1));
 attr(epidermis,'position',data.xyz,3);
 attr(epidermis,'skinIndex',data.ids,4);attr(epidermis,'skinWeight',Float32Array.from(data.weights,x=>x/255),4);
 attr(epidermis,'color',Float32Array.from(data.tint,x=>x/121),3);
 epidermis.setIndex(new T.BufferAttribute(data.triangles,1));
 epidermis.morphTargetsRelative=true;
 epidermis.morphAttributes.position=[0,1,2].map(k=>{
  const m=new Float32Array(data.xyz.length);
  for(let j=0;j<m.length;++j)m[j]=data.morph[Math.floor(j/3)*9+k*3+j%3]/860;
  return new T.BufferAttribute(m,3)
 });
 // Face au patient, son côté droit est à gauche à l’écran. La déformation
 // reste limitée au territoire facial inférieur, sans modifier les yeux.
 const deficit=new Float32Array(data.xyz.length);
 for(let k=0;k<data.xyz.length;k+=3){
  const x=data.xyz[k],y=data.xyz[k+1],z=data.xyz[k+2];
  if(y<6.45||y>7.72||z<.86)continue;
  const cheek=Math.exp(-(((Math.abs(x)-.27)/.192)**2+((y-7.03)/.213)**2))*smooth(z,.86,1.22);
  deficit[k+1]=Math.tanh(12*x)*.103*cheek;
  deficit[k]=.036*cheek
 }
 epidermis.morphAttributes.position.push(new T.BufferAttribute(deficit,3));
 const clothed=mount(garment,tailoring(lady,skin,coat,appearance.slippers)),bare=mount(epidermis,material);
 const face=group(map.head);face.position.copy(P.head).negate();
 const portraitRig=portrait(face,{skin,hair,glasses,index,bare,material,form,map,wideShot:appearance.wideShot});
 // Body axes of the two forearms are learned from the wrist and metacarpals.
 // No handedness flip is applied to either mesh.
 const pos=(n)=>P[n].clone(),dir=(n,to)=>pos(to).sub(pos(n));
 const local=(b,q)=>{b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(root.getWorldQuaternion(Q())).multiply(q))};
 const solve=(n,q)=>local(map[n],q);
 const palmStats=[];
 function arm(s,raised,twist,dz,t,exam=0){
   let post=s>0?'.L':'.R',sh='upperarm01'+post,el='lowerarm01'+post,wr='wrist'+post;
   const oldUp=dir(sh,el).normalize(),oldLo=dir(el,wr).normalize();
   let forward=v(-s*(.067+.209*raised),-.961+1.414*raised, .331+.637*raised+dz*.86).normalize();
   const upper=v(s*(.229+.038*raised),-.982+raised*.147,-.053+.241*raised+dz).normalize();
   if(exam>0){
     // Supination bilatérale à la demande. L'angle provient des épaules du scénario.
     const u=.033+1.435*exam;const supported=.32-.201*exam;
     upper.set(.091*s,-cos(u),sin(u)).normalize();
     forward.set(-s*.045,-cos(u+supported),sin(u+supported)).normalize();
   }
   // Preserving the natural elbow plane prevents the sleeve from inverting.
   map['clavicle'+post].rotation.z=s*.102*max(exam,raised*.77);
   map['clavicle'+post].rotation.y=-s*.12*max(exam,raised*.77);
   const qU=aim(oldUp,oldLo,upper,v(-s*(.085+.059*raised),0,1));
   solve(sh,qU);
   let bend=qU.clone(),before=oldLo.clone().applyQuaternion(bend);
   bend.premultiply(Q().setFromUnitVectors(before,forward));
   const oldF=dir(wr,'finger3-1'+post).normalize();
   const thumb=dir('finger5-1'+post,'finger2-1'+post).normalize();
   let side=v(s,0,0),across=v().crossVectors(forward,side).multiplyScalar(s).normalize();
   // At rest thumb aims forward. At supination it rotates to the anatomical outside.
   const thumbGoal=across.clone().multiplyScalar(cos(twist)).addScaledVector(side,sin(twist));
   const qW=aim(oldF,thumb,forward,thumbGoal);
   const target=aim(oldLo,thumb,forward,thumbGoal);
   solve(el,bend.clone().slerp(target,.223));
   solve('lowerarm02'+post,bend.clone().slerp(target,.813));
   solve(wr,qW);
   const dirSide=thumb.clone().addScaledVector(oldF,-oldF.dot(thumb)).normalize();
   const rotHand=dirSide.clone().multiplyScalar(-s);
   // Fingers close toward the palm, with progressive flexion from index to little finger.
   const curl=.278-.159*raised;
   for(let f=2;f<=5;f++){
    for(let n=1;n<4;n++){
      const b=map['finger'+f+'-'+n+post];
      b.quaternion.setFromAxisAngle(rotHand,(curl+.034*(f-2))*[0,.79,1,.536][n]);
      if(n===1){
        const normal=v().crossVectors(oldF,dirSide).normalize();
        b.quaternion.premultiply(Q().setFromAxisAngle(normal,(f-3.13)*(.078+.052*(1-raised))))
      }
    }
   }
   const actual=dirSide.clone().applyQuaternion(qW);
   const palm=v().crossVectors(forward,actual).multiplyScalar(s).normalize();
   palmStats.push({s,sup:twist,axis:forward.toArray(),face:palm.toArray(),thumb:actual.toArray()});
 }
 const footReport=[];
 function legs(side,stride,n,walk){
   const end=side>0?'.L':'.R',sh='upperleg01'+end,k='lowerleg01'+end,f='foot'+end;
   const upper=dir(sh,k),lower=dir(k,f),a=upper.length(),b=lower.length();
   const l=stride?.legs[n],dz=walk?l.dz*6.265:side*(lady?.33:-.214);
   const swing=walk?l.lift*5.626:0;
   let off=swing+.107+(walk?max(0,(1.243-stride.hip)*5.486):0);
   let sit=v(side*(lady?.103:.083),-(a+b)+off,dz);
   const d=min(sit.length(),a+b-.018);
   const plane=sit.normalize(),mid=(a*a-b*b+d*d)/(2*d);
   const normal=v(.116*side,0,1);normal.addScaledVector(plane,-normal.dot(plane)).normalize();
   const th=plane.clone().multiplyScalar(mid).addScaledVector(normal,Math.sqrt(max(.000001,a*a-mid*mid))),lo=plane.clone().multiplyScalar(d).sub(th);
   const qTh=Q().setFromUnitVectors(upper.normalize(),th.clone().normalize()),qLo=Q().setFromUnitVectors(lower.normalize(),lo.clone().normalize());
   solve(sh,qTh);solve(k,qLo);
   solve(f,Q().setFromEuler(new T.Euler(walk?l.pitch:0,side*(walk?.096:.155),0)));
   footReport.push(map[f].getWorldPosition(v()).toArray());
 }
 const anklePos=asset.floor;
 const scale=(lady?.165:.168);
 root.scale.setScalar(scale);
 function pose(t,kind,degree){
   palmStats.length=footReport.length=0;
   const walk=kind==='walk'||kind==='profile',passive=kind==='neutral';
   const F=lady?-1:1, phase=t*1.93+(lady?.7:2),fact=(t,m,k)=>Math.exp(-((t-m)**2)/(k*k)),a=fact(t,lady?1.526:3.162,.934);
   const view=kind==='palms'||kind==='back'||kind==='flex'||kind==='check';
   const rotate=view?kind==='back'?-1.35:kind==='palms'?1.39:kind==='flex'?.394:1.415*sin(t*PI*.72):null;
   const state=strides(lady?'frail':'strength',min(t/(lady?8:6.25),1));
   const speed=walk?state.wave:0;
   const lift=walk?max(0,(1.243-state.hip)*5.486):0;
   const breath=sin(phase);
   const yaw=walk?PI/2:-F*degree*PI/180;
   root.rotation.y=yaw;
   form.position.set(0,-anklePos-.083-lift,-.305);
   const nod=(walk||passive?0:a*.071*sin(t*6));
   map.spine02.rotation.set((lady?.047:.079)+.006*breath,walk?.067*speed:-F*.045,.019*breath);
   map.spine01.rotation.x=(lady?.031:.042)+.005*breath;
   map.neck01.rotation.x=.066;
   map.head.rotation.set(-.083+nod,walk?.065:-F*(kind==='turn'?fact(t,2.246,1.095)*.43:.094),walk?.026*speed:F*(.052+nod/2));
   const blink=walk?fact(t,.597,.051):fact(t,lady?.537:.976,.058)+fact(t,lady?2.741:2.015,.057)+fact(t,3.997,.042);
   let smile=walk?.07:kind==='turn'?fact(t,2.282,1.419)*.34:.06;
   for(let n=0;n<2;n++){
     let s=n===0?-1:1;
     const c=kind==='wrist'?(n===0?.81*smooth(t,.083,1.023):0):kind==='turn'?(n===Number(!lady)?.28*a:.015):kind==='portrait'&&n===Number(!lady)?.472:0;
     const reach=view?(kind==='flex'?1:.791):c*.912;
     const tw=rotate===null?reach*1.079+.026:rotate;
     arm(s,reach,tw,walk?state.legs[1-n].dz*.775:0,t);legs(s,state,n,walk);
   }
   portraitRig.react({blink,smile,spoken:kind==='turn',cue:a,t,dg:walk?0:-.007+.011*a});
   root.updateMatrixWorld(true);
   return {palms:palmStats,feet:footReport}
 }
 function armsOnRequest(shoulders,t){
   for(const [i,s] of [-1,1].entries()){
     const lift=T.MathUtils.clamp(-shoulders[i].rotation.x/1.38,0,1);
     arm(s,lift,.048+lift*1.39,0,t,Math.max(.002,lift))
   }
 }
 // Angles de marche des vues cliniques. Le même solveur est utilisé
 // pour la prono-supination et la flexion des doigts dans les cas.
 function armDrive(s,reach,twist,dz,t,flex=0){
   arm(s,reach,twist,dz,t);
   const end=s>0?'.L':'.R';
   if(flex){
     map['lowerarm01'+end].rotation.x-=flex;
     map['wrist'+end].rotation.x+=.12*flex;
   }
 }
 return {pose,root,form,skel,clothed,bare,map,portraitRig,face,armsOnRequest,armDrive}
}
