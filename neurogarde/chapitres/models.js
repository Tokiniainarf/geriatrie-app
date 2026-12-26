import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {careModels} from '../src/care-models.js';
import {anatomy} from '../src/round-femur.js';
const {sin,cos,PI,exp,min,max,abs,sqrt}=Math;
const v=(...a)=>new T.Vector3(...a),V=a=>v(...a),smooth=T.MathUtils.smoothstep;
function place(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>place(p,new T.Group(),...a);
const mesh=(p,g,c,...a)=>place(p,new T.Mesh(g,c?.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.72,side:T.DoubleSide})),...a);
const box=(p,c,x,y,z,w,h,d,r)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),c,x,y,z);
const ball=(p,c,x,y,z,a,b=a,d=a,n=16)=>{let o=mesh(p,new T.SphereGeometry(1,n,Math.ceil(n*.65)),c,x,y,z);o.scale.set(a,b,d);return o};
const cyl=(p,c,x,y,z,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,22),c,x,y,z);
const ring=(p,c,x,y,z,r,a)=>mesh(p,new T.TorusGeometry(r,a,8,36),c,x,y,z);
function pipe(p,c,pts,r=.022,ns=28,n=8){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),ns,r,n,false);
 return mesh(p,g,c)
}
function rod(p,c,a,b,r=.04,k=1){
 const start=V(a),end=V(b),d=end.clone().sub(start),mid=start.lerp(end,.5);
 const m=mesh(p,new T.CylinderGeometry(r*k,r,d.length(),8,1,true),c,...mid.toArray());
 m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return m
}
function arrow(p,c,a,b,r=.04){
 const d=V(b).sub(V(a)).normalize(),tip=V(b).addScaledVector(d,-.18);
 rod(p,c,a,tip.toArray(),r);const head=cyl(p,c,...tip.addScaledVector(d,.088).toArray(),.003,.19,r*2.7);head.quaternion.setFromUnitVectors(v(0,1,0),d)
}
// All non-moving small details that share a material are combined once.
function fuse(p){
 const m=new Map();
 for(const o of p.children.slice()){
   if(!o.isMesh||o.material.vertexColors)continue;
   const key=o.material.color.getHex();
   if(!m.has(key))m.set(key,[]);
   o.updateMatrix();let g=o.geometry;if(g.index){g=g.toNonIndexed();o.geometry.dispose()}
   m.get(key).push(g.applyMatrix4(o.matrix));p.remove(o);o.material.dispose()
 }
 for(let [c,gs] of m){mesh(p,mergeGeometries(gs,false),c);gs.forEach(g=>g.dispose())}
}
function patch(p,col,nu,nv,point){
 let vs=[],ids=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   vs.push(...point(i/nu,j/nv));
   if(i&&j){const a=j*(nu+1)+i;ids.push(a-nu-2,a-nu-1,a,a-nu-2,a,a-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ids);g.computeVertexNormals();
 return mesh(p,g,col)
}
const set=(caption,x,y,z,tint)=>({caption,at:[x,y,z],tint});
const acid=0xb72d43,orange=0xe26724,blue=0x2963a2,teal=0x068677;
function tissues(root,kind,index){
 const press=kind==='force',dress=kind==='dress',fill=dress&&index===3;
 const stage=press?-1:dress?[1,2,3,2][index]:index;
 const deep=[0,.222,.672,1.127,.661][stage]||0;
 const levels=[-.84,-.236,.316,.569,.68], colors=[0xb9464f,0xf2bb56,0xef9280,0xc5825e],front=.638,back=-.98;
 const flesh=group(root),part=group(flesh);
 const W=1.61,F=front,B=back;
 const edge=(x,z)=>Math.hypot(x,.96*(z-F))*(1+.042*sin(9*x+2*z)*cos(8*z));
 const cut=(x,z)=>.68-deep*(1-smooth(edge(x,z),.34,.777));
 const height=(x,z,y)=>min(y,cut(x,z));
 function band(q){
   const y=levels[q],Y=levels[q+1],c=colors[q],X=u=>(2*u-1)*W;
   const between=(x,z,t)=>height(x,z,y+(Y-y)*t);
   for(const z of [F,B])patch(part,c,76,3,(u,w)=>[X(u),between(X(u),z,w),z]);
   for(const x of [W,-W])patch(part,c,3,1,(u,w)=>[x,between(x,B+u*(F-B),w),B+u*(F-B)]);
   if(q===3){
     const surface=patch(part,0xffffff,132,60,(u,w)=>{
        const x=X(u),z=F+w*(B-F);return [x,cut(x,z),z]
     });
     const geo=surface.geometry,pos=geo.attributes.position,arr=[],bytes=[];
     for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),z=pos.getZ(i),h=pos.getY(i),r=edge(x,z);
        const c=new T.Color(colors[3]);
        if(stage>=1){
           c.lerp(new T.Color(0xed9583),1-smooth(h,.488,.64));
           c.lerp(new T.Color(0xefb351),1-smooth(h,.222,.401));
           c.lerp(new T.Color(0xc04152),1-smooth(h,-.338,-.118));
           c.lerp(new T.Color(stage===1?0xe75568:stage===2?0xdf8e44:0x9c3448),1-smooth(r,.405,.508))
        }
        if(stage===0)c.lerp(new T.Color(0xc2343f),1-smooth(r,.422,.673));
        c.toArray(arr,i*3);c.convertLinearToSRGB().multiplyScalar(255).toArray(bytes,i*3)
     }
     geo.setAttribute('color',new T.Float32BufferAttribute(arr,3));
     geo.userData.rgb=new Uint8ClampedArray(bytes);surface.material.vertexColors=true;
   }
 }
 for(let q=0;q<4;q++)band(q);
 box(part,0x9c3642,0,-.846,-.171,3.22,.024,1.618,.01);
 // Lipid lobules and striated fibres on the cut surface.
 for(let j=0;j<3;j++)for(let i=0;i<16;i++){
   const x=-1.477+.193*i+.058*(j%2)+.023*sin(i*7+j),y=-.133+.168*j+.012*cos(i*4+j);
   if(y+.085<cut(x,F))ball(part,((i*3+j)%5?0xffce70:0xffdd8f),x,y,F,.088+.011*sin(i),.079+.013*cos(i),.026,9)
 }
 for(let i=0;i<7;i++){
   const y=-.795+.079*i;
   for(let j of [-1,1]){
    let start=0;while(start<.88&&y+.074>cut(j*start,F))start+=.03;
    const pts=Array.from({length:24},(_,u)=>{const x=j*(start+(1.594-start)*u/23);return [x,y+.032*sin(3*x+i*.3),F+.004]});
    pipe(part,i%2?0xd95c5f:0xea7670,pts,.028,24,7)
   }
 }
 for(let i=0;i<14;i++){
   const x=-1.49+i*.228;
   if(cut(x,F)>.56)pipe(part,0xc55254,[[x-.077,.325,F+.01],[x-.048,.4,F+.012],[x,.457+.022*cos(i),F+.016],[x+.045,.403,F+.012],[x+.061,.326,F+.015]],.011,9,6)
 }
 for(let s of [-1,1]){
   let pts=Array.from({length:37},(_,u)=>{let x=s*(.01+1.59*u/36);return [x,.298+.012*cos(x*9)+(s>0?0:0),F+.03]});
   if(deep>.32)pts=pts.filter(a=>abs(a[0])>.72);
   pipe(part,acid,pts,.019,22);
   if(deep<.32)pipe(part,blue,pts.map(([x,y,z])=>[x,y-.066,z]),.021,22)
 }
 if(!press){
  // The cut surface continues around a realistic shallow bowl.
  if(stage===2)for(let i=0;i<7;i++)ball(part,0xf7ba56,.296*cos(2.4*i),.004,.473+.115*sin(2.4*i),.068,.038,.045,10);
  if(stage===4){
    patch(part,0x50322c,40,18,(u,t)=>{
      const a=PI*u,r=.791*t;return [r*cos(a),.691+.019*cos(16*r)*sin(a*17),F-r*sin(a)]
    });
    patch(part,0x56372c,50,6,(u,t)=>{
      const x=(2*u-1)*.791;
      return [x,.693-(.763-.021*cos(19*x))*sqrt(max(0,1-(x/.792)**2))*t,F+.021]
    });
  }
 }
 fuse(part);
 const actors=group(root),pad=group(actors),fiber=group(actors),bud=group(actors);
 let move=()=>{},pins=[set('Épiderme',-1.09,.61,F),set('Derme',1.14,.453,F),set('Graisse',-1.013,.028,F),set('Muscle',1.01,-.554,F)];
 let pitch=.378,h=3.20,w=4.36,up=-.04;
 if(press){
   const push=group(actors);
   box(push,0x65bcb9,0,.775,-.171,3.47,.178,1.74,.073);
   box(push,0xb7e6db,0,.697,-.171,3.44,.062,1.71,.031);
   ball(actors,0xf4dfb6,0,-1.27,-.203,1.067,.456,.856,40);
   arrow(actors,0x22b4b1,[0,-1.48,.866],[0,-.878,.866],.048);
   for(let s of [-1,0,1])arrow(push,0x13b1b2,[s*.819,1.495,.214],[s*.819,.887,.214],.04);
   if(index)arrow(actors,orange,[-.17,-1.099,.973],[1.432,-1.099,.973],.053);
   const originals=part.children.map(o=>[o.geometry,o.geometry.attributes.position.array.slice()]);
   move=t=>{
     const dx=index?-.679*t:0,dy=-t*(index?.247:.511);
     push.position.set(dx,dy,0);
     for(const [g,src] of originals){
       let b=g.attributes.position;
       for(let i=0;i<src.length;i+=3){let f=(src[i+1]+.84)/1.52;
         b.setXYZ(i/3,src[i]+dx*f,src[i+1]+dy*f,src[i+2])
       }
       b.needsUpdate=true;g.computeBoundingSphere()
     }
     pins[0].at=[1.11+dx,.775+dy,.652];pins[1].at=[-.8+dx*.742,.272+dy*.742,.702];
   };
   pitch=.114;h=4.27;w=4.988;up=-.042;
   pins=[set('Support',1.11,.79,.65),set('Vaisseaux',-.8,.278,.69),set('Relief osseux',-.623,-1.223,.47)];
 }else if(dress){
   if(index<2){
    box(pad,0x8bc4ce,0,.079,.026,2.36,.063,1.34,.031);
    box(pad,0xfffcf4,0,.032,.17,1.62,.168,1.039,.042);
    box(pad,0xd8f0ed,0,.122,.187,1.694,.105,.976,.034);
    for(let i=-5;i<=5;i++)box(pad,0x9ccbc5,i*.147,.165,.161,.011,.007,.876);
    if(index===1)pipe(fiber,0xf5ebca,[[-.257,.36,.48],[.22,.25,.5],[.28,.168,.401],[.09,.109,.323],[-.25,.134,.391],[-.26,.196,.487],[.025,.226,.547],[.223,.252,.389],[.292,.333,.244],[.025,.372,.171],[-.189,.421,.329],[.081,.461,.464],[.385,.572,.475],[.684,.711,.466]],.077,68,9);
    pitch=.311;up=.361;h=3.935;w=4.514;
    pins=[set(index?'Fibre gélifiante':'Derme exposé',0,.474,.571),set(index?'Couverture':'Hydrocellulaire',.5,1.5,.4)];
    move=t=>{
      let p=smooth(t,index?.474:0,1),q=smooth(t,0,.562);
      pad.position.z=.013;pad.position.y=.717+.897*(1-p);fiber.position.y=.897*(1-q);
      pad.rotation.z=.127*(1-p);pad.visible=!index||t>.369;
      pins[0].at=[0,index?.372+fiber.position.y:.469,.597];
      pins[1].at=[.591,pad.position.y+.107,.671];pins[1].hide=!pad.visible;
    };
   }else if(fill){
    patch(bud,0xc8364e,62,18,(u,t)=>{
      const x=(u-.5)*.705;return [x,.017+.007*cos(x*56)*cos(t*14),F-.382*t*sqrt(1-(2*u-1)**2)]
    });
    for(let i=0;i<8;i++)ball(bud,0xd44b5a,-.286+i*.082,.011,.556,.071,.032,.061,10);
    const gran=group(actors);
    patch(gran,0xd64653,44,12,(u,t)=>{
     const x=(2*u-1)*(.329+.316*t**.68);
     return [x,.05+.491*t+.009*cos(16*x),F+.01]
    });
    patch(gran,0xd74754,48,18,(u,t)=>{
     let a=PI*u,r=(.328+.309*t**.68);return[r*cos(a),.047+.491*t,F-r*sin(a)]
    });
    patch(gran,0xe05a65,40,12,(u,t)=>{
      const x=.645*t*cos(PI*u),z=F-.644*t*sin(PI*u);return [x,.537+.015*cos(31*x)*sin(20*z),z]
    });
    move=t=>{
     bud.position.y=.487*t+.034;gran.position.y=.029*(1-t);gran.scale.set(.5+.5*t,max(.002,t),.5+.5*t);gran.position.z=F*(1-gran.scale.z);gran.visible=t>.035;pins[0].at=[0,bud.position.y,.58]
    };
    pins=[set('Bourgeonnement',0,.03,.591),set('Berge',.714,.62,.593)]
   }else pins=[set('Muscle exposé',0,-.389,.641),set('Berge',.705,.59,.63)];
 }
 return {pins,move,pitch,h,w,up,yaw:press?-.159:-.288};
}


