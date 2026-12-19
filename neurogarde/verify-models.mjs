// Validation de la géométrie avant assemblage et rendu des supports 3D.
// Aucune texture ni dépendance à un écran n'est nécessaire.
import assert from 'node:assert/strict';
import * as T from 'three';
import {tissueModel} from './src/tissue-model.js';
const group=(root,x,y,z)=>{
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
