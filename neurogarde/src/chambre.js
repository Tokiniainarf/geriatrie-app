import {mediaPath} from './media-path.js';
import {acoustique} from './acoustique.js';
// Mobilier articulé sur les repères physiques du jeu. Tous les états sont
// purement visuels. Une attente réseau n'empêche ni le soin ni la réponse.
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {personnage} from './equipe.js';
import {marche,taille} from './appuis.js';
import {articulation} from './organes-mobiles.js';
import {embedded} from './modeles-tripo.js';
const {sin,cos,PI}=Math,turn=new T.Vector3(),eye=new T.Vector3();
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const geometry=new Map();
// Dimensions du volume de contact dans le repère du service, pivot centré au sol.
export const empreintes={
 lit:[1.979,1.937,3.986],fauteuil:[1.439,1.706,1.394],chevet:[1.09,1.372,.93],
 chariot:[1.38,1.716,.89],tete:[2.82,.423,.177],moniteur:[.938,2.54,.81],tablette:[1.89,1.677,.889],
 porte:[1.92,3.8,.188],fenetre:[4.33,3.45,.214],paravent:[2.33,3.109,.641],deambulateur:[1.13,1.52,1.18]
};
function lire(key){
 if(!geometry.has(key)){
  const gltf=new GLTFLoader().register(embedded);
  geometry.set(key,gltf.loadAsync(mediaPath('tripo/'+key+'.glb')).then(async g=>{
    let mesh;g.scene.traverse(o=>{if(o.isMesh)mesh=o});
    if(key==='moniteur'){
      // Conserver la forme du boîtier tout en allongeant le pied télescopique.
      const a=mesh.geometry.attributes.position;
      for(let i=0;i<a.count;i++){
        const y=a.getY(i);
        a.setY(i,y>.53?.69*y+.31:y>.27?.6757+(y-.53)*1.560384615:y)
      }
      a.needsUpdate=true
    }
    const wide=await g.parser.getDependency('accessor',g.parser.json.extras.wide);
    if(!mesh?.material.map||!wide?.count)throw new Error('Objet incomplet');
    const box=mesh.geometry.boundingBox||new T.Box3().setFromObject(mesh);
    const dimensions=box.getSize(new T.Vector3());
    // Les deux niveaux partagent la géométrie des sommets et les textures PBR.
    const lite=new T.BufferGeometry();
    for(const [k,v] of Object.entries(mesh.geometry.attributes))lite.setAttribute(k,v);
    lite.setIndex(wide);lite.boundingBox=box.clone();
    const m=mesh.material;m.map.anisotropy=4;
    let motion;
    if(g.parser.json.extras.motion!=null){
      motion=new T.BufferGeometry();
      for(const [k,v] of Object.entries(lite.attributes))motion.setAttribute(k,v);
      motion.setIndex(await g.parser.getDependency('accessor',g.parser.json.extras.motion));
      motion.boundingBox=box.clone()
    }
    return {full:mesh.geometry,lite,motion,m,dimensions}
  }).catch(()=>null))
 }
 return geometry.get(key)
}
export function service({T,room,canvas,staticRoom,bedSet,chair,plate,sideTable,infusion,monitor,screenTex,parts,group,shade,box,plane,paint,refresh}){
 const units=[],built=new Set(),bedside=group(staticRoom);
 function staff(role){
   const root=group(bedside),head=group(root),body=group(root);
   const contact=group(bedside);shade(contact,0,.013,0,1.58,.85,.61);
   root.visible=contact.visible=false;
   return personnage({role:()=>role,root,body,head,contact,replace:[body,head]})
 }
 const ide=staff('Soignante'),doc=staff('Médecin');
 const pose=(who,x,y,z,yaw)=>{
    who.root.position.set(x,y,z);who.root.rotation.y=yaw;
    who.contact.position.set(x,0,z);who.contact.rotation.y=yaw
 };
 let temps=0,enabled=false,progress=0,delta=0,now=0,auto=0,freeze=false,reading=0,initial=0;
 let focus='',close=0,visiting=false,lookAt=false;
 const lastPoint=new T.Vector3(),lastEye=new T.Vector3();
 const touches={p:'porte',f:'jour',c:'chariot',t:'chevet',r:'roll',b:'rail',m:'paravent',s:'ecran'};
 function sync(){
    const open=Object.keys(target).filter(k=>target[k]).join(' ');
    if(canvas.dataset.objets===open)return;
    canvas.dataset.objets=open;
    for(const button of document.querySelectorAll('[data-cmd^="piece:"]')){
     const id=touches[button.dataset.cmd.slice(6)];
     if(id){
       button.setAttribute('aria-pressed',String(!!target[id]));
       button.style.background=target[id]?'#056e62':'';
       button.style.color=target[id]?'#fff':''
     }
    }
 }
 const active={},target={};
 let dernierPas=0,portePhase=0;
 const a=new T.Vector3(),b=new T.Vector3();
 // Une seule cloison mobile réellement traversée par le trajet acoustique.
 // Le couloir se prolonge derrière le battant, dans le repère du lit.
 function ecran(ear,source,node){
   if(node===ide.root&&source.z< -1.96&&doorOpen<.55)return true;
   if(!partition.mesh||!show(partition.mesh)||node===partition.pivot)return false;
   partition.pivot.worldToLocal(a.copy(ear));partition.pivot.worldToLocal(b.copy(source));
   if(a.z*b.z>=0)return false;
   a.lerp(b,a.z/(a.z-b.z));
   return Math.abs(a.x)<1.17&&a.y>=.28&&a.y<3.12
 }
 function manipuler(id,opened){
   const item=({porte:door,jour:light,paravent:partition,chevet:side,chariot:trolley,roll:walker,rail:bed})[id];
   if(!item?.mesh||!show(item.mesh))return;
   const name=({porte:opened?'poignee':'battant',jour:'tissu',paravent:'tissu',chevet:opened?'drawer':'shut',chariot:opened?'drawer':'shut',roll:'roule',rail:'rail'})[id];
   const offset=id==='rail'?[1,.93,1.04]:id==='roll'?[0,.16,0]:[0,.96,0];
   acoustique.at(name,item.pivot,offset,.62,id)
 }
 const toggle=id=>{if(!enabled)return false;target[id]=target[id]?0:1;
    manipuler(id,target[id]);
    if(id!=='ecran')target.ecran=0;
    focus=id==='ensemble'||!target[id]?'':id;
    reading=0;sync();refresh();return true};
 const advance=(id,speed=1.6)=>{
   const a=active[id]||0,b=target[id]||0;
   if(a===b)return a;
   active[id]=freeze?b:a+Math.sign(b-a)*Math.min(Math.abs(b-a),delta*speed);
   progress+=Math.abs(active[id]-b);return active[id]
 };
 const caisson=(host,w,h,d,y,z)=>{
   const inside=group(host,0,y,z);
   box(inside,0x765844,0,-h/2,0,w,.026,d);
   for(const a of [-1,1])box(inside,0xc0ad8e,a*w/2,0,0,.02,h,d);
   inside.visible=false;return inside
 };
 let start=0,old='',interrupted=false,doorOpen=0,last='';
 const dist=new T.Vector3();
 function mount(name,host,at,options={}){
   const pivot=group(host,...at);
   pivot.name='Mobilier · '+name;
   const obj={name,host,pivot,...options};units.push(obj);
   if(options.shadow){
    const [w,,d]=empreintes[name];
    shade(pivot,0,.017,0,w*1.72,d*1.82,.46)
   }
   return obj
 }
 const bed=mount('lit',bedSet,[0,.02,1.218],{original:parts.bed});
 const seat=mount('fauteuil',chair,[0,.012,0],{original:parts.seat});
 const side=mount('chevet',sideTable,[0,0,0],{original:parts.side});
 const light=mount('fenetre',staticRoom,[-3.625,1.085,-2.032],{original:parts.window,extra:parts.paysage});
 mount('tete',staticRoom,[0,2.079,-1.98],{original:parts.cab});
 // Le pied du moniteur remplace le support. Son écran reste un canevas
 // indépendant, utilisé aussi pour la surveillance respiratoire et la SpO₂.
 const scope=mount('moniteur',monitor,[0,-1.386,-.013],{original:parts.scope,extra:parts.support});
 const screen=parts.screen;
 const tray=mount('tablette',plate,[0,-1.634,0],{original:parts.tray});
 const trolley=mount('chariot',bedside,[-3.43,.017,.24],{shadow:true});
 const partition=mount('paravent',bedside,[-4.82,.02,1.97],{shadow:true});
 partition.pivot.rotation.y=1.05;
 const walker=mount('deambulateur',bedside,[3.96,.008,1.84],{shadow:true});
 walker.pivot.rotation.y=-.63;
 const door=mount('porte',bedside,[3.95,.002,-1.957],{});
 // La poignée, le battant et l'embrasure conservent une ouverture latérale.
 const tiroir=caisson(side.pivot,.92,.19,.416,1.114,.105);
 const bac=caisson(trolley.pivot,.846,.211,.436,1.31,.105);
 bac.position.x=-.086;
 const insideSide=box(side.pivot,0x645347,0,1.12,.342,.978,.332,.034);
 const insideCart=box(trolley.pivot,0x2d4342,-.088,1.302,.316,.957,.347,.035);
 box(bac,0x54746f,0,.001,.219,.891,.246,.035,.008);
 box(bac,0xe6e1d7,0,-.077,.084,.646,.045,.147,.008);
 box(tiroir,0xb79066,0,.012,.223,.928,.281,.038,.004);
 const jamb=group(bedside,3.95,.009,-2.066);
 // Embrasure réellement traversable et couloir derrière la porte.
 box(jamb,0xe6e1d3,0,2.15,-3.39,8,4.5,.1);
 box(jamb,0x83a59c,0,.76,-3.3,8,1.53,.1);
 box(jamb,0xa1825f,0,1.526,-3.236,8,.073,.065);
 box(jamb,0x7d9392,-1.774,1.816,-3.218,1.21,3.63,.068);
 box(jamb,0xf1dca6,-1.774,2.446,-3.162,.844,.633,.067);
 box(jamb,0xbfa68b,0,.004,-1.57,2.88,.014,2.8);
 for(const sign of [-1,1])box(jamb,0x9e7756,sign*.994,1.916,.013,.087,3.83,.12,.02);
 box(jamb,0xad8764,0,3.79,.019,2.065,.104,.135,.021);

 const curtain=group(light.pivot,-2.14,0,.149);
 const fabric=new T.PlaneGeometry(3.88,3.368,96,6);
 const fp=fabric.attributes.position;
 for(let j=0;j<fp.count;j++){
   const k=fp.getX(j)+1.94;
   fp.setXYZ(j,k,fp.getY(j)+1.731,.054*cos(10*PI*k))
 }
 fabric.computeVertexNormals();
 const curtainMesh=new T.Mesh(fabric,new T.MeshStandardMaterial({color:0x84b0af,side:T.DoubleSide,roughness:.96}));
 curtainMesh.castShadow=true;curtain.add(curtainMesh);
 const wall=group(staticRoom);
 // Retours du mur sur les deux extrémités, y compris au niveau du paravent.
 for(const x of [-18.65,17.42]){
   box(wall,0xefe9df,x,4,-2.24,14,10,.22);
   box(wall,0x92b7b4,x,.8,-2.122,14,1.6,.02);
   box(wall,0x886445,x,1.58,-2.08,14,.055,.08)
 }
 const trim=0x875f41;
 for(const x of [-1.396,1.422]){
  for(let i=0;i<4;i++)box(wall,i%2?0xa27551:0xbb8b66,x+Math.sign(x)*i*.062,2.205,-2.074,.042,4.38,.053,.01);
 }
 for(let i=0;i<2;i++){
   const x=i?1.434:-1.434;
   box(wall,trim,x,.096,-2.011,.088,.19,.09,.01);
 }
 // Une lumière de fenêtre douce ancre le mobilier sur le sol.
 const floorLight=paint(512,512,(g,w,h)=>{
   const a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'rgba(255,244,197,0)');a.addColorStop(.33,'rgba(255,236,191,.61)');a.addColorStop(1,'rgba(255,241,199,0)');
   g.fillStyle=a;g.filter='blur(12px)';g.transform(1,0,.36,1,-105,0);
   for(let j=0;j<2;j++)for(let k=0;k<2;k++)g.fillRect(j*249+11,k*255+22,221,214);
 });
 floorLight.transparent=true;floorLight.depthWrite=false;
 const sun=plane(staticRoom,floorLight,-2.215,.009,3.32,6.71,6.51);
 sun.rotation.x=-PI/2;sun.rotation.z=.297;sun.receiveShadow=false;
 function init(u){
   u.wait=true;
   lire(u.name).then(item=>{
    if(!item)return;
    u.item=item;
    articulation(T,u,item,new T.Vector3(...empreintes[u.name]).divide(item.dimensions));
    if(u.original)u.original.visible=false;
    if(u.extra)u.extra.visible=false;
    if(u===scope){
     screen.position.set(-.067,.787,.198);
     const cadre=box(monitor,0x091b25,-.067,.788,.176,.701,.438,.033,.016);
     cadre.rotation.x=-.088;cadre.castShadow=false;
     screen.rotation.x=-.079;monitor.userData.centre=screen.position;
     screen.scale.set(.586,.586,1);
    }
    built.add(u.name);refresh();
   })
 }
 function show(entry){for(let node=entry;node;node=node.parent)if(!node.visible)return false;return true}
 function frame({story,step,round,shot,still,ms,camera,drag,clock,mode}){
   const key=story+'/'+step+'/'+(round?.role||'')+'/'+mode;
   if(last!==key){
    last=key;initial=ms;start=0;dernierPas=portePhase=0;reading=0;interrupted=false;focus='';close=0;
    for(const k in target)active[k]=target[k]=0;sync()
   }
   delta=Math.max(.001,Math.min(.096,(ms-now)/1000));now=ms;progress=0;
   if(drag)interrupted=true;
   const roomOn=staticRoom.visible;
   const role=round?.role;
   const scopeOnly=role==='scope'||role==='resp'||active.ecran>0;
   const bedOn=roomOn&&bedSet.visible;
   const talk=role==='ide'||role==='fam';
   const entry=story==='p1'&&step===0&&!shot&&!round&&!mode&&bedOn;
   const arrive=entry;
   visiting=entry&&!!document.getElementById('eVisite')?.open;
   if(room.fog){room.fog.near=entry?18:10;room.fog.far=entry?34:26}
   if(!visiting&&focus!=='ecran')focus='';
   enabled=roomOn&&bedOn&&!shot&&!round&&!mode&&!drag;
   freeze=!!still;
   ide.root.visible=ide.contact.visible=entry;doc.root.visible=doc.contact.visible=entry;
   if(entry){infusion.visible=false;sideTable.position.set(1.953,.004,-1.066)}
   else{sideTable.position.set(1.878,.004,-.524)}
   canvas.dataset.chambre=entry?'accueil':enabled?'lit':'';
   if(enabled&&canvas.tabIndex!==0)canvas.tabIndex=0;
   else if(!enabled&&canvas.tabIndex===0)canvas.removeAttribute('tabindex');
   if(entry&&enabled)canvas.setAttribute('aria-keyshortcuts','P F C T R M B S Escape');
   else canvas.removeAttribute('aria-keyshortcuts');
   const showDoor=arrive&&role!=='fam';
   if(!enabled&&reading){reading=target.ecran=active.ecran=0;focus='';sync()}
   const silent=still||round?.still;
   if(!start&&(!arrive||bed.mesh&&door.mesh&&canvas.dataset.tripoIde&&canvas.dataset.tripoMedecin||ms-initial>4800))start=ms;
   const elapsed=temps=silent?12:start?Math.max(0,(ms-start)*.001):0;
   // La porte pivote et se referme. Le passage est libre pendant l'arrivée.
   doorOpen=Math.max(advance('porte'),showDoor&&!silent?smooth(elapsed,0,.78)*(1-smooth(elapsed,1.63,2.68)):0);
   if(door.nodes?.battant)door.nodes.battant.rotation.y=1.48*doorOpen;
   jamb.visible=!!door.mesh;
   const shadeView=advance('jour',1.06);
   curtain.visible=!!light.mesh;curtain.scale.x=.072+.916*shadeView;
   floorLight.opacity=1-.81*shadeView;
   const rear=smooth(advance('chevet',1.14),0,1),drawer=smooth(advance('chariot',.997),0,1);
   insideSide.visible=tiroir.visible=!!side.mesh&&rear>.002;tiroir.position.z=.105+rear*.34;
   insideCart.visible=bac.visible=!!trolley.mesh&&drawer>.002;bac.position.z=.105+drawer*.325;
   if(side.nodes?.tiroir)side.nodes.tiroir.position.z=rear*.34/side.mesh.scale.z;
   if(trolley.nodes?.bac3)trolley.nodes.bac3.position.z=drawer*.325/trolley.mesh.scale.z;
   // La barrière reste baissée. La courte course montre son mécanisme,
   // sans mettre le patient sous contention ni attribuer une décision.
   const finCourse=active.rail>0;
   const garde=advance('rail',1.38);
   if(finCourse&&!garde&&enabled&&visiting&&bed.mesh)acoustique.at('verrou',bed.pivot,[1,.93,1.04],.34,'cran');
   if(bed.nodes)for(const [part,node] of Object.entries(bed.nodes)){
    if(part==='barriereD2')node.position.y=garde*.182/bed.mesh.scale.y;
   }
   if(entry){
     const stride=marche(elapsed),rise=smooth(elapsed,3.19,4.22);
     ide.arrive={stride,phase:stride.phase,rise,r:smooth(elapsed,3.34,4.29)*(1-smooth(elapsed,4.67,5.58))};
     pose(ide,stride.x,stride.hip,stride.z,stride.a);
     if(!silent&&elapsed>0){
       if(!portePhase&&elapsed<.5){manipuler('porte',true);portePhase=1}
       if(portePhase===1&&elapsed>2.42){if(!target.porte)manipuler('porte',false);portePhase=2}
       // Le pas est déclenché par la pose du pied, pas par un intervalle.
       const k=Math.floor(stride.t+.073);
       if(k>dernierPas&&k<=8&&elapsed<4.48){
         dernierPas=k;
         if(canvas.dataset.tripoIde)acoustique.at(k%2?'pas-a':'pas-b',ide.root,[k%2?-.18:.18,-stride.hip,0],.49,'pas')
       }
     }
     doc.consult={note:smooth(elapsed,.32,1.551)*(1-smooth(elapsed,2.39,3.42))};
     pose(doc,-2.41,taille.medecin*.487,1.061,1.892);
   }
   auto=entry&&!silent&&elapsed<6.36?1:0;
   const withdrawn=role==='renfort'||role==='lever'||round?.standing||round?.sit;
   walker.pivot.visible=!!(roomOn&&!withdrawn&&!talk&&['stand','frail','wardfall','p1','p4','strength'].includes(story));
   const intimate=['drainage','collecteur','diurese','vessie','scan','brassard'].includes(role)||shot?.spot==='scan';
   const folded=intimate?smooth(elapsed,.02,1.29):advance('paravent',1.01);
   const roll=advance('roll',.816);
   walker.pivot.position.set(4.052-.865*roll,.008,2.11+.878*roll);
   if(walker.nodes)for(const [part,node] of Object.entries(walker.nodes))if(part.startsWith('roue'))node.rotation.x=roll*6.66;
   partition.pivot.position.set(-4.82+folded*1.52,.021,1.95+folded*.65);
   partition.pivot.rotation.y=1.11-.49*folded;
   trolley.pivot.position.set(-3.472,.017,-.219);
   trolley.pivot.rotation.y=.27;
   let shown=[],triangles=0;
   for(const u of units){
    if(!show(u.pivot))continue;
    if(!u.wait)init(u);
    if(!u.mesh)continue;
    const d=u.pivot.getWorldPosition(dist).distanceTo(camera.position);
    const isClose=d<3.6||scopeOnly&&u===scope||u===bed&&!entry&&d<7.7;
    const essentiel=scopeOnly&&u===scope||u===bed&&focus==='rail'||
      u===trolley&&focus==='chariot'||u===side&&focus==='chevet'||u===walker&&focus==='roll';
    const budget=Number(canvas.dataset.qualite);
    triangles+=u.detail(essentiel||isClose&&budget!==2,budget>0&&!isClose);shown.push(u.name)
   }
   const signature=shown.join(',');
   if(old!==signature){old=signature;canvas.dataset.mobilier=signature}
   canvas.dataset.triDecor=String(triangles);
   // Les manipulations directes, le film clinique et les gros plans d'examen
   // conservent la caméra. Le cadrage d'arrivée n'est joué qu'à l'entrée.
   if(entry&&bed.mesh&&!interrupted){
     const ratio=camera.view.fullWidth/camera.view.fullHeight;
     const span=2*Math.tan(camera.fov*PI/360);
     const room=advance('ensemble',1.8);
     const zoom=(1-room)*smooth(elapsed,.91,5.57);
     const far=Math.max(4.874,9.495/ratio),near=Math.max(3.21,5.88/ratio);
     const wide=far+(near-far)*zoom;
     const d=wide/span,orbit=.197-.361*smooth(elapsed,.13,5.58);
     turn.set(.604-.736*zoom,1.678+.496*zoom,.372);
     eye.set(turn.x+d*sin(orbit),turn.y+d*(.139-.096*zoom),turn.z+d*cos(orbit));
     if(reading&&ms-reading>2950){target.ecran=0;reading=0;focus="";sync()}
     const large=smooth(advance('ecran',1.516),0,1);
     // Un changement de plan accompagne le geste. Ni enjeu de score,
     // ni obligation de manipuler la caméra pour lire l'objet.
     const plan=visiting&&angles[focus];
     if(plan){
       const [x,y,z,az,el,h,w]=plan;
       const depth=Math.max(h,w/ratio)/span;
       const a=freeze||close<=0?1:1-Math.exp(-delta*6);
       lastPoint.lerp(dist.set(x,y,z),a);
       lastEye.lerp(dist.set(x+depth*sin(az)*cos(el),y+depth*sin(el),z+depth*cos(az)*cos(el)),a)
     }
     close=freeze?Number(!!plan):T.MathUtils.clamp(close+(plan?1:-1)*delta*1.109,0,1);
     if(close>0&&close<1)progress++;
     if(close>0){
       const k=smooth(close,0,1);eye.lerp(lastEye,k);turn.lerp(lastPoint,k)
     }
     if(large){
       const center=screen.getWorldPosition(dist);
       const depth=Math.max(.809,1.325/ratio)/span;
       const aim=screen.getWorldDirection(new T.Vector3()).multiplyScalar(depth).add(center);
       eye.lerp(aim,large);turn.lerp(center,large)
     }
     camera.position.copy(eye);camera.lookAt(turn);
     camera.updateMatrixWorld()
   }
   lookAt=visiting||entry&&(reading>0||active.ecran>.002)
 }
 const angles={
   chariot:[-3.51,1.19,.178,-.037,.427,2.19,2.23],
   chevet:[1.965,1.102,-.638,.72,.28,2.33,2.24],
   jour:[-3.625,2.974,-1.91,.236,.069,4.52,5.4],
   porte:[3.955,1.896,-1.33,.071,.134,4.69,4.35],
   paravent:[-3.345,1.5,2.332,.42,.202,3.98,3.82],
   roll:[3.31,.865,2.78,-.322,.297,2.33,2.45],
   rail:[1.024,.98,2.27,1.036,.218,2.33,3.47]
 };
 const actions={porte:'porte',fenetre:'jour',chevet:'chevet',chariot:'chariot',deambulateur:'roll',paravent:'paravent'};
 function action(ray,camera,person){
   if(!enabled)return false;
   const targets=units.filter(u=>u.mesh&&show(u.mesh)&&u!==scope);
   const hits=ray.intersectObjects(targets.map(u=>u.mesh).concat([person,curtain]),true);
   for(const {object} of hits){
     if(!show(object))continue;
     if(object===curtainMesh)return toggle('jour');
     if(object.userData.part==='barriereD2')return toggle('rail');
     for(let current=object;current;current=current.parent){
      const o=targets.find(a=>a.mesh===current);
      if(o)return actions[o.name]?toggle(actions[o.name]):false
     }
     return false
   }
   return false
 }
 function key(value){
  if(!enabled)return false;
  const id=touches[value.toLowerCase()];
  if(value==='ensemble'){interrupted=false;target.ensemble=0;return toggle('ensemble')}
  if(value==='revoir'){
   interrupted=false;initial=now;start=reading=0;dernierPas=portePhase=0;acoustique.cut();focus='';close=0;
   for(const k in target)active[k]=target[k]=0;
   sync();refresh();return true
  }
  if(id)interrupted=false;
  if(id&&document.getElementById('eVisite'))return toggle(id);
  if(value==='Escape'){
   lookAt=false;
   const visit=document.getElementById('eVisite');if(visit)visit.open=false;
   for(const k in target)target[k]=0;reading=0;focus='';sync();refresh();return true
  }
  return false
 }
 return {frame,action,key,ecran,
   focusScope(){if(enabled&&!freeze){interrupted=false;reading=now;focus='ecran';target.ecran=1;sync();refresh()}},
   cancel(){interrupted=true;reading=0;target.ecran=0;sync()},
   get cinema(){return !!auto&&!interrupted&&!reading&&temps<5.24},get temps(){return temps},get observing(){return lookAt},get moving(){return auto||reading||progress>.001||(!freeze&&active.ecran>.002&&enabled)}
 }
}
