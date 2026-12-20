/* Main gauche en décimètres. La même géométrie, symétrisée pour la droite,
 * est animée sur quinze articulations dans les deux moteurs de rendu. */
import * as T from 'three';
import {count,packed,joints} from './glove-mesh.js';

const vec=(...a)=>new T.Vector3(...a);
const fingers=joints.map(row=>row.map(p=>vec(...p)));
let neutral;
const clamp=T.MathUtils.clamp;
const smooth=T.MathUtils.smoothstep;
function rest(){
 if(neutral)return neutral;
 const raw=Uint8Array.from(atob(packed),c=>c.charCodeAt(0)),data=new DataView(raw.buffer);
 const pos=[],skin=[],tones=[],norms=[],attachments=[];
 const segments=fingers.map(pts=>pts.slice(1).map((b,j)=>new T.Line3(pts[j],b)));
 for(let j=0;j<count;j++){
   const p=vec(...[0,2,4].map(t=>data.getInt16(7*j+t,true)/1000));
   const shade=data.getUint8(7*j+6)/255;
   pos.push(p);
   const color=new T.Color(0x56b6da).lerp(new T.Color(0x8ddbef),smooth(p.z,-.21,.2)*.34);
   color.multiplyScalar(shade*shade*(.886+.128*smooth(p.y,-.35,.483))*(.984+.016*Math.sin(p.x*91+p.y*77)));
   skin.push(...color.toArray());tones.push(...color.clone().convertLinearToSRGB().multiplyScalar(255).toArray());
   // Les influences sont calculées une fois au repos, jamais sur une pose déjà pliée.
   let index=0,distance=Infinity,along=0;
   const tmp=vec();
   for(const [f,row] of segments.entries()){
     for(const [i,seg] of row.entries()){
       const v=seg.closestPointToPointParameter(p,true);
       let d=seg.at(v,tmp).distanceToSquared(p);
       if(f===0&&p.x<.18)d+=.18;
       if(f===0&&p.z>-.10)d+=.087;
       if(d<distance){index=f;distance=d;along=i+v}
     }
   }
   const first=fingers[index][0];
   const edge=index===0?smooth(p.x,.201,.433)*smooth(p.y,.281,.577):smooth(p.y,first.y-.105,first.y+.128);
   const k=along<1.46?1:2,weight=smooth(along,k-.341,k+.367);
   const link={p,edge,f:index,base:Math.max(0,k-1),weight};
   attachments.push(link)
 }
 const faces=new Uint16Array((raw.length-7*count)/2);
 for(let i=0;i<faces.length;i++)faces[i]=data.getUint16(count*7+i*2,true);
 return neutral={pos,skin,faces,rgb:new Uint8ClampedArray(tones),attachments}
}
const bones=()=>fingers.map(f=>f.slice(0,3).map(()=>new T.Matrix4()));
const v0=vec(),v1=vec(),move=new T.Matrix4(),turn=new T.Matrix4(),spin=new T.Euler();
function pose(matrices,grip,point=0){
 for(const [f,bone] of matrices.entries()){
   for(let j=0;j<3;j++){
     const {x,y,z}=fingers[f][j];
     const curl=f===1?grip:Math.min(1,grip*.655+point*.733);
     const relax=f===1?.051:.064+f*.045;
     const bend=f===0?-grip*[.051,.075,.09][j]:-(relax+[.355,.846,.318][j]*curl);
     const opposition=f===0?[.195,.078,.01][j]*grip:0;
     const spread=(f===0?[.318,.16,.053][j]*grip:j===0?(2.5-f)*.067:0);
     turn.makeRotationFromEuler(spin.set(bend,opposition,spread,'ZXY'));
     bone[j].makeTranslation(x,y,z).multiply(turn).multiply(move.makeTranslation(-x,-y,-z));
     if(j)bone[j].premultiply(bone[j-1])
   }
 }
}
function tip(bone,f){
 return fingers[f][3].clone().applyMatrix4(bone[f][2]);
}
export function reach(grip=1,point=0){
 const m=bones();pose(m,grip,point);return m.map((_,f)=>tip(m,f))
}
export function createGlove({group,cyl},parent,right=true,bare=false){
 const {faces,skin,rgb,attachments}=rest();
 const root=group(parent,0,0,0),hand=group(root,0,0,0);
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3);
 g.setAttribute('position',pos);
 let palette=skin,tones=rgb;
 if(bare){
  // Pas de gant de soin pour utiliser le téléphone ou le dossier.
  palette=[];tones=[];
  const base=new T.Color(0xc78258);
  for(let j=0;j<count;j++){
    const c=base.clone().multiplyScalar(skin[3*j+2]/.743);
    palette.push(...c.toArray());tones.push(...c.convertLinearToSRGB().multiplyScalar(255).toArray());
  }
 }
 g.setAttribute('color',new T.Float32BufferAttribute(palette,3));
 g.userData.rgb=bare?new Uint8ClampedArray(tones):tones;
 g.setIndex(new T.BufferAttribute(faces,1));
 const latex=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
 latex.frustumCulled=false;hand.add(latex);
 const sign=right?-1:1;
 hand.scale.x=sign;
 // Le poignet se prolonge au-delà du champ. L'extérieur du gant recouvre la manche.
 const cuff=group(hand,.009,-.224,-.075);
 const part=(c,y,w,h,b=w)=>{const a=cyl(cuff,c,0,y,0,w,h,b);a.scale.z=.735;return a};
 if(bare){
  part(0xc78258,-3.36,.242,6.65,.528);
  part(0xe4f1f8,-4.26,.386,5.08,.584);
  part(0x3e7995,-1.732,.381,.054,.39)
 }else{
  part(0x206b91,-3.36,.259,6.51,.546);
  part(0x3ca0c9,-.127,.277,.211,.292);
  part(0x80cbe3,-.041,.277,.045,.276);
  part(0x6bbfdc,-.222,.299,.043,.303);
 }
 const matrices=bones();
 let last=-1,aim=-1;
 function bend(grip,point){
   // Quantification des angles pour les petits écrans et le rendu logiciel.
   const k=Math.round(clamp(grip,0,1)*32),q=Math.round(clamp(point,0,1)*32);
   if(last===k&&aim===q)return;
   last=k;aim=q;pose(matrices,k/32,q/32);
   for(let j=0;j<count;j++){
     const {p,f,base,weight,edge}=attachments[j];
     v0.copy(p);
     if(edge>0){
        const bones=matrices[f];
        v0.applyMatrix4(bones[base]);
        if(weight>0)v0.lerp(v1.copy(p).applyMatrix4(bones[base+1]),weight);
        v0.lerp(p,1-edge);
     }
     pos.setXYZ(j,v0.x,v0.y,v0.z)
   }
   pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 function place(target,{grip=.9,point=0,size=1,angle=right?.84:-.84,tilt=-.46,roll=0,anchor='pinch',openTo=null,opening=0,camera=null}={}){
   bend(grip,point);
   root.visible=true;
   const contact=anchor==='thumb'?tip(matrices,0):anchor==='palm'?vec(0,.596,-.264):anchor==='pinch'?tip(matrices,0).lerp(tip(matrices,1),.5):tip(matrices,1);
   // Le même point de contact passe progressivement de la pince à la paume
   // ou à l’index sans téléporter le poignet à l’ouverture des doigts.
   if(openTo&&opening>0)contact.lerp(openTo==='palm'?vec(0,.596,-.264):tip(matrices,1),clamp(opening,0,1));
   contact.x*=sign;
   root.scale.setScalar(size);
   root.rotation.set(tilt,roll,angle,'ZXY');
   if(camera)root.quaternion.premultiply(camera);
   root.position.copy(target).sub(contact.multiplyScalar(size).applyQuaternion(root.quaternion));
 }
 root.visible=false;
 return {root,place,bend,latex,hide(){root.visible=false}}
}