function heel(root,index){
 const k=group(root,-.163,.095,0),baby=careModels({T,group,mesh,cyl,box,ball,pipe,ring,rod,batch(){},shade(p){return group(p)}});
 const show=baby.patient(k,'heelRed',0xad6d50);
 const [leg,bed]=k.children;
 const support=k.children.find(o=>o.position.x===.498&&o!==leg)?.children[0];
 bed.children[3]?.children.slice(2).forEach(o=>o.visible=false);
 const pins=[set('Talon',.525,-.48,.29),set('Matelas',1.18,-.513,.358)];
 if(index)pins.push(set('Appui du mollet',-1,-.28,-.45));
 const move=t=>{
   const lift=index?smooth(t,.025,.52):0,q=index?smooth(t,.38,.868):0;
   if(!index||!t)show(0,'',{load:'rest'});
   else if(t<.52)show(.23+.61*smooth(t,.025,.52),'',{lift:true,load:'held'});
   else show(.06+q*.69,'calf');
   if(index&&support&&q>.001)support.position.z=-1.52;
   pins[0].at=[.525,-.378+lift*.28,.29];
   if(index){pins[2].hide=q<.72;pins[0].caption=t>.72?'Talon libre':'Talon'}
 };
 return{pins,move,yaw:-.203,pitch:.169,up:.116,w:4.91,h:3.776}
}
function lattice(p,mode,fr){
 const beams=group(p),shell=group(p),grid=[];
 let seed=873,rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<6;y++){
   grid[y]=[];
   for(let z=0;z<3;z++){
    grid[y][z]=[];
    for(let i=0;i<8;i++){
     const x=-1.21+2.42*i/7;
     grid[y][z][i]=[x+(i>0&&i<7?(rand()-.5)*.24:0),-1+y*.4+((y&&y<5)?(rand()-.5)*.243:0),-.557+.515*z+(rand()-.5)*.152]
    }
   }
 }
 const nodes=[],struts=[],edges=new Map();
 function link(a,b,main=false){
   const loss=rand(),r=(main?.068:.052)*(.66+rand()*.63);
   const bone=rod(beams,main?0xffdda1:0xe9a866,a,b,r,.73+rand()*.49);
   const strength=main?.116:.48;
   struts.push([bone,loss,strength,a,b]);for(const pt of [a,b]){let es=edges.get(pt)||[];es.push(bone);edges.set(pt,es)}
 }
 for(let y=0;y<6;y++)for(let z=0;z<3;z++)for(let x=0;x<8;x++){
   const a=grid[y][z][x];
   if(y!==5)link(a,grid[y+1][z][x],true);
   if(x<7&&rand()>.154)link(a,grid[y][z][x+1]);
   if(z<2&&rand()>.176)link(a,grid[y][z+1][x]);
   if(x<7&&y<5&&rand()>.628)link(a,grid[y+1][z][x+1]);
   if(z<2&&y<5&&rand()>.736)link(a,grid[y+1][z+1][x]);
   const radius=.061+.022*rand(),node=ball(beams,0xfada9d,...a,radius,radius*1.16,radius,9);
   nodes.push([node,radius,a]);
 }
 const walls=[];
 for(const s of [-1,1]){
  const side=box(shell,0xffe6bc,s*1.298,0,-.093,.24,2.088,1.489,.039);
  const lip=box(shell,0xe8c08f,s*1.425,0,-.093,.036,2.086,1.49,.018);
  walls.push({s,side,lip});
 }
 const back=box(shell,0xdeab71,0,0,-.743,2.492,2.075,.199,.026);
 const outside=box(shell,0xfae3b4,0,0,-.856,2.83,2.09,.05,.024);
 const edge=box(shell,0xd1a66e,0,-1.035,-.074,2.78,.057,1.441,.022);
 shell.visible=fr||mode!==2;beams.visible=fr||mode!==1;
 const pins=[];
 if(shell.visible)pins.push(set('Corticale',1.301,.32,.599));
 if(beams.visible)pins.push(set('Travées',...grid[3][2][2]));
 if(fr&&mode===1)pins.push(set('Connexion perdue',.18,-.32,.405));
 const move=t=>{
   const a=fr&&mode===1?t:0;
   const thick=1-a*.644;
   for(const {s,side,lip} of walls){
     side.scale.x=thick;side.position.x=s*(1.412-.12*thick);
   }
   back.scale.z=thick;back.position.z=-.843+thick*.1;
   for(let [o,r] of nodes)o.scale.setScalar(r*(1-.574*a));
   for(let [b,l,strength] of struts){
     let r=(1-.543*a)*(1-smooth(a,l/strength*.835,l/strength*.835+.128));
     b.visible=r>.051;b.scale.set(r,1,r)
   }
   // Suppress entirely disconnected floating pieces when bridges disappear.
   let linked=new Set([...(grid[0].flat()),...(grid[5].flat())]);
   grid.forEach(r=>r.forEach(row=>{linked.add(row[0]);linked.add(row[7])}));
   for(let prior=-1;linked.size!==prior;){
     prior=linked.size;
     for(let [b,l,strength,start,end] of struts)if(b.visible&&(linked.has(start)||linked.has(end))){linked.add(start);linked.add(end)}
   }
   for(let [b,l,strength,a] of struts)if(!linked.has(a))b.visible=false;
   for(const [node,r,a] of nodes)node.visible=linked.has(a)&&edges.get(a)?.some(o=>o.visible);if(fr&&mode)pins[2].hide=a<.917;
 };
 if(fr&&mode===1){
  const best=struts.filter(([o,l,s])=>l<s*.85&&o.position.z>.273).sort(([a],[b])=>a.position.distanceTo(v(.4,-.314,.444))-b.position.distanceTo(v(.4,-.314,.444)))[0][0];
  pins[2].at=best.position.toArray();
 }
 return{pins,move,yaw:-.397,pitch:.322,w:4.224,h:3.828,up:-.061};
}
function femur(root,mode){
 const bone=anatomy(T);root.add(bone);
 const axis=v(.789,-.563,-.155).normalize(),u=axis.clone().cross(v(0,0,-1)).normalize(),z=axis.clone().cross(u).normalize();
 const base=v(-.353,.374,.134),ray=new T.Raycaster(),trace=[];
 for(let i=0;i<=72;i++){
  const t=i*PI/36,depth=.46+.034*cos(t)+.008*sin(6*t)+.005*sin(11*t);
  const out=u.clone().multiplyScalar(cos(t)).addScaledVector(z,sin(t));
  ray.set(base.clone().addScaledVector(axis,depth).addScaledVector(out,.486),out.clone().negate());
  const hit=ray.intersectObject(bone,false)[0];
  if(hit)trace.push(hit.point.addScaledVector(out,.007).toArray())
 }
 const line=pipe(root,0xe2413f,trace,.016,96,7);line.visible=mode===1;
 const pins=[set('Tête',-.402,.458,.444),set(mode===1?'Trait cervical':'Col',-.056,.025,.31),set('Grand trochanter',.699,.195,.136)];
 if(mode===2){
   const c=ring(root,0xff9556,.698,.174,.26,.245,.014);c.scale.x=.892;c.scale.y=1.09;
 }
 const move=t=>{line.geometry.setDrawRange(0,42*Math.round(96*t));if(mode===1)pins[1].caption=t>.55?'Trait cervical':'Col'};
 return{pins,move,pitch:.064,yaw:-.21,w:2.779,h:3.038,up:-.385};
}
export function create(root,model,opt,n){
 const make=({vision,genou,effets,muscarinic,aqp,dilution,valve,lung:airspace,bronchus,fibres,base:balance,veins,cell:waterShift,reserves,kidney:nephron,bladder,gaba:synapse,attention})[model];if(make)return make(root,opt);
 if(model==='heel')return heel(root,opt);
 if(model==='femur')return femur(root,opt);
 if(model==='trab')return lattice(root,opt,n===1);
 return tissues(root,model,opt)
}


