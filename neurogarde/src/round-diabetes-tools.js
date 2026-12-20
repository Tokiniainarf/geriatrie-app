import {smooth,clamp} from './round-worktop.js';
const {sin,cos,PI}=Math;
function pens({deck,deps,hands,counter,mat,vec,look,label,ink}){
 const {group,cyl,ball,shade,box,batch}=deps;
 counter();mat(0xe4f0e2,0x358889);
 const kit=[-1,1].map((s,i)=>{
  const core=group(deck,0,.175,s*.262);
  const pen=group(core);
  const end=i?0x4a6395:0x147f7a;
  // Deux produits fictivement rangés ensemble, capuchons toujours fermés.
  const barrel=(c,x,w,r)=>{
   const a=cyl(pen,c,x,0,0,r,w);
   a.rotation.z=-PI/2;return a
  };
  barrel(0xfaf8ee,.092,1.08,.111);
  barrel(ink,-.591,.54,.127);
  barrel(ink,-.866,.056,.117);
  ball(pen,ink,-.889,0,0,.027,.111,.111);
  barrel(end,-.333,.046,.128);
  barrel(0xb3c6d6,-.294,.047,.112);
  barrel(ink,.677,.24,.118);
  barrel(end,.831,.079,.102);
  barrel(0xdce9ef,.882,.042,.083);
  for(let n=0;n<21;n++){
   const a=n*PI*2/21;
   box(pen,0x44637b,.677,.117*cos(a),.117*sin(a),.17,.007,.012,.002).rotation.x=a
  }
  box(pen,0xbbd8e6,-.602,.148,0,.468,.026,.057,.012);
  box(pen,0xaec7d4,-.819,.127,0,.05,.058,.06,.016);
  box(pen,end,.079,.108,0,.73,.021,.206,.009);
  label(pen,.079,.121,0,.713,.201,i?'Glargine':'Asparte','#fff',i?'#405787':'#146859');
  box(pen,ink,.489,.109,0,.129,.027,.145,.012);
  label(pen,.49,.125,0,.106,.106,'0');
  // Sur le côté du cylindre, la concentration reste lisible après la rotation.
  label(pen,.069,.018,.116,.675,.18,'100 unités/mL','#163655','#fffdf7',-.06);
  const contact=shade(deck,0,.055,s*.264,2.184,.412,.53);
  batch(pen);return {pen,core,contact,s}
 });
 return function(camera,t){
  const read=smooth((t-.771)/1.392);
  look(camera,0,.233,-.03,1.983-.435*read,2.329-.095*read,.242*(1-read),.789+.118*read);
  for(const [i,{core,pen,contact,s}] of kit.entries()){
   const reach=smooth((t-.491*i)/.544);
   const roll=smooth((t-.421-.556*i)/.892);
   const finish=smooth((t-2.441-i*.291)/.535);
   const hand=i?hands.left:hands.right;
   const enter=1-reach+finish;
   const lift=sin(PI*roll);
   core.position.set(-s*enter*.071,.205+.108*lift,-.012+s*(.303+.069*read));
   core.rotation.y=.118*s*(1-read);
   pen.rotation.x=1.47*(1-roll)-.307*roll;
   contact.material.opacity=.487-.283*lift;
   if(enter>.965){hand.hide();continue}
   hand.place(core.localToWorld(vec(-s*(.709+.532*enter),.094-.205*enter,.056+.389*enter)),
    {angle:-s*1.17,size:.363,grip:.921-.356*enter,point:.367,roll:-s*(.457+.776*roll),tilt:-.39,camera:camera.quaternion})
  }
 }
}
function nasal({deck,deps,hands,counter,mat,vec,look,label,ink}){
 const {group,cyl,shade,box,batch,ball}=deps;
 counter();mat(0xe8f1f0,0x295a78);
 const tube=group(deck,-.492,.063,.112);
 const pack=group(tube);
 cyl(pack,0xedd240,0,0,0,.204,1.18);
 cyl(pack,0xfaf9ee,0,.051,0,.208,.641);
 cyl(pack,0x315379,0,.513,0,.212,.226);
 for(let i=0;i<18;i++){
  const a=i/18*2*PI;
  cyl(pack,0x6a8a9e,.209*sin(a),.507,.209*cos(a),.008,.173)
 }
 label(pack,0,.047,.215,.35,.204,'Secours','#163659','#fffefa',0);
 label(pack,0,-.139,.214,.349,.144,'Fermé','#163659','#fffefa',0);
 pack.rotation.x=-PI/2;pack.position.y=.211;batch(tube);
 shade(deck,-.477,.059,.067,.696,1.574,.53);
 const model=group(deck);
 cyl(model,0xfffcf4,0,.006,0,.117,.422);
 cyl(model,0xfffcf4,0,.246,0,.078,.147,.117);
 cyl(model,0xfbf8e6,0,.394,0,.054,.21,.076);
 cyl(model,0xedece1,0,.504,0,.03,.044,.054);
 ball(model,0x364755,0,.525,0,.02,.006,.02);
 cyl(model,0xf4c534,0,-.093,0,.137,.129);
 box(model,0xecc52f,0,-.122,0,.534,.068,.254,.033);
 cyl(model,0xe7ede9,0,-.224,0,.109,.177);
 cyl(model,0x147754,0,-.304,0,.111,.048);
 cyl(model,0xfffbea,0,-.373,0,.099,.085);
 cyl(model,0xfffbea,0,-.419,0,.159,.05);
 label(model,0,.067,.124,.207,.142,'Démo','#163655','#fbf7f2',0);
 batch(model);
 const shadow=shade(deck,.35,.057,0,.591,1.464,.633);
 const {right,left}=hands;
 return function(camera,t){
  const move=smooth(t/1.211),release=smooth((t-2.716)/.489);
  const guide=smooth((t-.91)/.462),to=smooth((t-1.865)/.618);
  const off=1-guide+release;
  look(camera,.057*move,.215+.28*move,0,1.964-.323*move,2.247-.491*move,.186*(1-move),.981-.236*move);
  model.position.set(.366-.064*move,.207+.512*move,.049);
  model.rotation.set(-1.487+.721*move,-.079+.132*move,-.367+.318*move);
  right.place(model.localToWorld(vec(.168,-.128,0)),{size:.422,angle:1.04,tilt:-.46,grip:.915,point:.443,roll:.716,camera:camera.quaternion});
  // Le doigt indique l’embout puis la bague. Aucune pression sur le piston.
  if(off>.982)left.hide();
  else left.place(model.localToWorld(vec(-.116-.062*to-.718*off,.419-.728*to-.211*off,.071+.132*off)),
    {size:.371,angle:-.998-.338*to,tilt:-.452,roll:-.293,grip:.03,point:1,anchor:'index',camera:camera.quaternion});
  shadow.material.opacity=.475-.314*move
 }
}

