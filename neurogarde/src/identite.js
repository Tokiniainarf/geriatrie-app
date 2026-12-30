// Les repères sont exprimés dans le squelette du patient Tripo au repos.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// Lunettes d'oxygène d’Oumar. Coordonnées relatives à la racine du crâne
// du patient (y .851, z -.012). Les deux embouts suivent les narines et le
// raccord reste sous le menton. Pas de valeur de débit simulée.
export function lunettesOxygene(head){
 const tubes=[];
 function tube(pts,r){
  const courbe=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p).multiplyScalar(.001)));
  tubes.push(new T.TubeGeometry(courbe,pts.length*3,r*.001,7,false));
 }
 for(const s of [-1,1]){
   tube([[1,24,85],[8*s,24,82],[17*s,25,73],[27*s,29,67],[41*s,34,57],
    [50*s,42,38],[54*s,48,13],[56*s,39,0],[53*s,15,0],[42*s,-7,22],
    [29*s,-20,49],[0,-39,76]],1.54);
   tube([[s*5,24,84],[s*5,26,85],[s*5,28,83]],1.7)
 }
 tube([[0,-37,75],[1,-46,79]],3.1);
 tube([[1,-45,79],[11,-59,90],[52,-81,112],[108,-102,96],[144,-131,28],[158,-196,-89]],1.62);
 const tuyau=new T.Mesh(mergeGeometries(tubes),new T.MeshStandardMaterial({color:0xb1eeec,roughness:.43}));
 tubes.forEach(t=>t.dispose());head.add(tuyau);return tuyau
}
export function monture(head){
 const group=new T.Group(),pieces=[];
 const v=(x,y,z)=>new T.Vector3(x*.001,y*.001,z*.001);
 function tube(points,r,closed=false){
   const path=new T.CatmullRomCurve3(points,closed);
   pieces.push(new T.TubeGeometry(path,closed?48:16,r*.001,7,closed));
 }
 for(const s of [-1,1]){
   const rim=[];
   for(let i=0;i<36;i++){
    const a=2*Math.PI*i/36,c=Math.cos(a),q=Math.sin(a);
    const x=Math.sign(c)*Math.pow(Math.abs(c),.77),y=Math.sign(q)*Math.pow(Math.abs(q),.81);
    rim.push(v(s*(23+x*17.9),y*13.8-1+.85*x,0-4.1*x-1.6*x*x-.36*y));
   }
   tube(rim,1.14,true);
   tube([v(39*s,3,-4.5),v(45*s,2.4,-7),v(51*s,2,-23),v(54*s,1.5,-47),v(55*s,-1,-69),v(55*s,-8,-76)],1.26);
 }
 tube([v(-5.3,1,2.3),v(-3.3,4,4),v(0,4.7,5.6),v(3.3,4,4),v(5.3,1,2.3)],1.12);
 const frame=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color:0x413331,metalness:.28,roughness:.36}));
 pieces.forEach(x=>x.dispose());group.add(frame);
 group.position.set(.0018,.062,.079);group.rotation.y=.024;
 head.add(group);return group
}
// La déformation du visage reste indépendante de la tête, du regard et du signe clinique.
export function visage(mesh,head){
 const glasses=monture(head),geo=mesh.geometry,rest=geo.attributes.position;
 const variant=rest.clone(),{smoothstep:s}=T.MathUtils;
 for(let i=0;i<rest.count;i++){
   const x=rest.getX(i)-.002,y=rest.getY(i),z=rest.getZ(i),u=Math.abs(x);
   const cheek=s(y,.827,.868)*(1-s(y,.89,.945));
   const jaw=s(y,.815,.852)*(1-s(y,.855,.893));
   const stature=s(y,.47,.525)*(1-s(y,.739,.81))*(1-s(u,.085,.133));
   const crown=s(y,.924,.982);
   variant.setXYZ(i,.002+x*(1+.125*cheek+.038*crown+.063*stature),
    y-.004*jaw-.007*crown,z+.0036*cheek-.005*Math.exp(-(x*x/.00019+(y-.894)**2/.00016))*s(z,.042,.063)+.009*stature*s(z,.004,.065));
 }
 let last;
 return (andre,lying)=>{
   glasses.visible=andre&&!lying;
   if(last===andre)return;
   last=andre;
   geo.setAttribute('position',andre?variant:rest)
 }
}
export function signeFacial(story,step,part,age,still){
 if(story!=='stroke'||step!==1||part<2||part>4)return 0;
 // La commissure droite ne se relève pas lors du sourire. Ne pas figer la
 // même grimace lors de la recherche d'un déficit du bras ou de la parole.
 return part===2?(still?1:T.MathUtils.smoothstep(age,.03,.43)):0
}