const red=0xc3434e,gold=0xf29335,water=0x42c4e7,cream=0xffebc3;
const unit=x=>max(0,min(1,x)),ease=x=>smooth(x,0,1);
const mk=(pins,move,w=4,h=3.35,yaw=-.21,pitch=.15,up=0)=>({pins,move,w,h,yaw,pitch,up});
const pulsing=(p,c,x,y,z,r)=>ball(p,c,x,y,z,r,r,r,10);
function fibres(p,variant){
 const belly=group(p);
 for(const side of [-1,1]){
  const end=cyl(belly,cream,1.3*side,0,0,.099,.612,.218);end.rotation.z=-side*PI/2;
  for(let i=0;i<6;i++)rod(belly,0xffdac7,[.813*side,.36*sin(i*PI/3),.36*cos(i*PI/3)],[side*1.35,0,0],.053,.59)
 }
 for(let k=0;k<19;k++){
  const a=k*(k<7?PI/3:PI/6),r=k?(k<7?.247:.484):0;
  let m=group(belly,0,r*sin(a),r*cos(a));
  ball(m,[0xb73644,0xd95654,0xe87869][k%3],0,0,0,1.172,.138,.138,20);
  for(let j=-4;j<=4;j++)ring(m,0x972d44,.19*j,0,0,.137*sqrt(1-(j*.16)**2),.005).rotation.y=PI/2;
  fuse(m)
 }
 const pins=[set('Tendon',1.45,0,0),set('Faisceaux',0,.256,.49),set('Largeur',0,.623,.06)];
 return mk(pins,t=>{const amount=ease(t)*(variant?.19:.25),thick=(variant?.706:1)/sqrt(1-amount);belly.scale.set(1-amount,thick,thick);pins[0].at[0]=1.45*(1-amount);pins[2].at[1]=.623*thick},4.06,2.77,-.44,.25)
}
function balance(p,option){
 const feet=[],ground=box(p,0x71bfb0,0,-.965,0,1,.04,1.52);
 for(const s of [-1,1]){
   const sole=group(p,0,-.89,0);
   box(sole,0x23485c,0,.018,0,.405,.136,1.42,.066);box(sole,0x396b80,0,.122,.11,.416,.164,1.24,.081);
   box(sole,0x264f66,0,.18,-.34,.425,.24,.615,.114);
   for(let j=0;j<4;j++)box(sole,cream,0,.223,j*.115-.03,.322,.031,.047,.012);
   feet.push(sole)
 }
 const pivot=ball(p,red,0,1.13,0,.16),plumb=cyl(p,gold,0,.17,0,.017,1.838),point=cyl(p,red,0,-.923,0,.083,.05);
 const pins=[set('Centre de masse',0,1.11,0),set('Projection',0,-.87,0),set('Base d’appui',-.82,-.934,.74)];
 return mk(pins,t=>{
   const dx=option===0?.796:.268,dx2=option===2?dx+1.013*ease((t-.36)/.64):dx;
   feet[0].position.x=-dx;feet[1].position.x=dx2;feet[1].position.y=-.89+(option===2?.29*sin(PI*ease((t-.36)/.64)):0);
   const shift=.663*ease(option===2?t*2:t);ground.scale.x=dx+dx2+.42;ground.position.x=(dx2-dx)*.5;
   pivot.position.x=point.position.x=plumb.position.x=shift;
   pins[0].at[0]=pins[1].at[0]=shift;pins[2].at[0]=-dx;
   pins[1].caption=shift>dx2+.21?'Hors des appuis':'Dans les appuis'
 },4.09,3.54,.12,.449)
}
function veins(p,opt){
 const body=group(p);body.position.y=-.09;
 for(let s of [-1,1]){
   pipe(body,blue,[[s*.34,-1.23,.03],[s*.27,-.55,0],[0,.18,.04],[0,.563,0]],.057);
   pipe(body,red,[[s*.48,-1.23,0],[s*.438,-.52,0],[.155,.13,-.145],[.149,.57,-.09]],.038);
   pipe(body,blue,[[s*.71,.057,0],[s*.56,.62,-.09],[s*.063,.724,-.094],[s*.154,1.19,0]],.041);
   pipe(body,red,[[s*.051,1.147,.029],[0,.96,0],[.039,.723,0]],.029)
 }
 const heart=group(body,.025,.59,.041);
 ball(heart,red,-.073,.022,0,.141,.201,.135).rotation.z=.62;
 ball(heart,0xe5615d,.073,.022,0,.141,.201,.135).rotation.z=-.62;
 const pool=[-1,1].map(s=>ball(body,0x287bb5,s*.318,-.899,.027,.093,.316,.076));
 const flow=Array.from({length:10},(_,i)=>pulsing(body,0xa0efff,0,0,0,.045));
 const pins=[set('Cœur',0,0,0),set('Veines des jambes',0,0,0),set('Retour veineux',0,0,0)];
 return mk(pins,t=>{
  body.rotation.z=-PI*.5*(1-ease(t*2.35));
  const effect=ease(t*2.35)*(opt?1:1-.77*ease((t-.42)/.55));
  pool.forEach(q=>q.scale.x=.072+.103*effect);heart.scale.setScalar(1-.207*effect+.035*sin(PI*8*t));
  flow.forEach((f,i)=>{const a=(t*(opt?.693:1)+Math.floor(i/2)/5)%1;f.visible=!opt||i<=5||t<.39;f.position.set((i%2?1:-1)*.321*(1-ease((a-.34)/.5)),-1.18+a*1.653,.089)});
  body.updateMatrixWorld(true);[[.053,.591,.154],[-.32,-.932,.067],[.183,-.312,.078]].forEach((a,i)=>pins[i].at=body.localToWorld(V(a)).toArray())
 },3.83,3.86,-.11,.092)
}
function waterShift(p,opt){
 const cell=group(p);
 ball(cell,0x38a7b0,0,0,0,.803,.803,.803,42);
 ring(cell,0x205d76,0,0,.025,.803,.032);
 ball(cell,0x4470a7,-.11,.071,.73,.279,.255,.168,25);
 const drops=[];
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  drops.push([pulsing(p,0x9feafa,0,0,0,.064),a]);
 }
 for(let i=0;i<[18,27,11][opt];i++){
  let a=i*2.399,r=1.332+(i%3)*.131;
  pulsing(p,gold,r*cos(a),r*sin(a),.281*sin(i*2),.07);
 }
 const pins=[set('Cellule',-.124,.135,.853),set('Eau',1,0,.23),set('Solutés',1.332,0,0)];
 return mk(pins,t=>{
  const k=1+(opt===1?-.323:opt===2?.312:0)*ease(t);
  cell.scale.setScalar(k);
  drops.forEach(([q,a],i)=>{
    const dir=opt===0?(i%2?1:-1):opt===1?1:-1;
    const r=dir>0?.51+.78*ease(t):1.236-.728*ease(t);
    q.position.set(r*cos(a),r*sin(a),max(0,k*.785-r*.37)+.23)
  });pins[1].at=drops[2][0].position.toArray()
 },4.39,4.35,-.197,.185)
}
function reserves(p,opt){
 const layers=[0xe9a33e,0xc65852,0x279ac6].map((c,i)=>{
  const g=group(p,(i-1)*.95,-.935,0);box(g,c,0,.676,0,.797,1.352,.825,.066);return g
 });
 box(p,0x304c64,0,-1.064,0,3.423,.241,1.168,.116);
 const pins=[set('Autres tissus',-.95,.198,.39),set('Muscle',0,0,.39),set('Eau',.95,.36,.39)];
 return mk(pins,t=>{
   const x=ease(t)*.416;
   layers[1].scale.y=1.324-(opt===2?0:x);layers[2].scale.y=1.132+(opt===1?x:opt===2?-x:0);
   pins[1].at[1]=1.352*layers[1].scale.y-1.024;pins[2].at[1]=1.352*layers[2].scale.y-1.024
 },4.69,3.61,.393,.294)
}
function nephron(p,opt){
 const L=[[-1.78,.673,0],[-1.194,.674,.085],[-.66,.643,0],[-.71,.23,.17],[-1.09,.255,.07],[-.925,.814,.082],[-.474,.832,.165],[-.548,.53,.283],[-.97,.584,.325],[-1.112,.93,.143],[-1.386,1.213,-.155]];
 const R=[[-.686,.094,0],[-.102,-.019,0],[.247,.269,.08],[.425,-1.047,0],[.954,-1.086,.16],[1.129,.66,-.034],[1.555,.665,-.166],[1.515,-1.283,-.081]];
 pipe(p,0xaa3046,L,opt?.056:.086,84);ring(p,0xe3984b,-.76,.545,-.091,.592,.082);
 pipe(p,0xd38c46,R,.117,96);const redFlow=new T.CatmullRomCurve3(L.map(V)),filtrate=new T.CatmullRomCurve3(R.map(V));
 const beads=Array.from({length:opt?7:15},(_,i)=>pulsing(p,i%2?0xffba92:0x9af5ff,0,0,0,i%2?.089:.122));
 return mk([set('Capillaires',-.931,.75,.274),set('Filtrat',-.171,0,.126),set('Tubule',1.053,-.722,.186)],t=>{
   beads.forEach((b,i)=>{let r=(i%2?redFlow:filtrate).getPointAt((t*(opt?.46:1)+i/beads.length)%1);b.position.copy(r);b.position.z+=.044})
 },4.65,3.812,-.287,.188)
}

