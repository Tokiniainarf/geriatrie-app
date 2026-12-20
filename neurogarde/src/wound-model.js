/* Maquettes pédagogiques originales. L'échelle reste fixe pour comparer
   deux visites du même site. La profondeur est exagérée pour la lisibilité.
   Un même relief alimente la surface et la coupe. */
const shapes={
 // rayons, profondeur, type de tissu, volume de liquide
 partial:[.85,.49,.108,'dermis',5],
 moisture:[.79,.49,.106,'dermis',4],
 spreading:[.85,.51,.119,'dermis',5],
 healing:[.51,.30,.055,'new',1],
 cavity:[.99,.65,.39,'fat',11],
 leaking:[.99,.65,.39,'fat',10],
 slough:[.89,.55,.278,'dry',0],
 granular:[.695,.435,.18,'bud',4],
 closing:[.298,.153,.045,'new',0],
 deepBone:[1.08,.72,.679,'bone',8],
 deepClean:[1.04,.68,.663,'bone',7],
 deepFill:[.864,.54,.371,'bud',3]
};
export const isWound=name=>Object.hasOwn(shapes,name);
export function createWound(deps,p,subject,skin){
 const {T,mesh,group,ball,pipe,box,batch,telephone,textile,hands,text}=deps;
 const [w,h,depth,tissue,flow]=shapes[subject];
 const fat=tissue==='fat',bone=tissue==='bone',sore=subject==='moisture',
  hot=subject==='spreading',dry=tissue==='dry',closed=tissue==='new',bud=tissue==='bud';
 const bed=group(p);
 const paint=new T.MeshLambertMaterial({vertexColors:true});
 const tint=new T.Color(skin);
 const clamp=T.MathUtils.clamp;
 const mix=(v,a,b)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
 const bump=(x,y)=>Math.exp(-x*x-y*y);
 const angles=(x,y)=>{
  const a=Math.atan2(y/h,x/w);
  const r=Math.hypot(x/w,y/h)/(1+.072*Math.sin(a*3+1.6)+.047*Math.sin(a*6-.7)+.018*Math.cos(a*9));
  return [a,r];
 };
 const base=(x,y)=>.22-.037*x*x-.047*y*y+.012*Math.sin(2.49*x+2.7*y);
 function height(x,y,r=angles(x,y)[1]){
  const edge=mix(r,.68,1.02);
  const contact=.015*Math.sin(x*34)*Math.cos(y*28)+.009*Math.sin(x*71+y*13);
  const bulge=bone?.067*bump((x+.05)/.33,y/.3):.011;
  const detail=bone?contact*mix(r,.21,.53):contact;
  const bed=-depth+bulge+detail*(closed?.12:tissue==='dermis'?.36:1);
  return base(x,y)+(1-edge)*bed+(closed?.008:.028)*Math.exp(-Math.pow((r-1)/.128,2));
 }
 function shade(x,y,r,a){
   const col=tint.clone();
   const speck=Math.cos(109*x+53*y)*Math.sin(133*y-.81*x)+.3*Math.sin(9*x+12*y);
   col.multiplyScalar(.94+.026*speck);
   if(hot||sore){
    const patch=hot?mix(r,1.713+.14*Math.sin(7*a),1.18):
     bump((Math.abs(x)-1.04)/.431,(y+.176*Math.cos(x*7))/.498)*(.72+.2*Math.cos(y*19+x*7));
    col.lerp(new T.Color(hot?0xd54745:0xd1525c),patch*.79);
   }
   if((subject==='leaking'||sore)&&r<=1.4)col.lerp(new T.Color(0xffe6d3),mix(r,1.36,1.04)*.84);
   const rim=closed?0xffbaaf:hot?0xbc3c45:0xd66a62;
   col.lerp(new T.Color(rim),mix(r,1.195,1)*.86);
   if(r>1.023)return col;
   const folds=Math.sin(x*23+Math.cos(15*y))*Math.cos(y*18)+.33*Math.sin(x*49-y*15);
   const patches=Math.sin(x*13+2)*Math.cos(y*15-1)+.46*Math.sin(x*27+y*13);
   const inside=new T.Color(closed?0xf9a39c:tissue==='dermis'?0xe47e79:bud?0xce4b54:0xaf4442);
   if(fat)inside.lerp(new T.Color(0xf1ad68),mix(patches+.56*Math.sin(6*x-y),-.052,.38)*mix(r,.94,.681));
   if(dry)inside.lerp(new T.Color(0xf0bc72),mix(patches*.17+1-r,.034,.372));
   else if(bone)inside.lerp(new T.Color(0xffeac8),mix(Math.hypot((x+.038)/.535,(y-.014)/.235)+.046*folds,1.05,.72));
   if(inside.b<.297||!bone)inside.multiplyScalar(1+folds*(bud?.098:.067)-.31*bump((r-.787)/.102,0));
   return col.lerp(inside,mix(r,1.009,.875));
 }
 function surface(parent,cols,rows,point){
   const count=(cols+1)*(rows+1),vertices=new Float32Array(count*3),rgb=new Uint8ClampedArray(count*3),colors=new Float32Array(count*3),indices=[];
   for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=cols;i++,k++){
    const [x,y,z,c]=point(i/cols,j/rows,i,j);
    vertices.set([x,y,z],k*3);
    c.toArray(colors,3*k);
    c.clone().convertLinearToSRGB().multiplyScalar(255).toArray(rgb,3*k);
    if(i&&j)indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(vertices,3));
   g.setAttribute('color',new T.BufferAttribute(colors,3));
   g.userData.rgb=rgb;g.setIndex(indices);g.computeVertexNormals();
   return mesh(parent,g,paint,0,0,0)
 }
 const contour=(u,v)=>{
   const y=v*2.08-1.04;
   const x=(u-.5)*(3.92-.29*Math.pow(2*v-1,8));
   const [a,r]=angles(x,y);
   return [x,y,height(x,y,r),shade(x,y,r,a)]
 };
 const bottom=group(bed),top=group(bed),face=group(bed);
 surface(bottom,108,32,(u,v)=>contour(u,.5*v));
 surface(top,108,32,(u,v)=>contour(u,.5+.5*v));
 // Coupe médiane. Les bandes profondes s'effacent là où le tissu a disparu.
 const layers=[[.035,skin],[.15,0xf2a795],[.45,0xffcb70],[.584,0xbf5554],[.878,0xffecd4]];
 layers.forEach(([lower,c],i)=>{
   const upper=i?layers[i-1][0]:-.06;
   surface(face,108,6,(u,v)=>{
    const x=(u-.5)*3.92,y=0;
    const z=Math.min(height(x,0),base(x,0)-lower+(lower-upper)*v);
    const wav=i===2?.1*Math.cos(x*29+Math.sin(v*4)):i===3?.123*Math.sin(64*x-4*v):0;
    const color=new T.Color(c).multiplyScalar(.924+wav-.055*Math.cos(x*34));
    return [x,y,z,color]
   });
 });
 const focus=group(p,0,0,.118);focus.name='contact';
 const bumps=(parent,x,y,col,rx,ry,z,dz)=>{
  const o=ball(parent,col,x,y,z,rx,ry,dz);
  o.rotation.z=.27*Math.sin(x*13+y);
  return o
 };
 const particles=group(bed),fluid=group(bed);
 // Champ déplié à côté de la zone à soigner. Son emplacement reste le
 // même pour le geste tactile et son équivalent au clavier.
 let field;
 function cleanField(visible){
   if(!visible){if(field)field.visible=false;return}
   if(!field){
     field=group(p,-1.376,-.032,.269);
     box(field,0x6799ae,0,0,-.008,1.04,1.65,.066,.059);
     box(field,0xbbe8ef,0,0,.027,.985,1.595,.034,.033);
     box(field,0xf7fbf9,0,0,.043,.903,1.451,.021,.022);
     for(const i of [-1,1])box(field,0x72aaaf,i*.396,0,.061,.011,1.412,.013);
     batch(field)
   }
   field.visible=true
 }
 // Le relief reste visible par rotation, même sans carte de texture.
 for(let i=0;i<(fat?49:bone?23:bud?72:dry?41:0);i++){
   const a=2.399*i,r=Math.sqrt((i+.5)/(fat?49:bone?23:bud?72:41))*.701;
   const x=w*r*Math.cos(a),y=h*r*Math.sin(a);
   if(bone&&Math.hypot(x/.617,y/.31)<1.02)continue;
   const z=height(x,y);
   const c=dry?(i%2?0xe8a452:0xf7cd85):fat?(i%4?0xe6a45e:0xf3bd74):i%3===0?0xc8434e:0xd55956;
   const size=dry?.083:fat?.067+.035*Math.sin(i*7):.044;
   if(fat&&Math.sin(x*10+y*7+.216)+Math.cos(y*8)<-.49)continue;
   bumps(particles,x,y,c,size,dry?.03:size*.82,z+.003,size*(fat?.279:.51));
 }
 if(bone)bumps(particles,-.039,.02,0xffebce,.431,.184,height(0,0)-.034,.058);
 for(let i=0;i<flow;i++){
   const a=i*2.31+.8,r=bone?.607:Math.sqrt((i+.5)/flow)*.73;
   const x=w*r*Math.cos(a),y=h*r*Math.sin(a);
   const z=height(x,y),size=.023+flow*.0014+.012*Math.sin(a);
   bumps(fluid,x,y,i%3===0&&fat?0xa82d3e:0xeda953,size*1.35,size,z+.027,size*.59);
   bumps(fluid,x-.008,y+.009,0xfff0cb,size*.43,size*.21,z+.026+size*.59,.004);
 }
 if(hot)for(let i=0;i<26;i++){
   const a=i*Math.PI/13,x=1.156*Math.cos(a),y=.679*Math.sin(a);
   box(particles,0x552f5a,x,y,height(x,y)+.012,.133,.024,.016,.005).rotation.z=a+Math.PI/2
 }
 for(let i=0;i<47;i++){
   const x=Math.sin(3.82*i+.419)*1.75,y=.899*Math.cos(4.391*i);
   if(angles(x,y)[1]<1.35)continue;
   const r=.009+(i%7)*.0027;
   bumps(particles,x,y,tint.clone().multiplyScalar(i%2?.72:.825).getHex(),r*1.3,r,height(x,y),.0025)
 }
 batch(particles);batch(fluid);
 const materials=new Map();
 function product(kind){
   if(materials.has(kind))return materials.get(kind);
   const g=group(bed);
   let z=.306,thread=null;
   const size=clamp(w*2.29,.94,2.52);
   if(kind==='measure'){
     box(g,0xfff6df,0,0,0,2.973,.281,.032,.016);
     box(g,0x72aeaf,0,-.132,.019,2.931,.014,.006);
     for(let j=0;j<=25;j++){
       const x=-1.047+.1047*j;
       const major=j%5===0;
       box(g,0x173f56,x,.11-(major?.052:.025),.018,.012,major?.098:.051,.007);
       if(major)text?.(g,String(j/5),'#fff6df',x,-.052,.024,.113,.113,'#153146')
     }
     text?.(g,'cm','#fff6df',-1.309,-.009,.024,.24,.13,'#153146');
     z=.253;
   }else if(kind==='prepare'){
     // Présenter la mèche sur le champ avant la décision de comblement.
     box(g,0xfaedda,0,0,0,1.12,1.37,.047,.044);
     box(g,0xfffcf4,0,0,.026,1.04,1.29,.041,.039);
     for(const i of [-1,0,1]){
       pipe(g,0xecd2a2,[[-.38,i*.28+.034,.091],[-.273,i*.28,.104],[.076,i*.28,.103],[.32,i*.28-.036,.1]],.108);
       pipe(g,0xfff0ce,[[-.38,i*.28+.034,.201],[-.273,i*.28,.217],[.076,i*.28,.217],[.32,i*.28-.036,.215]],.019);
     }
     for(const i of [-1,1])pipe(g,0xecd2a2,[[.25*i,-.063*i,.11],[.38*i,.029*i,.11],[.32*i,.214*i,.11],[.237*i,.259*i,.11]],.099);
     g.scale.set(.74,.82,.86);
     z=.384;
   }else if(kind==='alginate'||kind==='cmc'){
     const a=kind==='alginate';
     const points=Array.from({length:42},(_,i)=>{
      const t=i/41,b=t*12.566+.372,r=.147+t*.587;
      return [w*r*Math.cos(b),h*r*Math.sin(b),.227-depth+.096+t*(depth-.075)]
     });
     // Une seule mèche continue. Le bout est laissé accessible, sans
     // représenter un tassement ni un remplissage à l'aveugle.
     points.push([.822*w,.131,.272],[.866*w,-.087,.317],[.946*w,-.197,.34]);
     const strand=pipe(g,a?0xf3d79a:0xd9f4fc,points,w*.108);
     const stripe=pipe(g,a?0xb99564:0x87b6d2,points.map(([x,y,z])=>[x,y,z+w*.106]),.012);
     const zero=new T.Vector3(),v=new T.Vector3();
     const path=strand.geometry?.parameters.path;
     thread=function(portion){
       for(const strip of [strand,stripe]){
         if(!strip.geometry)continue;
         const geo=strip.geometry,{tubularSegments,radialSegments}=geo.parameters;
         geo.setDrawRange(0,Math.floor(tubularSegments*portion)*radialSegments*6)
       }
       if(!path)return zero;
       return path.getPointAt(portion,v)
     };
     z=0;
   }else if(kind==='gel'){
     for(let i=-1;i<=1;i++)bumps(g,.309*i,.086*i,0x79d5e0,.259,.26,0,.069);
     for(const i of [-1,1])bumps(g,.26*i,.073*i+.126,0xeafdfa,.067,.028,.052,.009);
     z=.097;
   }else if(kind==='interface'){
     const r=bone?.633:w*.94;
     for(let j=-4;j<=4;j++){
       const t=j*.196,k=Math.sqrt(1-t*t);
       pipe(g,0xffe3af,[[-r*k,r*t*.563,0],[0,r*t*.563,-.011],[r*k,r*t*.563,0]],.017);
       pipe(g,0xfff9dd,[[r*t,-r*k*.563,.005],[r*t,0,-.013],[r*t,r*k*.563,.005]],.014);
     }
     z=.224-depth+(bone?.112:.042);
   }else if(kind==='barrier'){
     for(let i=-1;i<=1;i+=2)for(let j=0;j<4;j++){
       const a=i*(1.044+j*.102);
       pipe(g,j%2?0xfdf6e5:0xede8d6,[[-.033*i+a,-.31,.229],[a,-.138,.233],[a+.09*i,.132,.231],[a+.016*i,.255,.222]],.041)
     }z=0;
   }else if(kind==='phone'){
     telephone(g);g.scale.setScalar(1.42);g.position.x=1.181;z=.4;
   }else{
     const soaked=kind==='soaked'||kind==='edge';
     textile(g,kind==='colloid'?'colloid':kind==='foam'?'foam':'gauze',size);
     g.scale.y=.886;
     if(soaked){
      for(const [x,y,r] of [[.23,.114,.44],[.562,.04,.32],[.763,-.036,.218],[.937,-.051,.18],[1.12,-.06,.137]])
        bumps(g,x,y,0xd3a05d,r,r*.79,.083,.012)
     }
     z=.366
   }
   if(!thread)batch(g);
   const item={g,z,size,scale:g.scale.clone(),thread};
   g.position.z=z;materials.set(kind,item);return item;
 }
 return (f,action,opt={})=>{
   const {cut,base,cover,remove}=opt;
   const section=!!cut;
   bottom.visible=particles.visible=fluid.visible=!section;face.visible=section;
   cleanField(!section&&(opt.aim==='field'||action==='prepare'));
   if(action==='rinse')fluid.scale.set(1,1,1-mix(f,.275,.775));
   else fluid.scale.set(1,1,1);
   if(action==='rinse'&&f>.74)fluid.visible=false;
   bed.rotation.x=section?-1.198:0;
   bed.position.y=section?.021:0;
   for(const item of materials.values())item.g.visible=false;
   const show=(id,t,off=false)=>{
     if(!id||t<=.005||section||['adjust','remove','none'].includes(id))return;
     const {g,z,size,scale,thread}=product(id);
     if(thread){
       g.visible=true;g.rotation.set(0,0,0);g.position.set(0,0,0);
       thread(off?1:t);return;
     }
     const small=off?1:.844+.156*t;
     g.visible=true;g.rotation.z=-.048+(1-t)*.36;
     g.scale.copy(scale).multiplyScalar(small);
     g.position.z=z+1.024*(1-t);
     g.position.x=id==='prepare'?-1.376+(1-t)*2.519:id==='phone'?1.181:(off?2.45*(1-t):1.143*(1-t));
     g.position.y=off?.5*(1-t):-.068*(1-t);
     if(!off){
       g.position.z=z+(1.14-z)*(1-t);
       g.rotation.z=-.048-(1-t)*.228;
       if(id==='prepare')g.position.y=-.032+.312*Math.sin(t*Math.PI);
       if(id==='absorb'||id==='foam'||id==='colloid'){
          const u=mix(t,.05,.79),a=.798/size;
          g.scale.set(1-(1-a)*(1-u),.886*(1-(1-a)*(1-u)),1);
       }
     }
     if(id==='measure'){g.position.y=-.792-(1-t)*1.512;g.position.x=0;g.rotation.z=0}
     if(id==='edge'){g.position.x=1.357+(1-t)*.856;g.position.y=-.166;g.scale.set(.46,.485,1);g.rotation.z=-.28}
     if(id==='barrier'&&!off){
        g.position.set(0,0,z);g.scale.copy(scale);g.rotation.z=0;
        g.scale.y=.035+.965*t;g.position.y=-.298*(1-t);
     }
   };
   if(cover)show(cover,1,true);
   else if(remove||action==='remove'){
     const old=remove||base;
     show(old,1-mix(f,.19,.903),true);
     if(old&&f<.99&&!section)hands?.wound(product(old).g,old,f,true,w)
   }else{
     if(subject==='deepClean'&&['cmc','alginate'].includes(base))show('interface',1,true);
     show(base,1,true);
     if(action==='rinse'&&!section)hands?.pour(f);
     else if(action){
       const step=product(action);
       const progress=opt.secondary?Math.min(1,f/.621):f;
       const t=step.thread?mix(progress,.185,.759):mix(progress,0,.674);
       show(action,t);
       if(progress<1&&!section)hands?.wound(step.g,action,progress,false,w,step.thread?.(t));
       if(opt.secondary&&f>.621&&!section){
          const next=(f-.621)/.379;
          show('absorb',mix(next,0,.674));
          if(next<1)hands?.wound(product('absorb').g,'absorb',next,false,w)
       }
     }
   }
 };
}
