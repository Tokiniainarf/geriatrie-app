import {mediaPath} from './media-path.js';
import {signes,peau,reaction} from './indices.js';
import {taille,prescripteur,infirmiere,demiAssis,appuisLit,doigts} from './appuis.js';
// Adaptateur commun des deux modèles Tripo. Le scénario reste propriétaire des
// décisions, de la parole, du chronomètre, des repères et de la latéralité.
import * as T from 'three';
import {visage,signeFacial,lunettesOxygene} from './identite.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
const {sin,cos,abs,min,max}=Math,clamp=T.MathUtils.clamp;
const V=(...a)=>new T.Vector3(...a),models=new Map(),active=new Map();
let changed=()=>{};
export function notifyScene(fn){changed=fn}
// Le lecteur de fiches interdit les requêtes blob:. Décoder directement les
// textures déjà intégrées au GLB sans assouplir la politique du site.
export function embedded(parser){
 return {name:'EVCTex',loadTexture(i){
   const asset=parser.json.textures[i],spec=parser.json.images[asset.source];
   if(spec.bufferView==null)return null;
   return parser.getDependency('bufferView',spec.bufferView).then(async data=>{
     const file=new Blob([data],{type:spec.mimeType});
     let pic;
     try{pic=await createImageBitmap(file,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}
     catch{
       pic=new Image();
       pic.src=await new Promise((ok,fail)=>{
         const reader=new FileReader();reader.onload=()=>ok(reader.result);
         reader.onerror=()=>fail(reader.error);reader.readAsDataURL(file)
       });
       await pic.decode()
     }
     const texture=new T.Texture(pic);
     texture.flipY=false;texture.wrapS=texture.wrapT=T.RepeatWrapping;
     texture.name=spec.name;texture.needsUpdate=true;
     parser.associations.set(texture,{textures:i});
     return texture
   })
 }}
}
function read(key){
 if(!models.has(key))models.set(key,new GLTFLoader().register(embedded).loadAsync(mediaPath('tripo/'+key+'.glb')).then(async g=>{
    let surface;g.scene.traverse(m=>{if(m.isSkinnedMesh)surface=m.material});
    if(!surface?.map||!surface.normalMap||!surface.roughnessMap)throw new Error('Textures du personnage incomplètes');
    const wide=await g.parser.getDependency('accessor',g.parser.json.extras.wide);
    const faible=g.parser.json.extras.motion;
    const motion=faible==null?wide:await g.parser.getDependency('accessor',faible);
    return {scene:g.scene,wide,motion}
 }));
 return models.get(key)
}
function instantiate(source,ide){
 const root=clone(source.scene),bones={};
 let mesh;
 root.traverse(n=>{if(n.isBone)bones[n.name]=n;if(n.isSkinnedMesh)mesh=n});
 const skel=mesh.skeleton;
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=false;
 // Ne pas dupliquer les trois textures, les positions ni les poids aux changements de plan.
 const geo=mesh.geometry=mesh.geometry.clone(),close=geo.index,wide=source.wide;
 function level(near,quality=0){
  // Aux plans d'examen, le niveau intermédiaire conserve les paupières,
  // les commissures et les doigts. Le plus léger est réservé au plan large.
  const next=near?(quality===2?wide:close):quality?source.motion:wide;
  if(geo.index!==next)geo.setIndex(next);
  return next.count/3
 }
 const rest=Object.values(bones).map(b=>[b,b.position.clone()]);
 function reset(){
  for(const [b,p] of rest){b.position.copy(p);b.quaternion.identity();b.scale.setScalar(1)}
  mesh.morphTargetInfluences.fill(0)
 }
 function face(t,spoken,still,smile=0,deficit=0){
   const w=mesh.morphTargetInfluences;
   w[0]=spoken&&!still?.54+.29*sin(t*17.1)+.155*cos(t*25.3):0;
   w[1]=smile;
   w[2]=still?0:Math.exp(-(((t%4.75-(ide?1.34:3.78))/.084)**2));
   if(mesh.morphTargetDictionary?.AsymetrieDroite!=null)w[mesh.morphTargetDictionary.AsymetrieDroite]=deficit;
   if(!still){
    bones.Chest.scale.z=1+.008*sin(t*1.97);
    bones.Head.rotation.x+=.013*sin(2.69*t)+(spoken?.021*sin(5.94*t):0)
   }
 }
 function arm(j,lift,flex,turn,reach=0,swing=0,rest=0){
   const L=j?'L':'R',s=j?1:-1;
   bones['Clavicle'+L].rotation.set(0,-s*.105*lift,s*.083*lift);
   bones['Arm'+L].rotation.set(-1.384*lift+swing,0,-s*(.148+.086*lift+rest),'XYZ');
   bones['Elbow'+L].rotation.set(-.07-flex,s*(.11*lift+.07*reach),0);
   // En rotation externe la paume remonte. Répartir la supination sur l'avant-bras.
   bones['Twist'+L].rotation.set(0,s*turn*.83,0);
   bones['Wrist'+L].rotation.set(.071*lift,s*turn*.17,-s*.056*lift);
   doigts(bones,L,.19*(1-lift)+.24*reach,.12*reach);
 }
 return {root,b:bones,reset,arm,face,level,skel}
}
function legs(b,l,j,scale){
 const L=j?'L':'R',thigh=b['Thigh'+L],calf=b['Calf'+L];
 thigh.position.y+=l.thigh.position.y/scale;
 thigh.quaternion.copy(l.thigh.quaternion);calf.quaternion.copy(l.knee.quaternion);
 b['Foot'+L].rotation.set(l.shoe.rotation.x,j?.05:-.05,0);
 if(!l.thigh.visible){thigh.rotation.set(-1.56,0,0);calf.rotation.set(.15,0,0)}
}
// Un portrait découpé dans la géométrie réellement pondérée. La tête et
// le cou gardent leurs UV et mimiques, sans cacher la main ni le matériel.
function planDeSoin(a,key){
 const {root,b,face,reset}=a;
 let surface;
 root.traverse(m=>{if(m.isSkinnedMesh)surface=m});
 const g=surface.geometry,points=g.attributes.position,parts=[];
 const inside=i=>points.getY(i)>(key==='elise'?.805:.81)&&Math.abs(points.getX(i))<.126;
 for(let i=0;i<g.index.count;i+=3){
  const u=g.index.getX(i),v=g.index.getX(i+1),w=g.index.getX(i+2);
  if(inside(u)&&inside(v)&&inside(w))parts.push(u,v,w)
 }
 g.setIndex(parts);
 const female=key==='elise';
 root.scale.setScalar(female?3.09:3.05);
 root.position.set(0,.334-root.scale.y*(female?.911:.909),.018);
 return {root,pose(t,still,talk,eyes){
  reset();face(t,talk,still,-.37);
  if(eyes)surface.morphTargetInfluences[2]=Math.max(eyes,surface.morphTargetInfluences[2])
 }}
}
export function planPatient(pt,woman,t,still,talk,draw){
 const h=tripo(woman?'elise':'patient',true);
 if(!h||h.root.parent)return draw(false);
 const before=pt.face.visible;
 pt.face.visible=false;
 const blink=1-pt.eyelids[0].scale.y;
 h.pose(t,still,talk,clamp(blink,0,1));
 pt.head.add(h.root);
 try{return draw(true)}finally{pt.head.remove(h.root);pt.face.visible=before}
}
function patient(a,key){
 const {root,b,reset,arm,face,level}=a;
 let tall=taille[key];
 let identity,skin;const veste={value:new T.Color(0,0,0)},style={value:0},wet={value:0},clock={value:0},pain={value:0};
 // Ces teintes suivent le numéro d'avatar déjà utilisé par le cas. Le tricot
 // conserve sa texture PBR. Le masque est lié aux UV anatomiques au repos.
 let canule;const fermeture={value:0};
 const knit={value:new T.Color(1,1,1)},tone={value:new T.Color(1,1,1)};
 const clothes=[0xefffff,0x85d5ff,0xffffff,0xb7caff,0xb0ded2,0xffbfb2,0xc1d6ff,0xf3d7ab,0x87eabb,0xffffff,0xf8beb4,0xeac9ff,0xefbc8f,0xefe9ff];
 root.traverse(m=>{
   if(!m.isSkinnedMesh)return;
   skin=m;
   const mat=m.material=m.material.clone();
   if(key==='patient')identity=visage(m,b.Head);
   mat.customProgramCacheKey=()=> 'peau-tripo-'+key;
   mat.onBeforeCompile=sh=>{
    peau(sh,key,wet,clock,pain,veste,fermeture);
    if(key!=='patient'){
      sh.uniforms.nuance=tone;
      sh.fragmentShader='uniform vec3 nuance;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
         vec3 basePeau=diffuseColor.rgb;
         float visage=smoothstep(813.,859.,peauRepos.y);
         float mainZone=smoothstep(136.,186.,abs(peauRepos.x))*(1.-smoothstep(479.,511.,peauRepos.y));
         float mask=max(visage,mainZone)*smoothstep(.032,.16,basePeau.r-basePeau.b);
         diffuseColor.rgb*=mix(vec3(1.),nuance,mask);`);
      return
    }
    Object.assign(sh.uniforms,{cardigan:knit,teint:tone,identite:style});
    sh.vertexShader='varying vec3 repo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrepo=position;');
    sh.fragmentShader='varying vec3 repo;uniform vec3 cardigan,teint;uniform float identite;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 c0=diffuseColor.rgb;
      float wool=smoothstep(.491,.525,repo.y)*(1.-smoothstep(.77,.831,repo.y))*(1.-smoothstep(.085,.28,c0.r))*(1.-smoothstep(-.006,.028,c0.r-c0.b));
      float faceZone=max(smoothstep(.807,.855,repo.y),smoothstep(.141,.172,abs(repo.x))*(1.-smoothstep(.485,.51,repo.y)));
      float skinZone=faceZone*smoothstep(.023,.123,c0.r-c0.b);
      vec3 tex=c0*mix(vec3(1.),cardigan,wool)*mix(vec3(1.),teint,skinZone);
      float cloth=smoothstep(.453,.503,repo.y)*(1.-smoothstep(.787,.816,repo.y));
      float blue=smoothstep(.0,.015,c0.b-c0.r);
      float v=.23*c0.r+.54*c0.g+.23*c0.b;
      vec3 wine=vec3(3.55,.59,.63)*v;
      float stubble=(1.-smoothstep(.845,.862,repo.y))*smoothstep(.821,.836,repo.y)*smoothstep(.009,.029,repo.z);
      float hair=smoothstep(.93,.983,repo.y)*(1.-smoothstep(.04,.18,c0.r-c0.g));
      tex=mix(tex,wine,identite*cloth*blue);
      tex=mix(tex,vec3(.54,.42,.36)*v,.38*stubble*identite);
      diffuseColor.rgb=tex*(1.-hair*identite*.38);`);
   }
 });
 return {root,aim:()=>({front:b.Head.getWorldDirection(V()),eye:b.Head.localToWorld(V(0,.063,.07)),wrist:b.WristR.getWorldPosition(V())}),
 pose(o){
   const {lying,pt,spoken,still,age,canvas,walk}=o;
   const t=o.film?o.signalFrame*5:o.t;
   reset();
   const alite=!lying&&!walk&&o.bed&&(!o.round||o.round.indice&&!o.round.answered),entree=o.accueil;
   tall=walk?2.728:key==='elise'?taille.elise:(o.round||o.shot)&&!alite?2.728:taille.patient;
   const signal=signes(o);
   wet.value=signal.sueur?o.story==='p12'?2:1:0;
   // Même base anatomique, tenues distinctes conservées aux différents temps du cas.
   const couleur=key==='elise'&&(({agitation:0x86cdff,sugar:0x72e3aa,fragileDM:0xd9adff,resist:0x7ae1e8,floor:-1,comfort:-1})[o.story]||o.look[3]);
   veste.value.setHex(couleur>0?couleur:0).multiplyScalar(1.43);
   pain.value=signal.crispation;clock.value=signal.temps;
   const oxygen=o.story==='p11'&&!!pt.cannula?.visible;
   if(oxygen&&!canule)canule=lunettesOxygene(b.Head);
   if(canule)canule.visible=oxygen;
   const andre=o.story==='p1';style.value=Number(andre);identity?.(andre,lying);
   canvas.dataset.identite=({p11:'Oumar',comfort:'Jeanne',agitation:'Yvette',low:'André',p1:'André',stroke:'Éloi',sugar:'Alice',p12:'Louis',fragileDM:'Mireille',potassium:'Louis',resist:'Andréa',pump:'Léon',floor:'Élise'})[o.story]||'patient';
   knit.value.setHex(clothes[o.i%clothes.length]);
   const pigments=key==='elise'?{2:0xe9d5c3,4:0xb88670,8:0xc39077,10:0xbd8b72}:{1:0xbc988f,7:0xc19d93,12:0xd8bcb1};
   tone.value.setHex(pigments[o.i%clothes.length]||0xffffff);
   const stroke=o.story==='stroke',sign=stroke&&(o.examPart>=2||o.storyStep>=2);
   const neuro=stroke&&(o.examPart===3||o.film);
   const close=!!(signal.sueur||signal.crispation||o.film||o.hand||spoken||neuro||o.examPart>0||['head','talk','arms','pulse'].includes(o.shot?.spot));
   canvas.dataset.triangles=level(close,Number(canvas.dataset.qualite));
   root.scale.set(tall*(o.width||1),tall,tall);root.position.set(0,-(key==='elise'?.493:.461)*tall,lying?-.011:.027);
   if(alite)root.position.set(0,1.395-pt.root.position.y-.465*tall,.224-pt.root.position.z);
   else if(!lying&&!walk&&!o.round&&pt.legs[0].thigh.rotation.x<-.9)root.position.y+=.14;
   b.Spine.rotation.x=lying?0:pt.body.rotation.x*.74;
   b.Head.rotation.set(lying?.04:pt.head.rotation.x*.73-(spoken?.069:.026),sign||lying?0:clamp(pt.head.rotation.y,-.44,.44),lying?0:.54*pt.head.rotation.z);
   const deficit=signeFacial(o.story,o.storyStep,o.examPart,age,still);
   canvas.dataset.commissure=String(Math.round(deficit*100));
   face(t,spoken||stroke&&o.examPart===4&&!o.shot?.spoken,still,signal.sueur?-1.21:signal.consultation||['comfort','agitation'].includes(o.story)?-.63:key==='elise'&&!o.calm?-.92:!sign&&o.calm?.29:0,deficit);
   pt.legs.forEach((l,j)=>{
     legs(b,l,j,tall);
     const movement=pt.shoulders[j].rotation.x;
     const test=neuro||o.story==='trauma'&&o.procedure==='arms';
     const requested=o.hand&&j===0;
     const lift=test?clamp(-movement/1.38,0,1):requested?.61*(still?1:T.MathUtils.smoothstep(age,0,.86)):0;
     const seated=l.thigh.rotation.x<-.9&&!lying;
     const support=seated&&!requested?1-lift:0;
     arm(j,lift,(requested?.34*lift:0)+.73*support,1.19*lift-.26*support,0,walk?movement*.77:-.248*support,lying?.052:.056*support);
     if(support)b['Elbow'+(j?'L':'R')].rotation.y-=(j?1:-1)*.29*support
   })
   if(alite){
      demiAssis(b,tall,t,entree?o.releve:0,still,o.hand,false);
      if(!entree){
        b.Head.rotation.set(pt.head.rotation.x*.74+.128,clamp(pt.head.rotation.y,-.46,.46),.54*pt.head.rotation.z);
        b.Spine.rotation.x+=.51*pt.body.rotation.x;
        if(!still)b.Chest.rotation.x+=.014*Math.sin(t*1.95)
      }
   }
   // La somnolence suit la scène et disparaît au réveil. Aucun signe
   // pathologique n’est propagé au personnage du dossier suivant.
   const oumar=o.story==='p11',endormi=oumar&&o.storyStep<4;
   const paupieres=o.round?.sleep||['quiet','trauma','heat','sepsis','sodium','mixed'].includes(o.story);
   const baisse=endormi?1:paupieres?clamp(1-pt.eyelids[0].scale.y,0,1):0;
   fermeture.value=baisse;
   if(baisse){
     skin.morphTargetInfluences[2]=Math.max(skin.morphTargetInfluences[2],.91*baisse);
     b.Head.rotation.x+=endormi?.162:.03*baisse;
   }
   if(andre&&o.storyStep<5){
    // Rétention douloureuse avant drainage. La mimique s'atténue au
    // soulagement. Ne pas altérer la latéralité de l'examen neurologique.
    const tension=o.storyStep===2?.76:.47;
    skin.morphTargetInfluences[1]=-.79;
    const pli=skin.morphTargetDictionary.Crispation;
    if(pli!=null)skin.morphTargetInfluences[pli]=tension;
    pain.value=tension;
    if(!still)b.Head.rotation.x+=.025*sin(t*2.35);
   }
   if(oumar&&o.film){
      // Deux cycles visibles sur les quinze secondes du scénario. Le
      // volume reste lié au curseur, y compris lors de la relecture.
      const volume=clamp((pt.body.scale.z-1)/.28,0,1);
      b.Chest.scale.z=1+.168*volume;
      b.Chest.rotation.x=.016-.064*volume;
      b.Spine.rotation.x=-.07-.035*volume;
      skin.morphTargetInfluences[0]=.12+.23*volume;
   }else if(o.breath&&!still&&!lying){
     // La variation suit le mouvement du thorax calculé par le cas.
     b.Chest.scale.z+=clamp(pt.body.scale.z-1,0,.24)*.46;
   }
   // L'appui doit être recalculé après le mouvement respiratoire, avant
   // tout retrait de protection ou tremblement demandé par le scénario.
   if(alite)appuisLit(b,tall,entree?o.releve:0,o.hand);
   if((o.story==='swallow'&&o.examMode==='armed'||o.story==='memory'||o.story==='quiet')&&pt.openLip.visible){
     skin.morphTargetInfluences[0]=clamp(pt.openLip.scale.y*8,0,.95);
     b.Head.rotation.x=pt.head.rotation.x;
   }
   if(signal.sueur||signal.crispation||signal.observe||signal.cherche||o.story==='comfort'){
    const w=skin.morphTargetInfluences,c=signal.crispation,idx=skin.morphTargetDictionary.Crispation;
    if(idx!=null)w[idx]=c;
    if(c){
     w[0]=Math.max(w[0],(.428+(still?0:.146*sin(signal.temps*7.7)))*c);
     w[2]=Math.max(w[2],.54*c);
    }
    reaction(b,tall,signal,still,alite);
    const marks=[];
    if(signal.sueur)marks.push('sueurs');
    if(signal.cherche)marks.push('recherche');
    if(signal.mains>.07)marks.push('mains');
    if(c>.2)marks.push('crispation');
    if(signal.protection>.51)marks.push('protection');
    if(marks.length)canvas.dataset.indices=marks.join(' ');
   }
 }}
}
function nurse(a,portrait,key){
 const {root,b,reset,arm,face,level}=a;
 let dossier;
 function note(anchor){
   if(!dossier){
     dossier=new T.Group();root.add(dossier);
     const rect=(color,w,h,d,x,y,z)=>{
       const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}));
       m.position.set(x,y,z);dossier.add(m)
     };
     rect(0x244660,.18,.009,.133,0,0,0);
     rect(0xfaf5e9,.172,.003,.126,0,.005,0);
     for(const z of [-.035,-.018,0,.018,.036])rect(0x86a9ae,.119,.001,.005,-.015,.007,z)
   }
   dossier.position.copy(anchor.center);dossier.quaternion.copy(anchor.rot);
 }
 const doctor=key==='medecin';
 return {root,bones:b,set(p,t,still,speaking,canvas){
   reset();
   const tall=portrait?5.65:p.arrive||p.consult?taille[key]:p.floor||p.legs?2.584:taille[key];
   const head=p.head.rotation;
   const triangles=level(portrait||speaking||!!p.telephone?.()?.visible,Number(canvas.dataset.qualite));
   if(key==='soignante')canvas.dataset.ideTriangles=triangles;
   if(p.arrive)canvas.dataset.arrive=String(Math.round(p.arrive.phase*100));
   root.scale.set(tall,tall,portrait?3.72:tall);
   root.position.set(0,portrait?.304-.922*tall:(p.floor?1.269:0)-.493*tall,portrait?.469:.028);
   b.Spine.rotation.x=p.body?.rotation.x||0;
   b.Head.rotation.set(head.x*.68,clamp(head.y,-.57,.57),.33*head.z);
   if(!still){
     b.Neck.rotation.y=.038*sin(1.6*t);
     b.Chest.rotation.y=-.029*cos(1.45*t)
   }
   const offset=doctor?1.27:key==='aidante'?.64:0;
   face(t+offset,speaking,still,speaking?.09:doctor?.04:.15);
   if(!still)b.Chest.scale.z=1+.009*sin((t+offset)*1.76);
   if(p.arrive||p.consult)root.position.z=0;
   if(p.consult)root.position.y+=.006*tall;
   if(dossier)dossier.visible=!!p.consult;

   for(const j of [0,1]){
    const l=p.legs?.[j],source=p.arms?.[j],shoulder=p.shoulders?.[j];
    if(l)legs(b,l,j,tall);
    const reach=source?clamp((p.floor?.65:1.23)-source.rotation.x,0,1.5):0;
    const lift=clamp(-(shoulder?.rotation.x||0)/1.384+.132*reach,0,1);
    arm(j,lift,.69*reach,.47*reach,reach);
    if(source)b['Elbow'+(j?'L':'R')].rotation.y+=.48*source.rotation.y
   }
   if(p.arrive)infirmiere(b,tall,p.arrive,t,still);
   if(doctor&&p.consult)note(prescripteur(b,tall,p.consult,t,still));
   if(!still){
     b.Head.rotation.x+=.013*sin((t+offset)*1.65);
     b.Head.rotation.z+=.017*sin((t+offset)*1.01)
   }
   const mobile=p.telephone?.();
   if(mobile?.visible){
     if(mobile.parent!==p.root)p.root.add(mobile);
     const point=b.WristR.localToWorld(V(.021,-.052,.019));
     mobile.position.copy(root.worldToLocal(point)).multiply(root.scale).add(root.position);
     mobile.rotation.set(-.085,-.33,.038)
   }
 }}
}
export function tripo(key,portrait=false){
 const id=key+Number(portrait);
 if(!active.has(id)){
   active.set(id,null);
   read(key).then(src=>{
     const ide=['medecin','aidante','soignante'].includes(key),a=instantiate(src,ide);
     active.set(id,ide?nurse(a,portrait,key):portrait?planDeSoin(a,key):patient(a,key));changed()
   }).catch(()=>{ /* Le rig historique reste utilisable hors ligne. */ })
 }
 return active.get(id)
}
export async function movement(parent){
 const a=instantiate(await read('patient'),false);
 const {root,b,arm,reset,face,level,skel}=a;
 const map={spine01:b.Spine,spine02:b.Spine2,spine03:b.Chest,head:b.Head};
 for(const L of ['R','L']){
   for(const [alias,k] of Object.entries({upperleg01:'Thigh',lowerleg01:'Calf',foot:'Foot',wrist:'Wrist'}))map[alias+'.'+L]=b[k+L]
 }
 // Le solveur de marche utilise les longueurs du squelette importé.
 const scale=3.206;
 root.scale.setScalar(scale);root.position.set(0,-scale*.461,scale*.009);
 parent.add(root);
 return {root,map,skel,level,form:new T.Group(),lengths:[.211*scale,.184*scale,.066*scale],
  pose(t){reset();face(t,false,false)},
  armDrive(s,reach,twist,dz,t,flex=0){arm(s>0?1:0,reach,flex,twist,0,-dz)}
 }
}
