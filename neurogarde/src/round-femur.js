import {count,packed} from './femur-mesh.js';
import {smooth} from './round-worktop.js';
const {sin,cos,PI}=Math;

export function anatomy(T){
 const raw=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
 const bytes=new DataView(raw.buffer);
 const xyz=new Float32Array(count*3),indices=new Uint16Array((bytes.byteLength-count*6)/2);
 for(let i=0;i<xyz.length;i++)xyz[i]=bytes.getInt16(i*2,true)*.0001;
 for(let i=0;i<indices.length;i++)indices[i]=bytes.getUint16((xyz.length+i)*2,true);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(new T.BufferAttribute(indices,1));
 g.computeVertexNormals();
 const colors=new Float32Array(xyz.length),cpu=new Uint8ClampedArray(xyz.length);
 const old=new T.Color(0xe4c49d),joint=new T.Color(0xfff7dd),c=new T.Color();
 for(let i=0;i<count;i++){
  const [x,y,z]=xyz.subarray(i*3,i*3+3);
  const ball=smooth((-.035-x+.53*(y-.309))/.241);
  const d=x*.807-y*.576-z*.158+.522;
  const grain=1+.016*sin(x*87+y*56)*cos(z*79+y*8);
  c.copy(old).lerp(joint,ball).multiplyScalar(grain*(1-.111*Math.exp(-((d-.425)**2)/.062)));
  c.toArray(colors,3*i);c.convertLinearToSRGB().multiplyScalar(255).toArray(cpu,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.userData.rgb=cpu;
 return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
}
// Une ligne de repérage suit la surface réelle du col. Il s’agit d'une
// localisation pédagogique, sans reproduction d'IRM ou de radiographie.
export function femur({deck,deps,look,label}){
 const {T,group,box,ball,pipe,batch}=deps;
 const model=group(deck,.022,0,0),guide=group(deck);
 const bone=anatomy(T);
 bone.castShadow=bone.receiveShadow=false;
 const axis=new T.Vector3(.789,-.563,-.155).normalize(),u=axis.clone().cross(new T.Vector3(0,0,-1)).normalize(),v=axis.clone().cross(u).normalize();
 const base=new T.Vector3(-.353,.374,.134),ray=new T.Raycaster();
 const trace=[],a=new T.Vector3(),out=new T.Vector3();
 for(let i=0;i<=64;i++){
  const t=i*PI/32,depth=.46+.034*cos(t)+.008*sin(6*t)+.005*sin(11*t);
  out.copy(u).multiplyScalar(cos(t)).addScaledVector(v,sin(t));
  a.copy(base).addScaledVector(axis,depth).addScaledVector(out,.486);
  ray.set(a,out.clone().negate());
  const hit=ray.intersectObject(bone,false)[0];
  if(hit)trace.push(hit.point.addScaledVector(out,.005).toArray())
 }
 model.add(bone);
 const stroke=group(model);
 if(trace.length>16)pipe(stroke,0xed5849,trace,.016);
 const backdrop=group(deck);
 box(backdrop,0x11283d,0,0,-1.92,16,15,.082);
 for(let i=-11;i<12;i++){
   box(backdrop,0x1b3245,i*.368,0,-1.867,.009,14,.01);
   box(backdrop,0x1b3245,0,i*.368,-1.866,14,.009,.01)
 }
 batch(backdrop);
 label(guide,-.387,-.535,.039,1.125,.233,'Fracture du col','#ffffff','#ae342d',0);
 pipe(guide,0xff7965,[[-.459,-.425,.059],[-.414,-.276,.166],[-.252,-.213,.321],[-.053,.017,.333]],.013);
 ball(guide,0xff615b,-.053,.017,.333,.045);
 ball(guide,0xfffbdf,-.053,.017,.369,.021);
 return (camera,t)=>{
  const arrive=smooth(t/1.76),turn=smooth((t-.674)/1.429),reveal=smooth((t-1.752)/.852);
  const reset=smooth((t-2.269)/.787);
  model.rotation.y=-.619*(1-arrive)+.301*sin(PI*turn);
  const height=3.128-.936*arrive+.092*reset;
  stroke.visible=t>1.514;guide.visible=t>1.942;
  guide.scale.setScalar(.871+.129*reveal);
  look(camera,.082,-.166+.247*arrive,.074,height,2.573-.258*arrive,.039*(1-arrive),.091*(1-arrive));
 }
}
