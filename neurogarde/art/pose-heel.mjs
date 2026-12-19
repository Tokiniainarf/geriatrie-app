// Exporte les deux positions du cas d’Emma, sans importer de photo ni de texte.
import fs from 'node:fs';
import path from 'node:path';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {careModels} from '../src/care-models.js';
const directory=process.argv[2];
if(!directory)throw Error('Indiquer un dossier de travail');
const place=(p,obj,x=0,y=0,z=0)=>{p.add(obj);obj.position.set(x,y,z);return obj};
const group=(p,x,y,z)=>place(p,new T.Group(),x,y,z);
const mesh=(p,g,c,x,y,z)=>place(p,new T.Mesh(g,new T.MeshLambertMaterial({color:c})),x,y,z);
const cyl=(p,c,x,y,z,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,60),c,x,y,z);
const box=(p,c,x,y,z,w,h,d,r)=>mesh(p,new RoundedBoxGeometry(w,h,d,5,r||0),c,x,y,z);
const model=careModels({T,group,mesh,cyl,box,batch(){},shade(){}});
const root=new T.Group(),show=model.patient(root,'heelRed',0x9b5638);
for(const f of [0,1]){
  const objects=[];
  show(f);
  root.updateMatrixWorld(true);
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld);
    const points=Array.from(g.attributes.position.array),index=Array.from(g.index?.array||Array.from({length:points.length/3},(_,i)=>i));
    const colors=g.attributes.color?Array.from(g.attributes.color.array):o.material.color.toArray();
    objects.push({points,index,colors});
  });
  fs.writeFileSync(path.join(directory,'pose-'+f+'.json'),JSON.stringify(objects));
}