function bladder(p,opt){
 const organ=group(p,-.47,-.463,.098);
 ball(organ,0xd66e61,0,.672,0,.821,.794,.686,32);
 ball(organ,0xeeb15a,0,.706,.283,.697,.65,.487,30);
 const tube=cyl(p,0xe88370,-.47,-.879,.14,.109,.887);
 const collar=ring(p,0x964547,-.47,-.478,.145,.158,.066);
 collar.rotation.x=1.216;
 const bow=group(p,.801,.11,-.791);bow.position.z=-.66;
 pipe(bow,0xc17b73,[[.519,1.076,-.206],[-.016,.87,-.08],[-.123,.454,0],[-.128,-.473,.169],[0,-1.301,.388]],.207);
 const faeces=ball(bow,0x884a37,-.115,-.25,.285,.46,.612,.462);
 const drop=Array.from({length:6},()=>pulsing(p,0xffcb44,0,0,0,.067));
 const pins=[set('Vessie',-.47,.506,.819),set('Urètre',-.47,-.96,.29),set('Rectum',.707,.254,-.323)];
 return mk(pins,t=>{
   const shift=ease(t);organ.scale.setScalar(opt===0?1-.53*shift:1+.105*shift);
   faeces.visible=opt===2;faeces.scale.set(.12+.37*shift,.18+.502*shift,.154+.43*shift);
   tube.scale.x=opt===0?.73+.602*shift:.53;
   collar.scale.setScalar(opt===0?1.16:.713);
   drop.forEach((q,i)=>{q.visible=!opt&&t>.09&&t<.998;q.position.set(-.47,-.511-(t*2.7+i/6)%1,.268)});
   pins[0].at[1]=organ.scale.y*.943-.463;
   if(opt===2)pins[2].caption='Fécalome'
 },4.286,3.98,.51,.157)
}
function synapse(p,opt){
 const membrane=group(p);
 for(const side of [-1,1]){
  const half=group(membrane,side*.995,-.51,0);
  box(half,0x358e93,0,0,0,1.306,.302,.591,.069);
  for(let i=0;i<8;i++)for(const y of [-.157,.157])ball(half,0x79c6be,i*.165-.568,y,.165,.093);
  fuse(half)
 }
 ball(p,0xc88468,0,1.545,-.276,1.528,.686,.638,32);
 for(let i=-1;i<=1;i++)ball(p,0xffd69a,i*.542,1.117,.085,.173);
 const sides=[-1,1].map(s=>{
  const obj=group(p);ball(obj,0x7460ab,0,-.335,.01,.196,.614,.294,24);ball(obj,0x584588,0,.065,.016,.196,.209,.287,20);return obj
 });
 const transmitter=ball(p,0xffb335,0,0,0,.128);transmitter.visible=opt!==2;
 const bzd=mesh(p,new T.OctahedronGeometry(.167),0xd85372);bzd.visible=opt!==0;
 const ions=Array.from({length:3},()=>pulsing(p,water,0,0,0,.067));
 const pins=[set(opt===2?'Site du GABA':'GABA',-.28,.21,.23),set(opt?'Benzodiazépine':'Récepteur',.397,-.12,.296),set('Canal',0,-.55,.29)];
 return mk(pins,t=>{
  const first=ease(t/.328),u=unit((t-.327)/.673);
  const a=opt===2?0:sin(PI*u*(opt===0?1:3))**2;
  sides[0].position.x=-(.178+a*.146);sides[1].position.x=-sides[0].position.x;
  transmitter.position.set(sides[0].position.x,.914-first*.64,.231);
  bzd.position.set(1.23+(sides[1].position.x+.147-1.23)*first,.618-.741*first,.23);bzd.rotation.z=PI*.5*first;
  if(opt!==2)pins[0].at=transmitter.position.toArray();
  if(opt)pins[1].at=bzd.position.toArray();
  ions.forEach((q,i)=>{const a=opt===0?unit((u-.086)/.777):unit((u-i/3-.013)/.294);q.position.set(0,.39-a*1.704,.079);q.visible=opt!==2&&(opt!==0||!i)&&a>0&&a<1});
  pins[2].caption=a>.32?'Passage de Cl⁻':'Canal fermé'
 },4.236,4.522,-.071,.068,.228)
}
function attention(p,opt){
 // Anamorphose d'un échantillon de consultation. Le visage est un symbole de suivi visuel.
 const clock=group(p,0,.306,-.25);cyl(clock,0xf6e6c6,0,0,0,1.009,.095).rotation.x=PI/2;
 ring(clock,0x215772,0,0,.061,1,.057);
 for(let i=0;i<12;i++){
   const tick=box(clock,0x315675,.842*sin(i*PI/6),.842*cos(i*PI/6),.063,.043,.115,.045);tick.rotation.z=-i*PI/6
 }
 const big=group(clock,0,0,.114),little=group(clock,0,0,.152);box(big,0x3e6682,0,.327,0,.043,.677,.052);box(little,red,0,.207,0,.076,.46,.065);
 ball(clock,0x214d6b,0,0,.181,.072);
 const eye=group(p,0,-.761,.633);
 ball(eye,0xfff8ea,0,0,0,.537,.335,.366,24);
 const iris=group(eye);ball(iris,teal,0,0,.323,.184,.197,.062);ball(iris,0x12354b,0,0,.382,.106,.112,.032);
 ball(iris,0xfaffff,.062,.047,.415,.032);
 const target=group(p);box(target,teal,0,0,0,.684,.44,.144,.071);for(let j of [-1,0,1])ball(target,0xffffff,.151*j,0,.08,.037);
 const line=group(p);for(let i=0;i<7;i++)pulsing(line,gold,0,0,0,.028);
 const pins=[set('Horaire',.772,.99,-.036),set('Interlocuteur',-1,-1,.49),set('Attention',.061,-.95,.681)];
 return mk(pins,t=>{
   big.rotation.z=-PI*2*t;little.rotation.z=-PI/6*([8,9,13][opt]+t);
   target.position.set(-1.207,-.669+.277*sin(t*PI*2),.641);
   const ratio=opt===1?1-ease((t-.295)/.41):opt===2?ease((t-.175)/.54):1;
   iris.position.x=-.176*ratio+.146*(1-ratio);iris.position.y=(target.position.y+.761)*.255*ratio;
   line.children.forEach((f,i)=>{f.visible=ratio>.5;f.position.copy(target.position).lerp(v(-.447,-.761,.881),.478+.075*((i+t*7)%7))});
   pins[1].at=target.position.toArray();pins[2].caption=ratio>.5?'Contact':'Distraction'
 },4.193,3.91,-.205,.09)
}

