// Une seule forme pour la chambre, la plante et la mise en décharge.
// Repère du patient, en décimètres. Origine à la cheville, +Z vers les
// orteils, +Y vers le genou. Le pied gauche est symétrisé pour le droit.
import * as T from 'three';
import {count,packed} from './foot-mesh.js';

const vec=(...a)=>new T.Vector3(...a);
const cache=new Map();
const saved=(key,make)=>{
 if(!cache.has(key))cache.set(key,make());
 return cache.get(key)
};
const blend=T.MathUtils.smoothstep;
function source(){
 const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0)),data=new DataView(bytes.buffer);
 const xyz=new Float32Array(count*3),shade=new Float32Array(count);
 for(let j=0;j<count;j++){
  for(let k=0;k<3;k++)xyz[3*j+k]=data.getInt16(7*j+2*k,true)/1000;
  shade[j]=bytes[7*j+6]/255
 }
 const start=7*count,faces=new Uint16Array((bytes.length-start)/2);
 for(let j=0;j<faces.length;j++)faces[j]=data.getUint16(start+2*j,true);
 return {xyz,shade,faces}
}
function base(full){
 const {xyz,faces}=saved('raw',source),g=new T.BufferGeometry(),indices=[];
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2];
  if(Math.min(xyz[a*3+1],xyz[b*3+1],xyz[c*3+1])<(full?3.026:.605))indices.push(a,b,c)
 }
 // The last loop lies inside the trouser cuff. No cut can show through it.
 const points=xyz.slice();
 for(let i=0;i<points.length;i+=3){
   const h=points[i+1],k=blend(h,3.015,3.38);
   points[i]*=1-.32*k;
   points[i+2]=.18+(points[i+2]-.18)*(1-.32*k)
 }
 g.setAttribute('position',new T.BufferAttribute(points,3));
 g.setIndex(indices);g.computeVertexNormals();
 return g
}
function colorize(geom,fn){
 const pos=geom.getAttribute('position'),tint=new T.Color(),cols=new Float32Array(pos.count*3),cpu=new Uint8ClampedArray(cols.length);
 for(let j=0;j<pos.count;j++){
   fn(tint,j,pos.getX(j),pos.getY(j),pos.getZ(j));
   tint.toArray(cols,j*3);
   tint.convertLinearToSRGB().multiplyScalar(255).toArray(cpu,j*3)
 }
 geom.setAttribute('color',new T.BufferAttribute(cols,3));
 // Même teinte dans le moteur WebGL et dans le rendu logiciel hors ligne.
 geom.userData.rgb=cpu;return geom
}
function skinGeometry(full,skin){
 const g=saved('base'+full,()=>base(full)).clone();
 const {shade}=saved('raw',source);
 const skinColor=new T.Color(skin);
 const sole=skinColor.clone().lerp(new T.Color(0xffc7a6),.36);
 const toes=skinColor.clone().lerp(new T.Color(0xef937e),.47);
 const heelPad=skinColor.clone().lerp(new T.Color(0xffaa86),.47);
 const arch=skinColor.clone().lerp(new T.Color(0xffdcca),.49);
 const gaussian=t=>Math.exp(-t*t);
 const normal=g.getAttribute('normal');
 return colorize(g,(t,j,x,y,z)=>{
    const pad=blend(-y,.42,.71)*blend(-normal.getY(j),-.43,.55);
    const digit=blend(z,1.28,1.73),heel=blend(-z,.216,.48)*blend(-y,.12,.58);
    t.copy(skinColor).lerp(sole,pad).lerp(toes,(digit*.61+heel*.49)*(1-pad*.4));
    const archLine=gaussian((z-.505)/.434)*blend(.2-x,-.22,.39);
    const cushion=gaussian((z+.196)/.257)+gaussian((z-1.09+.23*x)/.255)+digit;
    const fold=gaussian((z-1.41+.36*x)/.066);
    t.lerp(arch,archLine*pad).lerp(heelPad,Math.min(1,cushion)*pad);
    t.multiplyScalar(shade[j]*shade[j]*(1-.29*fold*pad))
 })
}
const tinted=new T.MeshLambertMaterial({vertexColors:true});
function surface(p,geom){
 const o=new T.Mesh(geom,tinted);p.add(o);
 o.castShadow=true;o.receiveShadow=false;
 return o
}
// Les détails suivent la surface réelle, y compris au changement d’angle.
// Les rayons sont calculés une seule fois par repère anatomique.
function nearby(origin,radius){
 const {xyz,faces}=saved('raw',source),triangles=[];
 const lo=origin.clone().addScalar(-radius),hi=origin.clone().addScalar(radius);
 const a=vec(),b=vec(),c=vec(),box=new T.Box3(lo,hi),triangle=new T.Triangle(a,b,c);
 for(let i=0;i<faces.length;i+=3){
   a.fromArray(xyz,faces[i]*3);b.fromArray(xyz,faces[i+1]*3);c.fromArray(xyz,faces[i+2]*3);
   if(box.intersectsTriangle(triangle))triangles.push(triangle.clone())
 }
 return triangles
}
function hit(origin,normal,triangles=nearby(origin,.8)){
 const ray=new T.Ray(origin.clone().addScaledVector(normal,1.2),normal.clone().negate());
 const point=vec(),test=vec();
 let best=Infinity;
 for(const {a,b,c} of triangles){
    if(!ray.intersectTriangle(a,b,c,true,test))continue;
    const d=ray.origin.distanceToSquared(test);
    if(d<best){point.copy(test);best=d}
 }
 if(!Number.isFinite(best))throw Error('Repère hors du pied '+origin.toArray().join(','));
 return point
}
export function plantarPoint(x,z){return hit(vec(x,0,z),vec(0,-1,0))}
function markSurface(origin,normal,w,h,rings,steps,shape){
 const front=normal.clone().normalize(),side=vec(1,0,0).projectOnPlane(front).normalize();
 const up=vec().crossVectors(front,side),triangles=nearby(origin,Math.max(w,h)*2+.04);
 const center=hit(origin,front,triangles);
 const points=[],indices=[],tones=[];
 for(let m=0;m<=rings;m++)for(let j=0;j<(m?steps:1);j++){
   const a=j*2*Math.PI/steps,r=m/rings;
   const [u,v,offset,tone]=shape(r*Math.cos(a),r*Math.sin(a),r,a);
   const p=center.clone().addScaledVector(side,w*u).addScaledVector(up,h*v);
   const q=hit(p,front,triangles).addScaledVector(front,.005+offset).sub(center);
   points.push(q.x,q.y,q.z);tones.push(tone);
   if(m){
     const b=1+(m-1)*steps,k=b+j,next=b+(j+1)%steps;
     if(m===1)indices.push(0,k,next);
     else indices.push(k-steps,k,next,k-steps,next,next-steps);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setIndex(indices);g.computeVertexNormals();
 return {g:colorize(g,(t,j)=>t.copy(tones[j])),center}
}
const nailCenters=[[-.264,1.813,.082,.062],[-.029,1.767,.05,.042],[.121,1.703,.043,.039],[.264,1.595,.035,.031],[.405,1.518,.033,.031]];
function nails(skin){
 const root=new T.Group();
 const pink=new T.Color(skin).lerp(new T.Color(0xffd5bf),.55),edge=new T.Color(0xffead5);
 for(const [x,z,w,h] of nailCenters){
  const {center,g}=markSurface(vec(x,-.503,z),vec(0,.961,.276),w,h,3,14,(u,v,r)=>{
   const q=a=>Math.sign(a)*Math.abs(a)**.72;
   return [q(u),q(v),.003*(1-r*r),pink.clone().lerp(edge,.22*(1-r)+(v<-.71?.46:0))]
  });
  const piece=surface(root,g);piece.position.copy(center);piece.castShadow=false
 }
 return root
}
const marks={
 heelRed:[0xc64649,0xd84a48,0xb95745],
 heelBlister:[0xffead1,0xf5ae63,0xbf4f40],
 eschar:[0x302028,0x443034,0x996453],
 sole:[0xb44a45,0xaf4040,0xf7bf7a]
};
function stamp(kind){
 const sole=kind==='sole',blister=kind==='heelBlister',dark=kind==='eschar';
 const [center,mid,rim]=marks[kind].map(c=>new T.Color(c));
 const shift=sole?vec(-.224,-.66,1.163):vec(.003,-.41,-.239);
 const outward=sole?vec(0,-1,0):vec(-.073,-.742,-.666);
 const w=sole?.153:.192,h=sole?.176:.155;
 return markSurface(shift,outward,w,h,8,32,(u,v,r,a)=>{
  const irregular=1+(dark?.092:.044)*Math.sin(5*a+.6)+.026*Math.sin(3*a);
  const relief=blister?.057*(1-r*r):sole?.016*Math.exp(-52*(r-.76)**2):.002;
  const color=center.clone().lerp(mid,blend(r,.12,.57)).lerp(rim,blend(r,sole?.5:.8,sole?.68:1));
  if(blister)color.lerp(new T.Color(0xfffaff),Math.exp(-((u+.32)**2*30+(v-.41)**2*81)));
  return [u*irregular,v*irregular,relief,color]
 })
}
export function addFinding(model,kind){
 const {g,center}=saved(kind,()=>stamp(kind));
 const mark=surface(model,g);mark.position.copy(center);mark.castShadow=false;
 return mark
}
export function anatomicalFoot(parent,skin,full=false,right=false){
 const model=new T.Group();parent.add(model);
 model.scale.x=right?-1:1;
 surface(model,saved('skin'+skin+'-'+full,()=>skinGeometry(full,skin)));
 model.add(saved('nails'+skin,()=>nails(skin)).clone());
 return model
}
