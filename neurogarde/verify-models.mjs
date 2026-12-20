// Validation de la géométrie avant assemblage et rendu des supports 3D.
// Aucune texture ni dépendance à un écran n'est nécessaire.
import assert from 'node:assert/strict';
import * as T from 'three';
import {tissueModel} from './src/tissue-model.js';
const group=(root,x=0,y=0,z=0)=>{
 const g=new T.Group();
 g.position.set(x,y,z);root.add(g);return g
};
const mesh=(root,geometry,color,x,y,z)=>{
 const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color}));
 m.position.set(x,y,z);root.add(m);return m
};
const noop=()=>new T.Object3D();
const model=tissueModel({T,props:new T.Group(),group,mesh,
 box:noop,ball:noop,pipe:noop,paint:noop,plane:noop,label:noop,batch:noop});
function examine(id,spot){
 model.enter(id,spot);
 assert(model.root.visible);
 const contents=model.root.children.filter(g=>g.visible);
 assert.equal(contents.length,1);
 const part=contents[0];
 part.updateWorldMatrix(true,true);
 part.traverse(node=>{
  if(!node.isMesh)return;
  const g=node.geometry;
  assert(g.index.count>0&&g.index.count%3===0);
  assert([...g.attributes.normal.array].every(Number.isFinite));
  for(const coord of g.attributes.position.array){
   assert(Number.isFinite(coord)&&Math.abs(coord)<.65,'surface hors du champ de la maquette')
  }
 });
 return part
}
function probe(model,x,z){
 const origin=model.localToWorld(new T.Vector3(x,1,z));
 const hit=new T.Raycaster(origin,new T.Vector3(0,-1,0)).intersectObject(model)[0];
 assert(hit,'surface manquante');
 return model.worldToLocal(hit.point).y
}
const first=examine('sacrum','surface');
const shallow=examine('sacrum','section');
const deep=examine('dressing','section');
assert(!first.visible&&!shallow.visible);
for(const part of [shallow,deep]){
 for(let i=0;i<17;i++)for(let j=0;j<7;j++){
  const y=probe(part,-.58+i*.0725,-.35+j*.08);
  assert(y>-.177&&y<.219,'la coupe ne doit jamais exposer le muscle');
 }
 assert(Math.abs(probe(part,-.45,0)-.218)<1e-4);
}
assert(probe(shallow,.063,.124)>.041,'le derme reste visible');
assert(probe(deep,.063,.124)<.041,'la graisse est exposée');
const gauze=examine('dressing','gauze');
assert(!deep.visible);
assert.equal(examine('sacrum','section'),shallow);
assert(!gauze.visible);
model.enter('floor','head');
assert(!model.root.visible);
console.log('Deux profondeurs vérifiées par lancer de rayons, pansement, limites des surfaces et visibilité après retour OK.');