function valve(p,o){
 ring(p,0xb03d50,0,0,0,1.076,.164);
 ring(p,0xfcbb91,0,0,.109,1.045,.065);
 const leaves=[];
 for(let i=0;i<3;i++){
   const sheet=new T.PlaneGeometry(1,1,26,11),f=mesh(p,sheet,i===0?0xe8917a:0xe9a184);
   f.rotation.z=PI*2*i/3;f.frustumCulled=false;leaves.push(sheet)
 }
 const dots=Array.from({length:17},(_,j)=>ball(p,j%2?0xa02646:0xdf433b,0,0,0,.045,.072,.036,10));
 const pins=[set('Anneau',-.826,-.747,.071),set('Cuspide',0,.642,.286),set('Flux',.029,0,.251)];
 return mk(pins,t=>{
   const aperture=(o?.251:.775)*ease(t/.74);
   for(const g of leaves){
    let a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      const u=i%27/26*2-1,w=Math.floor(i/27)/11,ang=u*PI/3,r=1.078*(1-w),x=r*sin(ang),y=r*cos(ang);
      const crease=abs(u)**1.85;
      const tx=aperture*sin(ang)+(1.078-aperture)*u*sin(PI/3);
      const ty=aperture*cos(ang)+(1.078-aperture)*abs(u)*cos(PI/3);
      a.setXYZ(i,x+w*tx,y+w*ty,.075+w*(.256+aperture*.479)*(1-.924*crease)+.214*sin(w*PI))
    }a.needsUpdate=true;g.computeVertexNormals()
   }
   dots.forEach((b,j)=>{const a=j*2.399,r=aperture*sqrt((j+.2)/18)*.789,z=(t*(o?2.45:1.04)+j/16)%1;b.position.set(r*cos(a),r*sin(a),-.43+z*1.713);b.visible=t>.245});
   pins[1].at=[0,.565+.344*aperture,.405];pins[2].caption=t>.245?(o?'Jet étroit':'Éjection'):'Valve fermée'
 },3.864,3.669,-.341,.32)
}
function airspace(p,o){
 const sac=group(p,-.128,.093,0);
 const membrane=new T.SphereGeometry(.855,38,26,0,PI*2,.855,PI-.855);
 membrane.rotateX(PI/2);mesh(sac,membrane,0xe99d87);
 ring(sac,0xfac3a1,0,0,.555,.651,.044);
 cyl(sac,0xe29584,0,1.024,-.089,.227,.681,.316);
 const path=[[1.551,1.146,.146],[1.158,.693,.276],[.915,-.116,.373],[.427,-.826,.39],[-.219,-.962,.224],[-.962,-.615,.53],[-1.222,.35,.187],[-1.548,.61,.087]];
 const line=new T.CatmullRomCurve3(path.map(V));pipe(p,0x5979a1,path,.098,52);
 const beads=Array.from({length:14},(_,i)=>ball(p,i<7?0x273b85:0xbb3348,0,0,0,.096,.065,.096,10));
 const plug=ball(p,0xa62a46,1.177,.703,.29,.156,.198,.136,25);plug.rotation.z=-.49;plug.visible=o===3;
 const pool=group(sac,0,-.418,.207);
 ball(pool,o===2?0xd4a048:0x319dd1,0,0,0,.647,.49,.331,27);
 for(let i=0;i<11;i++)ball(pool,o===2?0xf9d687:0x80e0f3,.53*cos(i*2.4),.233*sin(i*2.4),.195,.089);
 const gas=Array.from({length:5},()=>pulsing(sac,0xc0fbff,0,0,0,.057));
 const pins=[set('Alvéole',-.52,.488,.513),set(o===3?'Embole':'Vaisseau',1.18,.71,.308),set(o===2?'Exsudat':o===1?'Liquide':'Air',0,-.224,.28)];
 return mk(pins,t=>{
   const e=ease(t),g=1-(o===3?.64:0)*ease(t*2.3);
   sac.scale.setScalar(.896+(o===1||o===2?.046:.142)*e);
   pool.visible=o===1||o===2;pool.position.y=-.578+.544*e;pool.scale.set(.437+.561*e,.103+1.032*e,1);
   if(o===3)plug.scale.setScalar(.012+.174*ease(t*2.3));
   beads.forEach((b,i)=>{const u=(t*.415+i/14)%1;b.position.copy(line.getPointAt(u));b.position.z+=.072;b.material.color.setHex(u>.561&&o===0?red:0x28457b);b.visible=o!==3||u<.1||g>.553||i===7});
   gas.forEach((dot,i)=>{const u=(t*.665+i/5)%1;dot.position.set(.131*sin(i+.68),1.389-1.54*u,.18);dot.visible=u<.88-(o===1||o===2?.426*e:0)})
 },4.392,4.087,-.26,.211)
}
function bronchus(p,opt){
 const layers=group(p),air=[];
 for(let i=0;i<9;i++){
   const z=-.827+i*.206;
   ring(layers,0xd66e5c,0,0,z,1.013,.138);ring(layers,0xed9b75,0,0,z+.083,.829,.127);
   if(i%2===0)ring(layers,cream,0,0,z,1.162,.07)
 }
 for(let i=0;i<25;i++){
   const a=i/25*2*PI;rod(layers,0xf4c3a1,[.72*cos(a),.72*sin(a),-.931],[.72*cos(a),.72*sin(a),.946],.094);
 }
 fuse(layers);
 for(let i=0;i<12;i++)air.push(pulsing(p,0x85e2f1,0,0,0,.054));
 const pins=[set('Paroi',1.068,0,.663),set('Lumière',0,0,.234),set('Muqueuse',0,.72,.792)];
 return mk(pins,t=>{
   const k=1-(opt?.516:0)*ease(t);layers.scale.set(k,k,1);pins[0].at[0]=1.06*k;pins[2].at[1]=.723*k;
   air.forEach((b,i)=>{b.position.set(k*.4*cos(i*2.4),k*.4*sin(i*2.4),-1.27+((t+i/12)%1)*2.65);b.visible=!opt||i%2===0||t<.42})
 },4.174,3.679,-.542,.327)
}

