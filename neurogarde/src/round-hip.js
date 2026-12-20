import {anatomy} from './round-femur.js';
import {smooth} from './round-worktop.js';
const {sin,cos,PI}=Math;

// Le même maillage anatomique original que pour la hanche de Jeanne.
// Section du col dans l'espace du modèle, avec deux surfaces de coupe
// fermées. On garde le lissage et les couleurs des sommets de part et d'autre.
export function fragments(T){
 const whole=anatomy(T),{attributes,index}=whole.geometry;
 const {position,normal,color}=attributes;
 const axis=new T.Vector3(.789,-.563,-.155).normalize();
 const centre=new T.Vector3(-.353,.374,.134).addScaledVector(axis,.487);
 const load=(attr,i)=>new T.Vector3().fromBufferAttribute(attr,i);
 const nodes=Array.from({length:position.count},(_,i)=>{
  const p=load(position,i);
  return {p,n:load(normal,i),c:load(color,i),d:axis.dot(p)-axis.dot(centre)}
 });
 function edge(a,b){
  const k=a.d/(a.d-b.d),mix=field=>a[field].clone().lerp(b[field],k);
  return {p:mix('p'),n:mix('n').normalize(),c:mix('c'),d:0}
 }
 function part(side){
  const pos=[],norm=[],col=[],indices=[],used=new Map();
  function use(o){
   let i=used.get(o);
   if(i!==undefined)return i;
   i=pos.length/3;used.set(o,i);
   pos.push(o.p.x,o.p.y,o.p.z);norm.push(o.n.x,o.n.y,o.n.z);col.push(o.c.x,o.c.y,o.c.z);return i
  }
  const cap=axis.clone().multiplyScalar(-side);
  function face(p){
   const tone=new T.Color(0xbf7150).multiplyScalar(1+.12*sin(p.x*101+p.y*94)*cos(p.z*139));
   return use({p,n:cap,c:new T.Vector3(tone.r,tone.g,tone.b)})
  }
  const mid=face(centre);
  for(let i=0;i<index.count;i+=3){
   const tri=[nodes[index.getX(i)],nodes[index.getX(i+1)],nodes[index.getX(i+2)]];
   const polygon=[];
   let incoming,outgoing;
   for(let j=0;j<3;j++){
    const a=tri[j],b=tri[(j+1)%3],inside=a.d*side>=0;
    if(inside)polygon.push(use(a));
    if(inside===(b.d*side>=0))continue;
    const cut=edge(a,b);
    polygon.push(use(cut));
    if(inside)outgoing=cut.p;else incoming=cut.p
   }
   for(let k=2;k<polygon.length;k++)indices.push(polygon[0],polygon[k-1],polygon[k]);
   if(incoming&&outgoing)indices.push(mid,face(incoming),face(outgoing))
  }
  const g=new T.BufferGeometry();
  for(const [name,list] of Object.entries({position:pos,normal:norm,color:col}))g.setAttribute(name,new T.Float32BufferAttribute(list,3));
  g.setIndex(indices);
  const c=new T.Color(),cpu=new Uint8ClampedArray(col.length);
  for(let i=0;i<col.length;i+=3)c.fromArray(col,i).convertLinearToSRGB().multiplyScalar(255).toArray(cpu,i);
  g.userData.rgb=cpu;
  return new T.Mesh(g,whole.material)
 }
 const head=part(-1),shaft=part(1);
 whole.geometry.dispose();
 return {head,shaft}
}
function background({deck,deps:{group,box,batch}}){
 const board=group(deck);
 box(board,0x10233a,0,0,-1.96,32,28,.08);
 for(let i=-13;i<=13;i++){
  box(board,0x1b3650,i*.421,0,-1.894,.007,15,.01);
  box(board,0x1b3650,0,i*.421,-1.894,17,.007,.01)
 }
 batch(board)
}
function detail(setup,words,x,y,w,line,tone='#0b645e'){
 const {deck,deps:{group,ball,pipe,paint,plane}}=setup;
 const g=group(deck),p=line[0];
 pipe(g,0xffcf77,line,.009);
 ball(g,0xffbf5c,...p,.039);ball(g,0xfffdf4,p[0],p[1],p[2]+.025,.019);
 const h=.208;
 const map=paint(Math.round(112*w/h),112,(ctx,W,H)=>{
  ctx.fillStyle=tone;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff';ctx.font='bold 69px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(words,W/2,.521*H,W-22)
 });
 plane(g,map,x,y,.598,w,h);
 return g
}
function displaced(setup){
 const {deck,deps:{T,group},look}=setup;
 background(setup);
 const body=group(deck,.18,0,0),{head,shaft}=fragments(T);
 // Modèle gauche vers droit en vue antérieure. La tête reste en place,
 // l'extrémité supérieure du fragment distal se trouve plus haut et en dehors.
 body.scale.x=-1;body.add(head,shaft);
 shaft.position.set(.344,.298,.009);shaft.rotation.y=.108;
 const first=detail(setup,'Tête',.659,-.326,.578,[[.558,.217,.527],[.7,.052,.59],[.681,-.164,.544],[.659,-.275,.527]]);
 const second=detail(setup,'Fracture',.055,-.652,.876,[[-.083,.177,.428],[-.148,-.104,.539],[-.107,-.37,.54],[-.027,-.625,.525]],'#a5342e');
 return (camera,t,data)=>{
  if(!data.answered)t=10;
  const arrive=smooth(t/1.49),turn=smooth((t-.75)/1.78),returning=smooth((t-2.14)/.958);
  body.rotation.y=.583*(1-arrive)-.354*sin(PI*turn);
  const a=smooth((t-2.311)/.432),b=smooth((t-2.633)/.413);
  first.visible=a>.014;second.visible=b>.014;
  first.position.y=.095*(a-1);second.position.y=.082*(b-1);
  look(camera,-.053+.035*arrive,-.326+.597*arrive-.236*returning,.193,3.54-1.727*arrive+.528*returning,
   3.481-1.137*arrive+.379*returning,-.136*(1-arrive),.16*(1-arrive))
 }
}
// Maquette didactique de la seule pièce fémorale. Les composants
// s'assemblent sur le fond quadrillé et jamais dans le corps du patient.
function component(setup){
 const {deck,deps:{T,group,ball,ring,rod},look}=setup;
 background(setup);
 const body=group(deck,-.219,0,.026),stem=group(body);
 const loops=[
   [-.104,-1.144,.003,.012,.014],[-.102,-1.117,.005,.051,.056],
   [-.094,-.908,.003,.071,.074],[-.079,-.484,0,.102,.107],
   [-.049,-.163,0,.147,.122],[.004,.012,0,.217,.135],
   [.052,.131,0,.255,.151],[.093,.204,0,.195,.133],
   [.138,.261,0,.116,.112],[.184,.294,0,.078,.073]
 ];
 const xyz=[],idx=[],N=28;
 loops.forEach(([x,y,z,a,b],k)=>{
  for(let i=0;i<N;i++){
   const phi=i*2*PI/N;
   xyz.push(x+a*cos(phi),y,z+b*sin(phi));
   const u=N*k+i,v=N*k+(i+1)%N;
   if(k)idx.push(u-N,u,v,v,v-N,u-N)
  }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();
 const metal=new T.Mesh(g,new T.MeshPhongMaterial({color:0xb7cfe0,shininess:62,specular:0x9caabe}));
 stem.add(metal);
 ball(stem,0x9ab3c8,-.102,-1.117,.005,.049,.036,.056);
 const d=new T.Vector3(.791,.612,0).normalize(),join=new T.Vector3(.141,.242,0);
 const at=l=>join.clone().addScaledVector(d,l);
 rod(stem,0xc0d4de,at(-.053).toArray(),at(.338).toArray(),.081);
 rod(stem,0x7d99b3,at(.306).toArray(),at(.476).toArray(),.061);
 const edge=ring(stem,0xf6e6c6,...at(.23).toArray(),.08,.012);
 edge.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);
 const head=ball(body,0xe6ebfa,0,0,0,.305,.305,.305,32);
 head.material=new T.MeshPhongMaterial({color:0xdce9f5,shininess:58,specular:0xc9d2dc});
 const title=detail(setup,'Tête prothétique',.506,-.118,1.272,[[.392,.482,.343],[.572,.322,.413],[.571,.135,.467],[.518,-.087,.525]]);
 const base=detail(setup,'Tige',.329,-.704,.552,[[-.252,-.434,.127],[-.08,-.473,.282],[.088,-.611,.459],[.236,-.672,.525]]);
 return (camera,t)=>{
  const arrive=smooth((t-.091)/1.17),fit=smooth((t-1.018)/.957),returning=smooth((t-1.9)/.907);
  body.rotation.y=-.862*(1-arrive)+.263*sin(PI*fit);
  head.position.copy(at(1.088-.492*fit));
  title.visible=t>2.21;base.visible=t>2.526;
  look(camera,.143+.131*arrive-.27*returning,.067+.321*arrive-.509*returning,.076,
   3.568-1.773*arrive+1.104*returning,3.541-1.298*arrive+.44*returning,.268*(1-arrive),.089*(1-arrive))
 }
}
export const hipTools={hanche:displaced,implant:component};