// Pied et mollet. Contrôle du relief sous plusieurs incidences, des côtés
// homologues et du site d’examen sur la vraie géométrie du jeu.
const {anatomicalFoot,plantarPoint,addFinding}=await import('./src/foot-model.js');
const {careModels}=await import('./src/care-models.js');
const limbRoot=new T.Group();
const legs=[false,true].map(right=>anatomicalFoot(limbRoot,0x935539,false,right));
const whole=anatomicalFoot(limbRoot,0x935539,true);
for(const leg of [...legs,whole]){
 const [skin,nails]=leg.children;
 assert.equal(nails.children.length,5,'Cinq ongles individualisés');
 const positions=nails.children.map(o=>o.position.clone());
 assert(positions.every((p,i)=>!i||p.x>positions[i-1].x),'Ordre des orteils');
 assert(positions.every(p=>p.y>-.6&&p.z>1.41),'Les ongles restent du côté dorsal');
 const g=skin.geometry;
 assert(g.index.count<=13500);
 assert.equal(g.userData.rgb.length,g.attributes.position.count*3);
 const shape=new T.Box3();
 for(const i of g.index.array)shape.expandByPoint(new T.Vector3().fromBufferAttribute(g.attributes.position,i));
 assert(shape.min.z<-.46&&shape.max.z>1.87);
 assert(shape.min.y>-.724&&shape.min.y<-.678);
 if(leg!==whole)assert(shape.max.y<1.46,'Le tibia ne dépasse pas du pantalon');
 leg.traverse(o=>{
  if(o.isMesh)for(const a of ['normal','position','color'])assert(o.geometry.attributes[a].array.every(Number.isFinite));
 });
}
for(const leg of legs){
 const forefoot=addFinding(leg,'sole');
 assert(forefoot.position.distanceTo(plantarPoint(-.224,1.163))<.001);
 const toe=leg.children[1].children[0];
 assert(Math.sign(forefoot.getWorldPosition(new T.Vector3()).x)===Math.sign(toe.getWorldPosition(new T.Vector3()).x));
 assert(plantarPoint(.342,1.048).distanceTo(forefoot.position)>.43,'Test sur peau saine à distance de la plaie');
}
assert(plantarPoint(-.158,.44).y>plantarPoint(-.158,1.15).y+.12,'Présence de la voûte médiale');
// Le relevé à quatre semaines a le même repère. Seule la surface projetée
// se réduit, sans changement d'échelle du pied ni déplacement de la plaie.
{
 const area=mark=>{
  const g=mark.geometry,vertices=g.attributes.position;
  let sum=0;
  for(let i=0;i<g.index.count;i+=3){
    const [a,b,c]=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(vertices,g.index.getX(i+k)));
    sum+=Math.abs(b.sub(a).cross(c.sub(a)).y)*.5
  }
  return sum
 };
 const before=addFinding(legs[0],'plantarBaseline'),after=addFinding(legs[0],'plantarControl');
 assert(before.position.distanceTo(after.position)<1e-8);
 assert(Math.abs(area(after)/area(before)-.8)<1e-5);
 const obj=(p,c,x,y,z)=>group(p,x,y,z);
 const test=careModels({T,group,box:obj,ball:obj,cyl:obj,pipe:noop,ring:obj,rod:obj,mesh,
   label:obj,plane:obj,paint:noop,batch:noop,shade:noop});
 let reference;
 for(const subject of ['sole','coldFoot']){
  const base=new T.Group();
  const show=test.patient(base,subject,0x935539);
  const pad=base.getObjectByName('protectionPlantaire'),call=base.getObjectByName('appelDuPied');
  show(0,'');
  assert.equal(pad.visible,subject==='coldFoot');
  assert(!call.visible,'Pas de téléphone qui dévoile l’action à choisir');
  if(subject==='sole'){
    show(.45,'mono');assert(!pad.visible&&!call.visible);
    show(.43,'offload');assert(pad.visible&&!call.visible);
    show(1,'offload');assert(pad.visible&&call.visible);
    reference=pad.position.clone()
  }else{
    for(let i=0;i<=100;i++){
      show(i/100,'phone');
      assert(pad.visible&&pad.position.distanceTo(reference)<1e-8,'Protection du pied maintenue pendant l’alerte')
    }
    assert(call.visible)
  }
 }
}
for(const kind of ['heelRed','eschar','heelBlister']){
 const tray=new T.Group();
 const obj=(p,c,x,y,z)=>group(p,x,y,z);
 const lib=careModels({T,group,box:obj,ball:obj,cyl:obj,pipe:noop,ring:obj,rod:obj,mesh,
   label:obj,plane:obj,paint:noop,batch:noop,shade:noop});
 const show=lib.patient(tray,kind,0x9b5638),target=tray.getObjectByName('contact');
 const marker=addFinding(legs[0],kind);
 assert.deepEqual(marker.position.toArray(),target.position.toArray());
 const model=target.parent,skin=model.children[0].geometry;
 function heightAt(test){
  tray.updateMatrixWorld(true);
  let min=Infinity;
  for(const i of skin.index.array){
   const p=new T.Vector3().fromBufferAttribute(skin.attributes.position,i);
   if(test(p))min=Math.min(min,p.applyMatrix4(model.matrixWorld).y);
  }
  return min
 }
 const heel=v=>v.y<-.24,calf=v=>v.y>1.47&&v.y<2.8;
 show(0,'',{load:'rest'});
 assert(Math.abs(heightAt(heel)+.605)<.01,'Contact initial sur le matelas');
 show(1,'',{load:'held'});
 assert(heightAt(heel)>-.33,'Talon tenu pour le soin');
 show(1,'calf');
 assert(heightAt(heel)>-.33,'Talon libre après décharge');
 assert(Math.abs(heightAt(calf)-(-.61+.148+.317/2))<.01,'Le mollet rejoint le coussin');
 show(0,'',{load:'rest'});
 assert(Math.abs(heightAt(heel)+.605)<.01,'La relecture rétablit exactement la position de départ');
}
console.log('Pieds droit et gauche, cinq orteils, voûte plantaire, quatre signes cutanés, sensibilité et trois mises en décharge OK.');

