// Portrait original, en coordonnées locales du crâne (unité = 1/1000 du GLB).
// Le cou reste pondéré sur la colonne et la tête. Une seule surface continue
// sculpte les joues, les orbites, les lèvres et l'arête du nez.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,PI,abs,max,min,exp,sqrt,pow}=Math;
const G=(x,w)=>exp(-((x/w)**2)), S=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const point=(...p)=>new T.Vector3(...p);
const skin=0xb46a48;
const rows=[[-25,1,39,34],[-22,16,52,15],[-15,28,58,-16],[-1,42,59,-51],[18,52,60,-73],[38,58,61,-85],[54,59,61,-88],[74,59,62,-88],[92,57,59,-80],[114,50,48,-68],[132,31,24,-47],[142,1,-9,-10]];
function section(y){
 const j=Math.max(0,rows.findIndex(r=>r[0]>=y)-1),a=rows[j],b=rows[j+1],p=rows[max(0,j-1)],q=rows[min(rows.length-1,j+2)],x=S(0,1,(y-a[0])/(b[0]-a[0])),t=(y-a[0])/(b[0]-a[0]);
 return [1,2,3].map(k=>a[k]+(b[k]-a[k])*x+(.5*(b[k]-p[k])*(1-t)-.5*(q[k]-a[k])*t)*t*(1-t));
}
function sculpt(x,y){
 const u=abs(x);
 return 6*G(u-33,19)*G(y-38,17)-4.3*G(u-25,17)*G(y-59,11)
 +4*G(u-25,24)*G(y-73,9)+10*G(u,8)*G(y-48,23)+10*G(u,10)*G(y-35,8.4)
 +5*G(u-10,6)*G(y-32,5)-1.7*G(u,10)*G(y-26,4)
 +6*G(u,24)*G(y-15,12)+3*G(u,14)*G(y-10,4)+3.6*G(u,15)*G(y-18,3)+2.5*G(u,19)*G(y+10,7);
}
function surface(x,y){
 const [w,f,b]=section(y);return .5*(f+b+(f-b)*sqrt(max(0,1-(x/w)**2)))+sculpt(x,y)
}
function grid(n,m,emit){
 const points=[],indices=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const k=j*(n+1)+i;
  points.push(...emit(i/n,j/m));
  if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();return g
}
export function nouveauVisage(head){
 const parent=new T.Group();head.add(parent);parent.scale.setScalar(.001);
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.72,...extra});
 function add(geo,mat){const o=new T.Mesh(geo,mat);parent.add(o);o.castShadow=false;return o}
 function path(arr,r,steps=26){return new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(a=>point(...a))),steps,r,6,false)}
 const colors=[],jaw=[];
 const face=grid(116,109,(s,t)=>{
  const y=-25+167*t,a=(s-.5)*2*PI,[w,f,b]=section(y),x=w*sin(a),u=abs(x),front=S(.08,.38,cos(a));
  const z=(f+b+(f-b)*cos(a))/2+front*sculpt(x,y);
  const c=new T.Color(skin);
  c.lerp(new T.Color(0xe4a075),.49*front*G(u,51)*G(y-61,68));
  c.lerp(new T.Color(0xc45642),.51*front*G(u-34,17)*G(y-37,11));
  c.lerp(new T.Color(0x75392d),.61*front*G(u-25,16)*G(y-61,10));
  c.lerp(new T.Color(0x5d2927),.81*front*G(u-7.9,3)*G(y-30,1.8));
  c.lerp(new T.Color(0x8b2f3c),.9*front*G(y-14-.009*x*x,5)*G(u,18));
  c.multiplyScalar(.77+.23*S(-17,15,y)+.03*cos(7*x)*cos(y*8));
  c.toArray(colors,colors.length);
  const flex=front*G(x,27)*G(y+3,23);
  jaw.push(0,-5.7*flex,-1.7*flex);
  return [x,y,z]
 });
 face.setAttribute('color',new T.Float32BufferAttribute(colors,3));face.morphTargetsRelative=true;
 face.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)];
 const oval=add(face,material(0xffffff,{vertexColors:true}));
 const espresso=material(0x2d1c24),arch=material(0x43232a),brows=[],lids=[];
 for(const sign of [-1,1]){
  const ear=add(new T.SphereGeometry(1,14,15),material(skin));ear.position.set(58*sign,43,-2);ear.scale.set(9,16,11);ear.rotation.z=-sign*.24;
  const earfold=add(new T.SphereGeometry(1,12,10),material(0x8f4839));earfold.position.set(61*sign,43,6);earfold.scale.set(4,8,2);
  const trail=Array.from({length:13},(_,i)=>{const u=i/12,x=sign*(10+31*u),y=72+3.1*sin(u*PI)-u;return [x,y,surface(x,y)+1.4]});
  const brow=add(path(trail,1.58),arch);brows.push(brow);
  // L'iris se dessine sur le globe bombé. Les paupières se ferment sur le même méridien.
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{gaze:{value:0},blink:{value:0}},vertexShader:
   'varying vec2 pEye; attribute vec2 eyePosition;void main(){pEye=eyePosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 pEye; uniform float gaze,blink;void main(){vec2 p=pEye;float edge=sqrt(max(0.,1.-p.x*p.x));float u=edge*(.448-blink*.695),l=-.26*edge; if(p.y<l||p.y>u+.079)discard; vec2 d=p-vec2(gaze,.047);float r=length(d);vec3 c=mix(vec3(.8,.742,.715),vec3(.38,.24,.21),pow(abs(p.x),3.)); c=mix(c,vec3(.10,.033,.014)*(.7+.4*cos(48.*atan(d.y,d.x))+.3*sin(38.*r)),1.-smoothstep(.379,.422,r));c=mix(c,vec3(.009,.005,.01),1.-smoothstep(.244,.265,r));c=mix(c,vec3(1.),1.-smoothstep(.068,.095,length(d-vec2(-.136,.129))));c=mix(c,vec3(.023,.009,.014),smoothstep(u-.028,u+.012,p.y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
  const uv=[],g=grid(22,12,(u,v)=>{
   const q=u*2-1,k=v*1.14-.435,x=sign*(24.5+q*13.9),y=57.4+1.14*q+k*14.75;
   uv.push(q*sign,k);return [x,y,surface(x,y)+.9+2.9*max(0,1-q*q-k*k)]
  });g.setAttribute('eyePosition',new T.Float32BufferAttribute(uv,2));
  add(g,mat);lids.push(mat.uniforms)
 }
 const lips=[],mouthGeo=grid(40,8,(u,v)=>{
  const x=(u-.5)*39,r=1-(2*u-1)**2,y=17.4-2.2*r+.83*cos(3*u*PI)*r+(v-.5)*1.59*r;
  lips.push(0,-(1-v)*6.8*r,0);return [x,y,surface(x,y)+1.6]
 });
 mouthGeo.morphTargetsRelative=true;mouthGeo.morphAttributes.position=[new T.Float32BufferAttribute(lips,3)];
 const mouth=add(mouthGeo,material(0x471a1e));
 // Coiffure tirée en arrière. Les mèches suivent les tangentes du cuir chevelu.
 const hairGeometry=grid(104,40,(s,v)=>{
  const a=2*PI*(s-.5),f=(.5+.5*cos(a)),edge=2.29-1.28*f*f+.06*sin(4*a);
  const lat=edge*(1-v)+.002,h=sin(lat),r=1+.016*cos(21*a-2.8*lat)*h;
  return [66*r*h*sin(a),57+87*cos(lat)+2*sin(8*a)*h,-13+92*r*h*cos(a)]
 });
 add(hairGeometry,espresso);
 const waves=[];
 for(let i=0;i<56;i++){
  const theta=2*PI*i/56,edge=2.29-1.28*(.5+.5*cos(theta))**2+.06*sin(4*theta);
  waves.push(path(Array.from({length:11},(_,j)=>{
   const l=edge*(1-j*.081),a=theta+.19*sin(PI*j/10),h=sin(l);
   return [66.9*h*sin(a),57+88*cos(l)+2*sin(8*a)*h,-13+93.1*h*cos(a)]
  }),i%4?.58:1.04,18));
 }
 add(mergeGeometries(waves),material(0x4c3030));waves.forEach(w=>w.dispose());
 const bun=add(new T.SphereGeometry(1,32,22),espresso);bun.position.set(0,94,-97);bun.scale.set(44,40,44);
 const tie=add(new T.TorusGeometry(34,3,7,32),material(0x207274));tie.position.set(0,94,-77);tie.rotation.x=.27;
 return (t,speaking,still,gesture)=>{
  const blink=still?0:G((t+1.21)%3.79-2,.073);
  const say=still||!speaking?0:.18+.45*sin(10*t)**2+.35*sin(16.6*t)**2;
  for(const u of lids){u.gaze.value=still?0:.066*cos(.75*t);u.blink.value=blink}
  for(const b of brows)b.position.y=gesture*1.3+say-.36*blink;
  mouth.morphTargetInfluences[0]=oval.morphTargetInfluences[0]=say;
 };
}
