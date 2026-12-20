// Géométries d'origine. Les coupes elliptiques permettent d'ajuster séparément
// le front, les pommettes et le menton. Même maillage au lit, au sol et debout.
export function createSculptor({T,geo,mesh,group,ball,pipe,ring,compact}){
 const {sin,cos,PI:pi}=Math,white=0xfffaf4;
 const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex();
 // Anneaux soudés pour éviter une couture de normales au milieu du visage.
 function shell(parent,key,color,sides,rows,point){
  const g=geo('profile/'+key,()=>{
   const p=[],indices=[];
   for(let j=0;j<=rows;j++)for(let i=0;i<sides;i++){
    p.push(...point(j,i*2*pi/sides,i));
    const a=j*sides+i,b=j*sides+(i+1)%sides;
    if(j)indices.push(a-sides,b-sides,a,a,b-sides,b);
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geometry.setIndex(indices);geometry.computeVertexNormals();
   return geometry;
  });
  return mesh(parent,g,color,0,0,0);
 }
 function shape(parent,key,color,rows,segments=20,modifier){
  return shell(parent,key,color,segments,rows.length-1,(j,a)=>{
   const [y,w,d,z=0]=rows[j],x=w*sin(a),f=z+d*cos(a);
   return modifier?modifier(x,y,f,a):[x,y,f];
  });
 }
 // Hairline follows the temples to the nape. Soft, swept ridges replace the
 // intersecting round locks; both sides of the head can be examined up close.
 function haircut(face,hair,style){
  const dark=blend(hair,0x211c31,.23),light=blend(hair,white,.16);
  const female=style!=='crop',bob=style==='bob';
  const levels=compact?13:18,segments=compact?48:64;
  function point(t,a){
   const f=cos(a),edge=-.18+.54*f+.090*sin(2*a+.41)*Math.max(0,f)**4+(female?0:.152*f*f);
   const phi=Math.asin(Math.max(-.86,Math.min(.86,(edge-.052)/.718)));
   const u=phi+(pi/2-phi)*t;
   const wave=.011*cos(14*(a+t*.86))+.008*sin(6*(a+.77*t));
   const width=(.535+wave+(bob?.026:0))*cos(u);
   return [sin(a)*width-.045*Math.sin(pi*t),.052+.718*sin(u),-.053+(.571+wave)*cos(u)*cos(a)];
  }
  shell(face,'hair/'+style,hair,segments,levels,(j,a)=>point(j/levels,a));
  // A soft edge covers the temples, including the back of the ear.
  for(const side of [-1,1]){
   const t=ball(face,hair,side*.463,.151,.064,bob?.09:.062,bob?.321:.231,.129);
   t.rotation.x=.25;t.rotation.z=side*-.125;
   if(bob){
    const l=ball(face,dark,side*.401,-.068,-.236,.118,.414,.234);
    l.rotation.z=side*.16;
   }
  }
  const ridge=(points,r,c)=>pipe(face,c,points,r);
  for(let i=0;i<(female?10:7);i++){
   const a=i*2*pi/(female?10:7)+.21;
   ridge(Array.from({length:6},(_,k)=>point(.023+k*.127,a-(.023+k*.127)*.86)),.006,i%2?light:dark);
  }
  if(female){
   // Locks rise from a side part, then taper back towards the ear.
   for(const side of [-1,1]){
    const lock=group(face,0,0,0);
    const pts=side===-1?[[.122,.49,.371],[.018,.477,.418],[-.186,.407,.415],[-.369,.322,.292],[-.469,.198,.14]]:
     [[.067,.47,.384],[.191,.469,.388],[.341,.404,.337],[.43,.321,.24],[.49,.192,.117]];
    const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)));
    shell(lock,'sweep/'+side,hair,12,24,(j,a)=>{
     const t=j/24,p=curve.getPoint(t),axis=curve.getTangent(t);
     const outward=new T.Vector3(p.x*.9,p.y*.65,p.z).normalize();
     const sideDir=axis.clone().cross(outward).normalize();
     const normal=sideDir.clone().cross(axis).normalize();
     const r=.017+.094*sin(pi*t)**.72;
     return p.addScaledVector(sideDir,r*sin(a)).addScaledVector(normal,r*.66*cos(a)).toArray();
    });
    const trace=Array.from({length:11},(_,n)=>{
     const t=.1+.081*n,v=curve.getPoint(t),h=.012+.061*sin(pi*t)**.72;
     return v.clone().addScaledVector(new T.Vector3(v.x*.9,v.y*.65,v.z).normalize(),h).toArray();
    });
    ridge(trace,.0055,light);
   }
   if(!bob){
    const bun=group(face,-.049,.366,-.448);
    const b=ball(bun,dark,0,0,0,.298,.25,.246);b.rotation.z=-.29;
    for(let i=-1;i<=1;i++)ring(bun,hair,0,.02,i*.064,.214-.011*i*i,.036).rotation.z=i*.22;
   }
  }
 }
 function portrait(face,{skin,hair,woman=true,specs=false,variant=0,older=true}){
  const rim=0x392937,rose=blend(skin,0xdf594c,.235),shadow=blend(skin,0x753831,.34);
  const brows=[],eyelids=[],irises=[],pupils=[],lights=[],lips=[],spots=[];
  const brow=blend(hair,0x332333,.74);
  const faceProfile=[
   [-.643,.014,.024,.15],[-.617,.12,.171,.128],[-.564,.218,.268,.086],
   [-.49,.312,.345,.056],[-.39,.389,.395,.035],[-.29,.43,.428,.02],
   [-.18,.462,.454,.004],[-.077,.476,.464,-.006],[.024,.473,.468,-.022],
   [.109,.468,.474,-.018],[.197,.473,.476,-.014],[.31,.45,.456,-.019],
   [.43,.404,.397,-.03],[.54,.316,.311,-.028],[.611,.204,.186,-.017],[.645,.015,.017,-.022]
  ];
  // En gros plan, les reliefs du nez font partie du même maillage que les joues.
  // Les sommets supplémentaires sont concentrés autour de l’arête et de la pointe.
  const contour=[];
  for(let i=0;i<faceProfile.length;i++){
   const row=faceProfile[i],next=faceProfile[i+1];
   contour.push(row);
   if(row[0]<-.29||row[0]>.11)continue;
   for(let j=1;j<5;j++)contour.push(row.map((v,k)=>v+(next[k]-v)*j/5));
  }
  const cut=variant%3;
  shell(face,'head/'+cut,skin,compact?56:72,contour.length-1,(j,angle)=>{
   const [y,w,d,z0]=contour[j],a=angle-.58*sin(angle);
   const jaw=Math.max(0,-y-.18);
   const x=w*sin(a)*(1+(cut-1)*.142*jaw),z=z0+d*cos(a);
   const forward=Math.max(0,cos(a)),u=Math.abs(x);
   const cheek=.036*Math.exp(-((u-.24)**2/.018+(y+.158)**2/.012));
   const bridge=.060*Math.exp(-(x*x/.0031+(y+.066)**2/.025));
   const tip=(.078+.006*cut)*Math.exp(-(x*x/.0036+(y+.164)**2/.0022));
   const wing=.045*Math.exp(-((u-.062)**2/.0014+(y+.187)**2/.001));
   const mouth=.011*Math.exp(-(x*x/.021+(y+.34)**2/.006));
   const brow=.018*Math.exp(-((y-.13)**2/.003));
   return [x,y,z+forward*(cheek+bridge+tip+wing+mouth+brow)];
  });
  haircut(face,hair,woman?(variant%4===0?'bob':'bun'):'crop');
  const end=woman?0xffdda0:shadow;
  const glasses=specs?group(face,0,0,0):null;
  for(const side of [-1,1]){
   ball(face,skin,.469*side,-.102,.003,.075,.132,.065);
   ball(face,rose,.486*side,-.099,.048,.042,.083,.024);
   if(woman){
    ball(face,end,.486*side,-.209,.027,.035,.038,.034);
    ball(face,white,.48*side,-.2,.056,.012);
   }
   const eye=group(face,side*.188,-.037,.42);
   eye.rotation.y=side*.318;
   const iris=group(eye,0,0,.033);
   // Upper and lower lid pivot together, including the iris and its highlights.
   ball(eye,white,0,0,0,.114,.091,.044);
   ball(iris,variant%3?0x44615d:0x684031,0,.002,0,.069,.081,.021);
   pupils.push(ball(iris,0x211929,0,0,.014,.052,.065,.016));
   lights.push(ball(eye,0xffef99,-side*.044,.024,.065,.021,.036,.009));
   ball(iris,white,-.018,.032,.031,.018);ball(iris,white,.028,-.026,.03,.008);
   pipe(eye,rim,[[-side*.106,.008,.008],[-side*.067,.066,.023],[side*.012,.086,.019],[side*.087,.056,.01],[side*.124,.024,-.004]],.011);
   pipe(eye,shadow,[[-side*.09,-.048,.013],[0,-.085,.009],[side*.088,-.049,.011]],.007);
   eyelids.push(eye);irises.push(iris);
   const arch=group(face,side*.191,.17,.429);arch.rotation.y=side*.388;
   pipe(arch,brow,[[-side*.09,-.004,.012],[-side*.033,.008,.017],[side*.038,.008,.014],[side*.107,-.024,-.008]],.014);
   for(const e of [-1,1])ball(arch,brow,side*(e<0?-.09:.107),e<0?-.004:-.024,e<0?.012:-.008,.014);
   brows.push(arch);
   if(older){
    pipe(face,shadow,[[side*.286,-.108,.392],[side*.331,-.085,.351],[side*.358,-.077,.314]],.0045);
    pipe(face,shadow,[[side*.115,-.248,.437],[side*.149,-.291,.431],[side*.18,-.358,.404]],.0048);
   }
   const blush=ball(face,rose,side*.309,-.181,.377,.067,.021,.006);blush.rotation.y=side*.78;
   const spot=ball(face,0xe64642,side*.247,-.225,.41,.035,.021,.015);spot.rotation.y=side*.58;spots.push(spot);
   if(specs){
    const gl=group(glasses,side*.203,-.038,.506);gl.rotation.y=side*.36;
    ring(gl,rim,0,0,0,.164,.014).scale.y=.885;
    ball(gl,0xf3b568,side*.166,.031,0,.021);
    pipe(glasses,rim,[[side*.353,.012,.46],[side*.456,.019,.255],[side*.491,.01,.036]],.011);
    pipe(gl,0x98b4c9,[[-.128,.051,.011],[-.109,.083,.013],[-.082,.107,.012]],.006);
   }
  }
  if(specs)pipe(glasses,rim,[[-.052,.008,.559],[0,.024,.571],[.052,.008,.559]],.012);
  for(const side of [-1,1]){
   const nostril=ball(face,shadow,side*.052,-.207,.486,.015,.007,.008);
   nostril.rotation.z=-side*.14;
  }
  if(!woman&&variant%3!==0)for(const side of [-1,1]){
   // Moustache en deux mèches effilées le long de la lèvre supérieure.
   const tuft=blend(hair,0x423349,.24);
   const hairpiece=shape(face,'moustache',tuft,[[0,.013,.012],[.035,.037,.026],[.073,.04,.031],[.122,.03,.021],[.157,.014,.011],[.173,.003,.004]],14);
   hairpiece.position.set(0,-.238,.484);hairpiece.rotation.set(-.264,0,-side*1.893,'ZXY');
  }
  const mouth=group(face,0,-.333,.461);mouth.rotation.x=.20;
  // L'arc de la bouche a neuf points de contrôle, partagés par les animations
  // des cas et des signes neurologiques. Une seule surface continue par personnage.
  for(let i=0;i<9;i++)lips.push({position:new T.Vector3((i-4)*.033,0,0)});
  const lipGeometry=new T.TubeGeometry(new T.CatmullRomCurve3(lips.map(a=>a.position)),24,.012,8,false);
  const lip=mesh(mouth,lipGeometry,0x783744,0,0,0);
  const vertices=lipGeometry.attributes.position;
  vertices.setUsage(T.DynamicDrawUsage);
  const prior=new Float64Array(9).fill(NaN);
  const rest=vertices.array.slice();
  function express(){
   if(lips.every((p,i)=>p.position.y===prior[i]))return;
   for(let j=0;j<9;j++)prior[j]=lips[j].position.y;
   for(let i=0;i<25;i++){
    const u=i/3,j=Math.min(7,Math.floor(u)),v=u-j,x=(u-4)*.033;
    const dy=lips[j].position.y*(1-v)+lips[j+1].position.y*v;
    const r=.38+.66*Math.sin(i*pi/24)**.48;
    for(let n=i*9;n<i*9+9;n++){
     vertices.setY(n,dy+r*rest[n*3+1]);
     vertices.setZ(n,r*rest[n*3+2]-1.45*x*x);
    }
   }
   vertices.needsUpdate=true;
  }
  express();
  const openLip=ball(mouth,0x592738,0,-.006,-.009,.095,.032,.016);
  return {eyelids,brows,irises,pupils,lights,spots,mouth,openLip,lips,express,glasses};
 }
 return {portrait,shape};
}