// Tester la géométrie réellement livrée, y compris les déformations du gant et
// le dernier point de contact de la mousse, indépendamment du moteur de rendu.
{
 const {reach,createGlove}=await import('./src/glove.js');
 const {shotFor}=await import('./src/care-camera.js');
 const {heelDressing}=await import('./src/foot-model.js');
 const {ids}=await import('./src/programme.js');
 const open=reach(0),pinch=reach(1),point=reach(0,1);
 assert.equal(pinch.length,5);
 assert(open[0].distanceTo(open[1])>.72);
 assert(pinch[0].distanceTo(pinch[1])<.15);
 assert(point[1].length()>point[2].length()+.21);
 const scene=new T.Group();
 for(const right of [false,true]){
   const glove=createGlove({group,cyl:noop},scene,right);
   const coords=glove.latex.geometry.attributes.position;
   assert(coords.count>300,'Gant articulé absent');
   for(let j=0;j<=16;j++){
     glove.place(new T.Vector3(.2,.3,.1),{grip:j/16,camera:new T.Quaternion()});
     assert(coords.array.every(Number.isFinite));
     assert(glove.latex.geometry.attributes.normal.array.every(Number.isFinite));
   }
 }
 const support=new T.Group();scene.add(support);support.rotation.x=-Math.PI/2;
 const foam=heelDressing(support),pos=foam.geometry.attributes.position,rest=pos.array.slice();
 foam.fold(scene,0,0);
 assert.notDeepEqual(pos.array,rest);
 for(const t of [.1,.25,.5,.75,.9,1]){
   const anchors=foam.fold(scene,t,t);
   assert(anchors.every(p=>p.toArray().every(Number.isFinite)));
   assert(pos.array.every(Number.isFinite));
 }
 assert.deepEqual(pos.array,rest,'La mousse reprend le relief du talon');
 const start=shotFor(null,{load:'rest'},0,true);
 const exam=shotFor(null,{load:'held',lift:true},1,true);
 assert(exam.pitch<-.53&&exam.magnify>start.magnify*2);
 const aim=t=>shotFor(null,{action:'heelFoam'},t,true);
 assert(aim(.51).pitch<-.5&&aim(1).pitch>-.19&&aim(1).magnify<aim(.51).magnify);
 for(const c of [ids.heel,ids.dressing]){
   for(const s of c.steps){
     if(!s.treatment)continue;
     const w=s.treatment;
     for(let i=0;i<=20;i++){
        const data=shotFor(null,{...w,action:w.apply||w.equipment?.[0]},i/20,/^heel|^eschar/.test(w.subject));
        assert(Object.values(data).every(Number.isFinite),'Caméra invalide · '+w.key);
        assert(data.magnify>0&&data.magnify<4.01)
     }
   }
 }
 console.log('Deux mains, cinq doigts, pince pouce-index, enroulement de la mousse et cadrages automatiques contrôlés.');
}

// Le trait est construit par 65 lancers de rayon sur le maillage, jamais
// superposé dans l'écran. Il doit rester sur l'os pendant la rotation.
{
 const {femur}=await import('./src/round-femur.js');
 const deck=new T.Group();
 let mark;
 const pipe=(parent,color,path)=>{
  if(color===0xed5849)mark={parent,path}
 };
 const frame=femur({deck,deps:{T,group,box:noop,ball:noop,pipe,batch:noop},label:noop,
  look:(camera,...target)=>assert(target.every(Number.isFinite))});
 const geometry=deck.children[0].children.find(o=>o.isMesh).geometry;
 assert(geometry.attributes.position.count>2000);
 assert(geometry.index.count>15000);
 const vertices=geometry.attributes.position;
 assert(vertices.array.every(Number.isFinite));
 assert(geometry.index.array.every(i=>i<vertices.count));
 assert.equal(mark.path.length,65,'Trait continu sur le col du fémur');
 let prev=new T.Vector3().fromArray(mark.path.at(-1));
 for(const xyz of mark.path){
  const pos=new T.Vector3().fromArray(xyz);
  assert(pos.distanceTo(prev)<.1,'Repères consécutifs sur une même surface');
  prev=pos
 }
 frame({},0);assert(!mark.parent.visible);
 const rotation=deck.children[0].rotation.y;
 frame({},2.6);assert(mark.parent.visible);assert.notEqual(deck.children[0].rotation.y,rotation);
 frame({},13);assert(mark.parent.visible);
 console.log('Fémur, '+geometry.index.count/3+' triangles et '+mark.path.length+' points de repérage contrôlés.')
}