// Vue de profil de la cellule principale. Lumière du tube en haut, interstitium en bas.
function aqp(p,o){
 const stills=group(p),ink=0x186382;
 box(stills,0xb96551,0,0,-.395,2.91,1.387,.475,.155);
 for(let i=-1;i<=1;i+=2)box(stills,0xed997e,i*1.409,0,-.031,.146,1.451,.661,.069);
 for(let k=-1;k<=1;k+=2){
  for(let j=0;j<31;j++){
    let x=-1.358+j*.091;
    if((k<0||o)&&abs(x-Math.round(x/.869)*.869)<.127)continue;
    ball(stills,0xffd39e,x,.697*k,.209,.061,.059,.064,9);
    ball(stills,0xe09254,x,.572*k,.209,.058,.058,.061,9);
    rod(stills,0xe99672,[x,.57*k,.209],[x,.688*k,.209],.037);
  }
 }
 pipe(stills,0xbd5670,[[-1.622,-1.215,.077],[0,-1.218,.152],[1.599,-1.208,.06]],.116);
 for(let j=0;j<7;j++)ball(stills,0xfa8b7f,-1.39+j*.464,-1.231,.225,.128,.066,.045,9);
 ball(stills,0x8e456a,-.469,-.204,.012,.32,.246,.153,18);
 for(let i=0;i<6;i++)ball(stills,0xb76780,-.467+cos(i*2.4)*.173,-.187+.125*sin(i*2.4),.126,.043,.041,.023,8);
 pipe(stills,0x984ab3,[[.299,-.853,.361],[.302,-.66,.365],[.417,-.575,.365],[.528,-.668,.365],[.526,-.853,.361]],.067,18);
 const hormone=group(p);
 ball(hormone,0xffb545,0,0,0,.124);ball(hormone,0xffd268,.046,.045,.045,.09);hormone.visible=!!o;
 const ducts=[];
 const aquaporin=(g,col)=>{
   for(let s of [-1,1])rod(g,col,[s*.122,-.167,.337],[s*.122,.174,.337],.066);
   for(let y of [-.161,.157])ring(g,col,0,y,.337,.118,.035).rotation.x=PI/2
 };
 for(let i=-1;i<2;i++){
   const g=group(p,i*.869,0,0);aquaporin(g,0x56e3e3);fuse(g);ducts.push(g);
   const bottom=group(stills,i*.869,-.651,0);aquaporin(bottom,ink);fuse(bottom)
 }
 fuse(stills);
 const beads=Array.from({length:18},()=>pulsing(p,0x8beaff,0,0,0,.063));
 const pin=[set('Urine',-.934,1.102,.32),set('AQP2',0,.23,.361),set(o?'ADH sur V2':'V2 libre',.395,-.78,.379),set('Sang',-1.003,-1.21,.245)];
 return mk(pin,t=>{
   const r=o?ease((t-.131)/.353):0;
   const y=.177+.472*r;
   ducts.forEach((g,i)=>{g.position.y=y;g.rotation.z=(i-1)*.34*(1-r)});
   pin[1].at[1]=y;pin[1].caption=r>.93?'AQP2 insérée':'AQP2';
   hormone.position.set(.413,-1.129+.366*ease(t/.224),.416);
   beads.forEach((b,i)=>{
     const lane=i%3-1,u=(i*13%17)/17,l=.98+.229*sin(i*4.61);
     const cross=o&&i<12,prog=cross?ease((t-.376-(i%4)*.051)/.467):0;
     let x=cross?lane*.869+.036*cos(3*i)*(1-prog):(u*3.5+t*2.93)%3.5-1.75;
     b.position.set(x,l+.124,.426);
     if(cross)b.position.y=1.103-2.306*prog+.102*sin(i*3.2)*(1-prog);
   })
 },4.298,3.812,-.189,.056)
}
function dilution(p,o){
 const saline=group(p),urine=group(p);
 const drops=[];
 const cells=[];
 for(const [j,c] of [saline,urine].entries()){
   c.position.x=j?.919:-.919;
   const r=.671;
   const shell=new T.CylinderGeometry(r,r,2.218,38,1,true,.954,PI*2-1.908);
   mesh(c,shell,0x7294a0);
   for(const y of [-1.11,1.11])ring(c,0xc8dfdc,0,y,0,r,.031).rotation.x=PI/2;
   for(let k=0;k<9;k++)box(c,0xf4f3dc,.523,-.86+k*.218,.435,k%2?.094:.187,.024,.025);
   const liquid=cyl(c,j?0xea9e3b:0x3792b0,0,-.81,0,.639,1);cells.push(liquid);
   for(let k=0;k<(j?9:15);k++){
    const q=ball(c,j?0xfff0ac:0xffd771,0,0,0,.065,.065,.065,9);
    drops.push({j,k,q})
   }
 }
 const flow=Array.from({length:5},()=>pulsing(p,0x7ceaf2,0,0,0,.079));
 const pin=[set('Eau du corps',-.989,-.692,.584),set('Na⁺',-1.13,.023,.661),set('Urines',.84,-.789,.671)];
 return mk(pin,t=>{
   const u=ease(t),lv=[(o===2?.591:1.164)+u*[.115,.698,.396][o],.56+[1.112,.112,.068][o]*u];
   for(let i=0;i<2;i++){
     cells[i].scale.y=lv[i];cells[i].position.y=-1.09+.5*lv[i];
     if(i)cells[i].material.color.setHex(o===0?0xffd669:0xc58126)
   }
   drops.forEach(({j,k,q})=>{
     q.visible=!(o===2&&!j&&k>9);
     let x=.416*cos(2.399*k);
     q.position.set(x,-1.051+lv[j]*((k*7%17)+1)/18,sqrt(.639**2-x*x)+.017)
   });
   pin[1].at=[-1.188,-1.054+.806*lv[0],.612];
   flow.forEach((b,i)=>{
     let a=unit((t-i*.068)/.586);b.position.set((o===0&&i<4?.94:-.968)+sin(3.5*i)*.33,1.497-1.97*a,.224);b.visible=a>0&&a<.63+(o?.203:.13)
   });
   pin[0].caption=u<.516?'Eau du corps':o===1?'Na⁺ dilué':o===2?'Volume bas':'Peu retenue';
   pin[2].caption=u<.516?'Urines':o?'Concentrées':'Diluées'
 },4.375,3.878,-.127,.239)
}
// Récepteur couplé aux protéines G. Le signal traverse la membrane, le ligand reste à l'extérieur.
function muscarinic(p,o){
 const pre=group(p);ball(pre,0xda8065,0,1.489,-.185,1.434,.579,.537,30);
 for(let i=-1;i<=1;i++){ball(pre,cream,.682*i,1.201+.049*abs(i),.262,.147);ball(pre,0xeca744,.682*i,1.19+.049*abs(i),.356,.075)}
 for(let i=-1;i<=1;i+=2){
  box(pre,0x2a8088,i*1.006,-.246,-.028,1.392,.34,.641,.088);
  for(let j=0;j<9;j++)for(let y of [-.171,.17])ball(pre,0x62c3b9,i*(.393+.15*j),-.25+y,.174,.092,.085,.088,9)
 }
 fuse(pre);
 const receptor=group(p);
 for(let i=0;i<7;i++){
   const a=i*2*PI/7;
   const r=cyl(receptor,0x9066b3,.278*sin(a),-.194, .176+.184*cos(a),.092,.596+.094*cos(3*a));
   r.rotation.z=-.113*sin(a)
 }
 ring(receptor,0xc597da,0,.083,.176,.272,.056).rotation.x=PI/2;
 fuse(receptor);
 const block=group(p);
 box(block,0xf16956,0,0,0,.372,.272,.317,.084);cyl(block,0xdb534e,0,-.098,0,.203,.114);fuse(block);block.visible=!!o;
 const ligand=group(p);ball(ligand,gold,0,0,0,.128);ball(ligand,cream,.122,.081,.03,.092);
 const bundle=group(p,0,-1.017,.079),signal=group(p);
 for(let i=0;i<3;i++){
  let f=ball(bundle,i%2?0xe87369:0xf39e88,0,(i-1)*.138,0,1.256,.094,.134,24);
  for(let j=-5;j<=5;j++)rod(bundle,0xad4a4b,[j*.188-.023,(i-1)*.138-.052,.114],[j*.188+.011,(i-1)*.138+.061,.114],.012)
 }
 fuse(bundle);ball(signal,0xffdc66,0,-.443,.254,.066);
 const pins=[set('Acétylcholine',0,.956,.214),set('M3',-.248,-.172,.274),set(o?'Antagoniste':'Signal',0,-.65,.242),set('Détrusor',.804,-1.,.146)];
 return mk(pins,t=>{
  const bind=ease((t-.073)/.425),bounce=o?ease((t-.379)/.463):0,k=o?0:ease((t-.523)/.372);
  ligand.position.set(.028-.159*(1-bind)-.822*bounce,.965-.819*bind+(o?.308*bind+.231*bounce:0),.247);
  block.position.set(1.251*(1-ease(t/.328)),.571-.429*ease(t/.328),.235);
  receptor.rotation.z=-.145*k;bundle.scale.set(1-.323*k,1+.33*k,1);
  signal.visible=!o&&t>.474&&t<.799;signal.position.y=-.392-.472*ease((t-.474)/.325);
  pins[0].at=ligand.position.toArray();pins[2].at=o?block.position.toArray():[0,signal.position.y,.255];
  pins[3].at[0]=.839*bundle.scale.x;
  pins[3].caption=k>.66?'Contraction':o&&bind>.6?'Effet réduit':'Détrusor'
 },4.34,4.079,-.171,.162)
}
function effets(p,o){
 if(o!==2){
   const det=group(p,0,-.334,.1);
   const wall=new T.SphereGeometry(.952,36,28,0,2*PI,.898,PI-.898);wall.rotateX(PI/2);
   mesh(det,wall,0xdf786b,0,.669,0);
   ring(det,0xfa9c83,0,.669,.59,.741,.061);
   ball(det,0xf1b339,0,.589,.218,.765,.804,.671,32);
   for(let side of [-1,1])pipe(det,0xf3b78d,[[side*1.16,1.49,-.233],[side*.952,1.188,-.163],[side*.678,1.095,-.191]],.068);
   const gate=cyl(p,0xdc8569,0,-1.04,.222,.129,.749,.111);
   const drops=Array.from({length:6},()=>pulsing(p,gold,0,0,0,.061));
   const pins=[set('Détrusor',-.731,.518,.586),set('Urine',.21,.14,.793),set('Urètre',0,-1.068,.343)];
   return mk(pins,t=>{
     const d=ease((t-.11)/.787);
     const size=1-(o?.113:.577)*d;
     det.scale.setScalar(size);det.position.y=-.671+.337*size;
     gate.scale.x=1+.355*d;
     drops.forEach((b,i)=>{b.position.set(0,-.668-.956*((t*2.14+i/6)%1),.382);b.visible=t>.161&&t<.942&&(!o||i===3)});
     pins[0].at=[-.692*size,det.position.y+.859*size,.622*size];pins[1].at=[.13*size,det.position.y+.512*size,.701*size];
     pins[1].caption=t<.66?'Urine':o?'Résidu important':'Faible résidu'
   },3.874,4.261,-.39,.19)
 }
 const gland=group(p,-.825,.343,0);
 for(let j=0;j<16;j++)ball(gland,0xfc917f,.376*cos(j*2.4),.32*sin(j*2.4)+.25,.164*sin(3.8*j),.199,.196,.167,12);
 pipe(gland,cream,[[0,.183,.023],[.064,-.255,.196],[.008,-.556,.231]],.096);fuse(gland);
 const saliva=Array.from({length:4},()=>pulsing(p,water,0,0,0,.083));
 const loop=new T.CatmullRomCurve3([[.574,-.918,0],[.374,-.128,0],[.465,.804,0],[1.249,.721,0],[1.285,-.499,.018],[.993,-.812,.149],[.954,-1.136,.153]].map(V));
 const bowel=[];
 for(let i=0;i<21;i++){let q=loop.getPointAt(i/20);bowel.push(ball(p,0xd97566,...q.toArray(),.248,.212,.223,11))}
 const pins=[set('Glande salivaire',-.871,.733,.326),set('Salive',-.84,-.593,.25),set('Côlon',.988,.839,.243)];
 return mk(pins,t=>{
   const u=ease(t);
   saliva.forEach((b,i)=>{b.position.set(-.817,-.254-.894*((t*1.696+i*.258)%1),.23);b.scale.setScalar(.082-.062*u);b.visible=i>2||u<.736});
   bowel.forEach((b,i)=>b.scale.x=.237-.104*(1-.891*u)*exp(-(((i-16*(1-(1-t)**3))*.66)**2)));
   pins[2].caption=u>.67?'Transit ralenti':'Côlon';
   pins[1].caption=u>.67?'Bouche sèche':'Salive'
 },4.311,3.83,-.209,.156)
}

