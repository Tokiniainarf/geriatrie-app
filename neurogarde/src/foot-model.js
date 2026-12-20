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
 heelBetter:[0xe6b78a,0xd78e6a,0xa6624e],
 eschar:[0x302028,0x443034,0x996453],
 sole:[0xb44a45,0xaf4040,0xf7bf7a]
};
function stamp(kind){
 const measured=kind==='plantarBaseline'||kind==='plantarControl';
 const sole=kind==='sole'||measured,blister=kind==='heelBlister',dark=kind==='eschar';
 const [center,mid,rim]=marks[measured?'sole':kind].map(c=>new T.Color(c));
 const shift=sole?vec(-.224,-.66,1.163):vec(.003,-.41,-.239);
 const outward=sole?vec(0,-1,0):vec(-.073,-.742,-.666);
 // La vue de suivi conserve exactement la même échelle et le même pied.
 // La surface du contour projeté est réduite de 20 % entre les deux relevés.
 const scale=kind==='plantarControl'?Math.sqrt(.8):1;
 const w=measured?.126*scale:sole?.153:kind==='heelBetter'?.103:.192;
 const h=measured?.148*scale:sole?.176:kind==='heelBetter'?.082:.155;
 return markSurface(shift,outward,w,h,8,32,(u,v,r,a)=>{
  const irregular=1+(dark?.092:.044)*Math.sin(5*a+.6)+.026*Math.sin(3*a);
  const relief=blister?.057*(1-r*r):sole?(measured?.008:.016)*Math.exp(-52*(r-.76)**2):.002;
  const color=center.clone().lerp(mid,blend(r,.12,.57)).lerp(rim,blend(r,sole?.5:.8,sole?.68:1));
  if(measured)color.lerp(new T.Color(0xe98e76),.22*Math.sin(32*u)**2*Math.sin(27*v)**2);
  if(blister)color.lerp(new T.Color(0xfffaff),Math.exp(-((u+.32)**2*30+(v-.41)**2*81)));
  return [u*irregular,v*irregular,relief,color]
 })
}
export function addFinding(model,kind){
 const {g,center}=saved(kind,()=>stamp(kind));
 const mark=surface(model,g);mark.position.copy(center);mark.castShadow=false;
 return mark
}
// Une zone de peau saine pâlit à la vitropression. Les valeurs sont
// appliquées sur l'empreinte réelle de la peau, sans volume artificiel.
export function blanching(model){
 // Colorer les sommets de la peau elle-même. La zone érythémateuse
 // possède sa propre surface et conserve sa couleur à la pression.
 const skin=model.children[0],source=skin.geometry;
 const g=skin.geometry=source.clone();
 const pos=g.attributes.position,rest=source.attributes.color,color=g.attributes.color;
 const rgb=g.userData.rgb=new Uint8ClampedArray(source.userData.rgb);
 const point=vec(),pigment=new T.Color(),light=new T.Color(0xffe6c6);
 const origin=hit(vec(.003,-.41,-.239),vec(-.073,-.742,-.666));
 const area=[];
 for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i);
   const d=point.distanceTo(origin);
   if(d<.375)area.push([i,.65*(1-blend(d,.211,.375))])
 }
 let last=-1;
 return press=>{
   const n=Math.round(press*26);
   if(n===last)return;
   last=n;
   for(const [j,gain] of area){
     pigment.fromBufferAttribute(rest,j).lerp(light,gain*press);
     color.setXYZ(j,pigment.r,pigment.g,pigment.b);
     pigment.convertLinearToSRGB().multiplyScalar(255).toArray(rgb,3*j);
   }
   color.needsUpdate=true
 }
}
export function anatomicalFoot(parent,skin,full=false,right=false){
 const model=new T.Group();parent.add(model);
 model.scale.x=right?-1:1;
 surface(model,saved('skin'+skin+'-'+full,()=>skinGeometry(full,skin)));
 model.add(saved('nails'+skin,()=>nails(skin)).clone());
 return model
}