// Chaussure droite à ouverture large. La languette se relève à partir
// de l’avant, sans traverser la semelle. La main reste hors de la chaussure.
function inspectShoe({deck,deps,hands,counter,vec,look}){
 const {T,box,pipe,group,ball,batch,shade}=deps;
 counter(0xdbaa76);
 const shoe=group(deck,.016,.027,0);
 const edge=0x203445,outer=0x37657a,lining=0x608398,laces=0x3e97a2,white=0xe6eee9;
 // Largeur, déport et hauteur le long de la forme.
 const rows=[
  [-1.056,.011,-.078,.224],[-1.017,.157,-.064,.294],[-.918,.288,-.029,.338],
  [-.799,.356,.008,.359],[-.653,.393,.02,.375],[-.472,.398,.024,.404],
  [-.303,.378,.02,.459],[-.15,.346,.037,.511],[.011,.32,.053,.545],
  [.164,.291,.051,.562],[.314,.286,.043,.517],[.498,.307,.029,.524],
  [.717,.303,.016,.571],[.866,.273,.023,.585],[.972,.177,.019,.593],[1.028,.025,.02,.569]
 ];
 function strip(parent,color,a,b,n,grid){
  const vertices=[],faces=[];
  for(let j=a;j<=b;j++){
   for(let i=0;i<=n;i++){
    const [x,y,z]=grid(rows[j],i/n,j);vertices.push(x,y,z);
    if(i&&j>a){
     const u=(j-a)*(n+1)+i;
     faces.push(u-n-2,u-1,u,u-n-2,u,u-n-1)
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(faces);geo.computeVertexNormals();
  // Doublure et extérieur sont tous deux visibles lors du passage en plongée.
  const material=new T.MeshLambertMaterial({color,side:T.DoubleSide});
  const part=new T.Mesh(geo,material);parent.add(part);
  part.receiveShadow=part.castShadow=true;
  return part
 }
 function shape(parent,color,y,k,h){
  strip(parent,color,0,15,12,([z,r,x],u)=>[x+r*k*(2*u-1),y+h,z]);
  for(const s of [-1,1])strip(parent,color,0,15,4,([z,r,x],u)=>[x+s*r*(k+.019*sin(u*PI)),y+h*u,z]);
 }
 shape(shoe,edge,0,.996,.087);shape(shoe,white,.084,1,.083);
 for(let i=0;i<13;i++){
  const [z,r,x]=rows[i+1];
  box(shoe,edge,x,-.01,z,1.94*r,.032,.069,.015);
 }
 // Le bord de l’orthèse se replie physiquement. En soulevant sa lèvre, on
 // découvre sa face inférieure, la tranche en mousse et la doublure sombre.
 strip(shoe,0x44404a,0,15,12,([z,r,x],u)=>[x+r*.906*(2*u-1),.18,z]);
 const curl=z=>Math.exp(-20.3*(z+.305)**2);
 const rolled=([z,r,x],u,l=0)=>{
   const a=curl(z);
   const v=clamp((u-.704)/.296);
   const phi=v*2.85;
   const a0=(1-a)*.897;
   const lateral=x+r*((2*u-1)*a0+a*(u<.704?.914*(2*u-1):.373+.34*sin(phi)));
   const y=.197+.008*(2*u-1)**2+.086*a*(1-cos(phi));
   return [lateral-l*a*sin(phi),y+l*(1-a+a*cos(phi)),z]
 };
 strip(shoe,0xf2bc68,0,15,45,(row,u)=>rolled(row,u));
 strip(shoe,0x92501d,3,9,16,(row,u)=>rolled(row,.699+.301*u,-.011));
 strip(shoe,0xf9dfaa,3,9,3,(row,u)=>rolled(row,1,-.011*u));
 const hem=rows.slice(3,10).map(row=>rolled(row,.995,-.006));
 pipe(shoe,0xf5c976,hem,.008);
 for(let s of [-1,1]){
  const rim=([z,r,x,h])=>[x+s*(r*.899-.016),h,z];
  strip(shoe,outer,0,15,6,([z,r,x,h],u)=>[x+s*(r*(.981-.104*u)+.012*sin(u*PI)),.161+u*(h-.161),z]);
  strip(shoe,lining,0,15,6,([z,r,x,h],u)=>[x+s*(r*.855-.042*(1-u)),.181+u*(h-.181),z]);
  pipe(shoe,edge,rows.map(rim),.03);
  pipe(shoe,0x8db1bf,rows.map(([z,r,x])=>[x+1.013*r*s,.213,z]),.008);
  pipe(shoe,laces,rows.slice(5,13).map(([z,r,x,h],i)=>[x+s*(.962*r+.018),.254+.119*sin(i*.61)**2,z]),.031);
  for(let j=7;j<13;j++){
   const [z,r,x,h]=rows[j];
   box(shoe,0x7394a1,x+(.962*r+.008)*s,h-.083,z,.013,.012,.044,.004)
  }
 }
 strip(shoe,outer,0,4,18,([z,r,x,h],u)=>[x+.884*r*(2*u-1),h+.049*sin(PI*u),z]);
 strip(shoe,lining,13,15,15,([z,r,x,h],u)=>[x+.852*r*(2*u-1),h-.136*(1-sin(PI*u)),z]);
 const cap=rows.slice(0,5);
 for(let i=-2;i<3;i++)for(let j of [2,3]){
  const [z,r,x,h]=cap[j];
  ball(shoe,edge,x+.088*i,h+.049*cos(.354*i),z,.012,.008,.012)
 }
 pipe(shoe,0x91b4c3,[[-.306,.375,-.667],[-.161,.424,-.667],[.02,.437,-.667],[.182,.423,-.667],[.344,.375,-.667]],.009);
 // Repères contrastés de la semelle, à distance du gravillon.
 for(let i=0;i<4;i++)box(shoe,0xdfa457,.024,.193,.447+i*.05,.232,.006,.009,.002);
 const stone=group(shoe,-.08,.232,-.344);
 const rock=new T.Mesh(new T.DodecahedronGeometry(.076,0),new T.MeshLambertMaterial({color:0x5e493f,flatShading:true}));
 rock.scale.set(.786,.638,1.093);rock.rotation.set(.432,.588,.074);
 rock.castShadow=rock.receiveShadow=true;stone.add(rock);
 shade(shoe,-.075,.199,-.337,.279,.267,.75);

 const flap=group(shoe,.019,.409,-.669);
 const leather=group(flap);
 box(leather,0x618994,0,.026,.477,.588,.059,1.002,.029);
 box(leather,0x3a6a7d,0,.064,.496,.534,.029,.889,.014);
 for(let s of [-1,1]){
  pipe(leather,0x9ec3c7,[[.236*s,.08,0],[.236*s,.08,.54],[.236*s,.08,.911]],.009)
 }
 box(leather,0x224357,0,.094,.854,.243,.023,.125,.011);
 for(let i=-1;i<2;i++)box(leather,0xffd692,.041*i,.108,.858,.022,.013,.06,.005).rotation.y=-.197;
 const latch=group(shoe,-.275,.607,-.014);
 // Fermeture, passant et talon fermé.
 for(const s of [-1,1]){
  const x=s<0?-.275:.316;
  box(shoe,edge,x,.48,0,.052,.247,.202,.022);
  box(shoe,laces,x+.017*s,.49,0,.038,.192,.175,.017);
  box(shoe,0x94b2c3,x,.605,0,.053,.058,.211,.024)
 }
 box(shoe,edge,.021,.294,1.015,.081,.59,.049,.024);
 box(shoe,white,.021,.133,1.041,.068,.081,.041,.018);
 box(shoe,edge,-.081,.115,-1.042,.059,.172,.037,.018);
 pipe(shoe,edge,[[-.073,.569,1.011],[.021,.577,1.031],[.127,.543,1.006]],.039);
 for(let i=0;i<8;i++){
  const t=-.962+i*.099;
  box(leather,0xc0e2e8,.248,.082,t+1.052,.008,.006,.062);
  box(leather,0xc0e2e8,-.248,.082,t+1.052,.008,.006,.062)
 }
 box(latch,edge,.314,0,0,.682,.041,.19,.021);
 box(latch,laces,.314,.021,0,.64,.029,.171,.014);
 box(latch,white,.549,.039,0,.103,.015,.117,.007);
 box(latch,edge,.549,.049,0,.069,.01,.062,.005);
 // Les parties en double face conservent leurs matériaux.
 batch(leather);batch(latch);
 const shadow=shade(deck,.026,.007,0,1.497,3.261,.591);
 const offset=new T.Vector3();
 const {right,left}=hands;
 return function(camera,t){
  const open=smooth((t-.264)/.837);
  const raise=smooth((t-1.105)/1.17);
  const view=smooth((t-1.973)/1.044);
  const away=smooth((t-1.094)/.616);
  const hold=smooth((t-.62)/.651);
  const arrive=smooth(t/.406);
  const tilt=smooth((t-.635)/.853)-smooth((t-2.23)/.758);
  shoe.rotation.y=-.415*(1-view)-.022;
  shadow.rotation.z=shoe.rotation.y;
  latch.rotation.z=open*3.13;
  flap.rotation.x=-.174-2.117*raise;
  const off=(1-arrive)+away;
  look(camera,.029,.32+.219*tilt-.032*view,-.042-.281*view-.153*tilt,2.891-1.673*view,2.253-1.061*view,-.197-.176*tilt-.296*view,.829-.174*tilt+.416*view);
  if(off>.97)left.hide();
  else left.place(latch.localToWorld(vec(.597,.021,.015)).add(vecOffset(-.621*off,.143*off,.53*off)),
    {angle:-1.113,tilt:-.443,roll:-.634,point:.376,grip:.913-.4*off,size:.318,camera:camera.quaternion});
  if(hold<.02)right.hide();
  else right.place(leather.localToWorld(vec(.188,.074,.891)).add(vecOffset(.908*(1-hold),.13*(1-hold),.337*(1-hold))),
    {angle:1.04+raise*.495,grip:.871,point:.433,tilt:-.412,roll:.793,size:.35,camera:camera.quaternion})
 }
 function vecOffset(x,y,z){return offset.set(x,y,z)}
}
export const diabetesTools={stylos:pens,glucagon:nasal,semelle:inspectShoe};
