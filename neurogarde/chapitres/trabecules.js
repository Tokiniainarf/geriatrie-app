import * as T from 'three';
import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js';
// Bloc pédagogique agrandi, hors échelle. Les nombres contrôlent le dessin,
// ils ne représentent aucune valeur densitométrique, ni un seuil diagnostique.
const {max,min,abs,sin,cos,sqrt}=Math;
const size=40,half=size/2,step=size*size;
const clamp=T.MathUtils.clamp;
let fields;
function volume(){
 // Deux champs partagent des points d'ancrage. Ils sont calculés une seule fois.
 // Les zones d'union ont des profils aplatis et arrondis, sans sphères aux raccords.
 const a=new Float32Array(size**3).fill(-6),b=new Float32Array(size**3).fill(-6);
 let seed=831;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const grid=Array.from({length:4},(_,z)=>Array.from({length:6},(_,y)=>Array.from({length:7},(_,x)=>
    [x===0?4:x===6?36:4+x*5.33+(rand()-.5)*3.15,5+y*6+(rand()-.5)*2,6+z*8.9+(rand()-.5)*3.4])));
 function join(p,q,axial,force=false){
  const [i,j,k]=p,dx=q[0]-i,dy=q[1]-j,dz=q[2]-k,D=dx*dx+dy*dy+dz*dz;
  const sheet=axial&&rand()>.55,loss=!force&&rand()<(axial?.084:.42);
  const radius=(axial?1.49:1.31)+rand()*.43;
  const sx=(sheet?.61:1)*1.12,sy=.96,sz=sheet?.65:.79;
  const mix=(f,n,h)=>{let d=max(.82-abs(f[n]-h),0);f[n]=max(f[n],h)+d*d/.82*.25};
  for(let z=max(3,Math.floor(min(k,q[2])-5));z<=min(36,max(k,q[2])+5);z++)
   for(let y=max(3,Math.floor(min(j,q[1])-5));y<=min(36,max(j,q[1])+5);y++)
    for(let x=max(3,Math.floor(min(i,q[0])-5));x<=min(36,max(i,q[0])+5);x++){
      const u=clamp(((x-i)*dx+(y-j)*dy+(z-k)*dz)/D,0,1);
      const d=sqrt(((x-i-dx*u)*sx)**2+((y-j-dy*u)*sy)**2+((z-k-dz*u)*sz)**2);
      const w=radius*(1-.195*sin(Math.PI*u))+.147*sin(x*.76+y*.57+z*.9);
      const n=z*step+y*size+x;
      mix(a,n,w-d);
      // Creusement au centre de certaines connexions, maintien des appuis voisins.
      mix(b,n,w*.626-d-(loss?1.84*sin(Math.PI*u):0))
    }
 }
 for(let z=0;z<4;z++)for(let y=0;y<6;y++)for(let x=0;x<7;x++){
   let p=grid[z][y][x];
   if(y<5)join(p,grid[z][y+1][x],true,x===2&&z===3);
   if(x<6&&rand()>.27)join(p,grid[z][y][x+1],false);
   if(z<3&&rand()>.33)join(p,grid[z+1][y][x],false);
   if(y<5&&x<6&&rand()>.72)join(p,grid[z][y+1][x+1],false);
 }
 return {a,b,point:grid[3][3][2].map((x,i)=>(x-half)/half*[1.571,1.206,.831][i])}
}
export function lattice(root,mode,fragility){
 fields??=volume();
 const showShell=fragility||mode!==2,showInside=fragility||mode!==1;
 const mat=new T.MeshStandardMaterial({color:0xffe2b7,roughness:.88,side:T.DoubleSide});
 const bone=new MarchingCubes(size,mat,false,false,68000);
 bone.isolation=0;bone.field.fill(-6);bone.scale.set(1.571,1.206,.831);root.add(bone);
 const pins=[];
 const wall={caption:'Corticale',at:[1.305,.323,.627]};
 const center={caption:'Travées',at:fields.point.slice()};
 if(showShell)pins.push(wall);
 if(showInside)pins.push(center);
 const {a,b}=fields;
 let depth=0,last=-1,value=0;
 function rebuild(){
   if(last===value*200+depth)return;
   last=value*200+depth;
   const d=36-depth*25;
   const field=bone.field;bone.normal_cache.fill(0);
   // Même plan de coupe pour la corticale et le réseau, même axe dans les deux états.
   for(let z=2;z<=37;z++)for(let y=2;y<=37;y++)for(let x=2;x<=37;x++){
     const n=x+y*size+z*step;
     const taper=abs(x-20)+.178*cos(y*.7+z*.211);
     const cap=min(17.74-taper,17.27-abs(y-20),z-2.66,d+.26-z);
     const side=max(taper-14.46+value*(-1.85),5.34-z-value*1.56);
     const h=showInside?a[n]+value*(b[n]-a[n]):-6;
     field[n]=min(cap,showShell?max(h,side):h);
   }
   bone.update();
   wall.at[2]=(d-half)*.04155;
   wall.at[0]=1.263+.073*value;
   // Repère sur une vraie intersection de travée, y compris après une recoupe.
   if(showInside){
    const pos=bone.geometry.attributes.position;
    let nearest=Infinity;
    for(let j=0;j<bone.count;j+=3){
      const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
      const r=(x-fields.point[0]/1.571)**2+(y-fields.point[1]/1.206)**2+.8*(z-(d-20)/20)**2;
      if(r<nearest){nearest=r;center.at=[x*1.571,y*1.206,z*.831]}
    }
   }
 }
 return {pins,move(t){value=fragility&&mode===1?Math.round(t*42)/42:0;rebuild()},
  probe:{label:'Plan de coupe',min:'Avant',max:'Arrière',start:0,read(t){
    depth=t;rebuild();
    return !t?'Vue d’ensemble':t<.33?'Partie antérieure':t<.66?'Milieu de la coupe':'Partie postérieure'
  }},yaw:-.327,pitch:.226,w:4.065,h:3.66,up:-.049}
}