function genou(p,o){
 const top=group(p,0,.119,0),bottom=group(p,0,-.263,0);
 const bone=0xf6d49e,shadow=0xc99465,cover=0x62c8d1;
 // Contours en coupe frontale. Épiphyses évasées, condyles séparés par l'échancrure.
 function extrude(root,col,pts,thick){
   const line=new T.CatmullRomCurve3(pts.map(a=>v(...a,0)),true,'catmullrom',.352);
   const sh=new T.Shape(line.getPoints(74).map(q=>new T.Vector2(q.x,q.y)));
   mesh(root,new T.ExtrudeGeometry(sh,{depth:thick,bevelSegments:3,bevelSize:.059,bevelThickness:.061}),col,0,0,-thick*.5)
 }
 extrude(top,bone,[[-.411,1.369],[.411,1.369],[.503,.837],[.813,.509],[.797,.152],[.479,.016],[.156,.157],[0,.306],[-.179,.162],[-.454,.011],[-.816,.108],[-.844,.542],[-.531,.916]],.682);
 extrude(bottom,bone,[[-.89,-.054],[0,-.059],[.881,-.05],[.836,-.348],[.472,-.705],[.381,-1.151],[-.368,-1.151],[-.522,-.651],[-.834,-.351]],.712);
 for(let g of [top,bottom]){
   let dir=g===top?1:-1;
   for(let i=0;i<15;i++){
     const x=.663*sin(i*11.29),r=.384+.13*cos(i*2.6);
     rod(g,shadow,[x,dir*r,.352],[x*.417,dir*(r+.438),.354],.012)
   }
   fuse(g);
 }
 const cartilage=[];
 for(let a of [-1,1]){
   const strip=group(top);
   const edge=patch(strip,cover,32,12,(u,v)=>[a*(.131+.804*u),.156-.202*sin(u*PI)+.024*cos(u*2*PI)+.046*(v-.5)**2,(v-.5)*.892]);
   pipe(strip,0x45adbd,Array.from({length:22},(_,i)=>{let u=i/21;return [a*(.131+.804*u),.156-.202*sin(u*PI)+.024*cos(u*2*PI),.448]}),.048);
   const plate=box(bottom,cover,a*.483,.026,0,.872,.135,.863,.057);
   cartilage.push({strip,plate,a})
 }
 const spur=group(bottom,.916,.019,.15);
 pipe(spur,0xf0ca92,[[-.045,-.174,-.08],[.056,-.059,0],[.137,.034,.033],[.143,.152,.056]],.08);
 const fluid=group(p);
 for(let side of [-1,1]){
   pipe(fluid,0xd46956,[[.684*side,.919,.137],[1.012*side,.448,.246],[1.11*side,-.024,.28],[.849*side,-.57,.231]],.068);
   ball(fluid,0xf3ac49,side*.978,-.014,.265,.184,.415,.184);
 }
 ball(fluid,0xffc656,0,.03,.462,1.06,.117,.102);fuse(fluid);
 const pins=[set('Fémur',-.128,.923,.411),set('Cartilage',.551,.06,.467),set('Tibia',-.091,-.814,.407),set(o===2?'Liquide':'Interligne',.932,-.082,.425)];
 return mk(pins,t=>{
   const k=ease(t),wear=o===1?k:0;
   top.position.y=.142-(o===2?-.073:.047)*k-.142*wear;
   top.rotation.z=-.136*wear;
   for(const {strip,plate,a} of cartilage){
     const d=a>0?wear:0;strip.scale.y=1-.721*d;strip.position.y=-.021*d;
     plate.scale.y=1-.61*d;plate.position.y=.026-.051*d
   }
   spur.visible=o===1;spur.scale.setScalar(.002+.96*wear);
   fluid.visible=o===2;fluid.scale.set(.917+.148*k,.22+.856*k,.215+.872*k);
   pins[1].at[0]=-.496;pins[1].at[1]=top.position.y-.117+.109*wear;
   pins[3].at[1]=o===2?.196:-.083-.063*wear;
   pins[3].caption=o===2?'Épanchement':wear>.643?'Pincement':'Interligne'
 },3.826,4.307,-.139,.041)
}
function vision(p,o){
 const room=group(p);
 box(room,0xf8e2bd,0,.397,-.753,3.678,2.12,.072,.019);
 box(room,0x97644a,0,-.721,-.207,3.679,.104,1.625);
 box(room,0xcaf2f9,-1.261,.632,-.675,.767,1.415,.033);
 for(let x of [-1.642,-1.254,-.871])box(room,0xfaffff,x,.656,-.634,.052,1.47,.069);
 box(room,0xfdfaf3,-1.255,.644,-.641,.821,.049,.062);
 box(room,0xa46942,1.22,-.221,-.456,.785,.971,.446,.046);
 for(let y of [-.464,-.204,.056]){
  box(room,0xc08453,1.219,y,-.191,.719,.215,.046,.029);ball(room,cream,1.221,y,-.135,.045)
 }
 cyl(room,0x4ca5a5,1.256,.423,-.506,.152,.293,.111);
 for(let i=0;i<7;i++){
   let leaf=ball(room,0x5f924d,1.233+.181*cos(i),.695+.05*sin(i*2),-.466+.09*sin(i),.068,.276,.059);
   leaf.rotation.z=-.91*cos(i)
 }
 const face=group(room,0,.145,-.467);
 ball(face,0xfffbdd,0,0,0,.482,.482,.052,34);ring(face,0x265568,0,0,.042,.479,.033);
 for(let i=0;i<12;i++){let t=i*PI/6;rod(face,0x39485a,[.36*sin(t),.36*cos(t),.072],[.42*sin(t),.42*cos(t),.072],.016)}
 rod(face,0x20344c,[0,0,.09],[-.172,.151,.09],.026);
 rod(face,0x20344c,[0,0,.094],[.267,.163,.094],.021);
 ball(face,0x9c4334,0,0,.125,.045);fuse(face);
 box(room,0x1b858e,0,-.638,.118,2.016,.037,.821,.016);
 for(let a of [-1,1])for(let b of [-1,1])rod(room,0x714f3d,[-1.26+a*.215,-.638,.176+b*.212],[-1.26+a*.165,-.187,.176+b*.147],.046);
 cyl(room,0xe85a43,-1.26,-.135,.171,.34,.126);
 fuse(room);
 const rim=group(p,0,.122,.745);
 const mask=new T.MeshBasicMaterial({color:0x354c58,side:T.DoubleSide});
 const hole=o===2;
 mesh(rim,hole?new T.RingGeometry(.693,2.048,68):new T.CircleGeometry(.625,64),mask);
 const pins=[set('Cadran',0,.166,-.371),set('Tabouret',-1.25,-.263,.332),set('Tapis',.563,-.58,.441)];
 return mk(pins,t=>{
   const u=ease(t);
   rim.visible=o>0&&u>.002;
   rim.scale.setScalar(hole?2.971-1.943*u:.002+.916*u);
   if(o===0){room.rotation.y=-.12*(1-u);room.position.z=-.289*(1-u)}
   pins[0].hide=o===1&&u>.522;pins[1].hide=pins[2].hide=hole&&u>.269;
 },4.697,3.643,0,.133,.113)
}