// Pansement de mousse découpé pour la forme du calcanéum. Chaque sommet
// s'appuie sur le maillage du même pied, de la plante au tendon.
export function heelDressing(parent){
 const g=saved('heelDressing',()=>{
    const position=[],colors=[],faces=[];
    const origin=vec(.001,-.234,-.198),triangles=nearby(origin,1.074);
    const count=30;
    for(let i=0;i<=count;i++)for(let j=0;j<=count;j++){
      const u=j*2/count-1,v=i*2/count-1;
      const side=u*(1.585-.18*v**4-.28*Math.exp(-32*(v-.01)**2)*u**6);
      const along=.813+v*(.985-.109*u**6+.083*Math.sin(3*u**2));
      const d=vec(Math.sin(side),-Math.cos(side)*Math.cos(along),-Math.cos(side)*Math.sin(along));
      const a=hit(origin,d,triangles);
      const edge=Math.max(Math.abs(u),Math.abs(v));
      const body=blend(1-edge,.108,.334);
      a.addScaledVector(d,.028+.082*body);
      position.push(...a.toArray());
      const c=new T.Color(0xe16e86).lerp(new T.Color(0xffded8),body);
      if(edge>.84&&edge<.9)c.lerp(new T.Color(0xfff0d7),.76);
      if(i%3===0&&j%3===0&&edge<.69)c.multiplyScalar(.654);
      colors.push(c);
      if(i&&j){
        const k=i*(count+1)+j;
        faces.push(k-count-2,k,k-count-1,k-count-2,k-1,k)
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.setIndex(faces);geometry.computeVertexNormals();
    return colorize(geometry,(t,j)=>t.copy(colors[j]))
 });
 // La forme anatomique est partagée. Chacune des mousses garde cependant
 // ses propres points d'appui animés, y compris à la reprise hors ligne.
 const moving=g.clone(),final=g.attributes.position.array;
 moving.userData.rgb=g.userData.rgb;
 const foam=surface(parent,moving);
 foam.frustumCulled=false;
 const point=vec(),held=vec(),axisX=vec(),axisY=vec(),normal=vec(),pos=moving.attributes.position;
 const index=(row,col)=>row*31+col;
 const globalToLocal=new T.Matrix4(),grip=vec(),wing=vec();
 let stable=false;
 foam.fold=(root,arrive,wrap)=>{
   // Tenir le bord du pansement à plat, viser d'abord le calcanéum puis
   // rapprocher progressivement les ailettes. Au retrait, défaire le bord en premier.
   if(wrap!==1||!stable){
     stable=wrap===1;
     if(!stable){
       foam.updateWorldMatrix(true,false);
       globalToLocal.extractRotation(foam.matrixWorld).invert();
       held.set(.977,-.212,.912).applyMatrix4(globalToLocal)
         .add(point.fromArray(final,3*index(15,15)));
       const dx=1-arrive;
       held.lerp(point.fromArray(final,3*index(15,15)),arrive);
       axisX.set(.252,-.083,-.016).applyMatrix4(globalToLocal).multiplyScalar(1.48);
       axisY.set(-.073,-.207,.018).applyMatrix4(globalToLocal).multiplyScalar(1.48);
       normal.set(0,-.742,-.666);
       held.addScaledVector(normal,(1-dx)*.053*(1-wrap))
     }
     if(stable)pos.array.set(final);
     else for(let j=0;j<pos.count;j++){
       const u=(j%31)/15-1,v=Math.floor(j/31)/15-1,edge=Math.max(Math.abs(u),.75*Math.abs(v));
       const wingDelay=.47*edge;
       const bend=blend(wrap,wingDelay,1-.321*(1-edge));
       point.copy(held).addScaledVector(axisX,u).addScaledVector(axisY,v)
         .addScaledVector(normal,-.051*(u*u+v*v)+.026);
       const a=j*3;
       pos.setXYZ(j,T.MathUtils.lerp(point.x,final[a],bend),T.MathUtils.lerp(point.y,final[a+1],bend),T.MathUtils.lerp(point.z,final[a+2],bend))
     }
     pos.needsUpdate=true;moving.computeVertexNormals();moving.computeBoundingSphere()
   }
   return [grip.fromBufferAttribute(pos,index(22,25)),wing.fromBufferAttribute(pos,index(19,3))];
 };
 foam.material=saved('softFoam',()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 return foam
}