{
 const {fragments}=await import('./src/round-hip.js');
 const pieces=fragments(T);
 for(const [name,mesh] of Object.entries(pieces)){
   const g=mesh.geometry,idx=g.index.array,p=g.attributes.position;
   assert(g.attributes.normal.array.every(Number.isFinite));
   assert(p.array.every(Number.isFinite));assert(idx.length>7200);
   // Les normales des faces de coupe sont distinctes de la surface
   // corticale. Vérifier les arêtes par leurs coordonnées dans l'espace.
   const point=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e6)).join('_');
   const edges=new Map();
   for(let i=0;i<idx.length;i+=3){
    const tri=[point(idx[i]),point(idx[i+1]),point(idx[i+2])];
    for(let k=0;k<3;k++){
      const a=tri[k],b=tri[(k+1)%3];assert.notEqual(a,b);
      const key=[a,b].sort().join(' '),orientation=+(a<b);
      const pair=edges.get(key)||[0,0];pair[orientation]++;
      edges.set(key,pair)
    }
   }
   for(const e of edges.values())assert.deepEqual(e,[1,1],name+' · chaque arête est commune à deux faces orientées');
   g.computeBoundingBox();
   assert(g.boundingBox.min.y<(name==='head'?.15:-1.51));
   if(name==='head')assert(g.boundingBox.min.y>-.36,'La tête est indépendante de la diaphyse')
 }
 console.log('Hanche de Berthe · deux fragments fermés et orientés.')
}

{
 const {placement,routeLine}=await import('./src/round-drain.js');
 const holder=new T.Group();holder.scale.setScalar(.71);
 const line=new T.CatmullRomCurve3(Array.from({length:12},()=>new T.Vector3()));
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 const last=new T.Vector3(),probe=new T.Vector3();
 for(const folded of [false,true]){
  let old;
  for(let tick=0;tick<=2100;tick++){
   const t=tick/500;
   const {x,y,z,tilt,yaw}=placement(t);
   holder.position.set(x,y,z);holder.rotation.set(tilt,yaw,0,'YXZ');
   routeLine(line.points,holder,t,folded);
   const p=holder.localToWorld(v(0,.427,0));
   assert(p.distanceTo(line.points.at(-1))<1e-6,'Circuit fermé');
   const outlet=holder.localToWorld(v(-.275,-.68,0));
   assert(outlet.y>.14,'Robinet au-dessus du sol');
   if(old)assert(outlet.distanceTo(old)<.01,'Continuité du mouvement de la poche');
   old=outlet;
   for(let j=0;j<=68;j++){
    line.getPoint(j/68,probe);
    assert([probe.x,probe.y,probe.z].every(Number.isFinite));
    if(j){
     assert(probe.distanceTo(last)>1e-5,'Tubulure sans section écrasée');
     if(t>=3.925)assert(probe.y<last.y,'Pente continue après fixation')
    }
    last.copy(probe)
   }
  }
  for(const d of [-1,1]){
    const hook=holder.localToWorld(v(.334*d,.655,-.151));
    assert(Math.abs(hook.x-1.301)<.019&&hook.y>1.059&&hook.y<1.111&&hook.z>1.914&&hook.z<2.957);
  }
  assert(holder.localToWorld(v(0,.34,0)).y<1.24,'Haut du collecteur sous le niveau du matelas');
 }
 console.log('Drainage en système clos · 4 202 positions, pente finale et deux attaches au cadre contrôlées.')
}
