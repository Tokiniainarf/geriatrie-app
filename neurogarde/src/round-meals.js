import {worktop,smooth,clamp} from './round-worktop.js';
const {PI,max,sin,cos}=Math;
export const mealViews=['cuillere','complement','gobelet','poids','glucose'];
// Le test de texture porte sur une portion témoin, jamais sur une gorgée
// que l’on ferait prendre à une personne dont la déglutition est incertaine.
function puree({deck,deps,hands,counter,mat,fabric,spoon,pottery,horizontal,vec,look}){
 const {group,ball,batch,shade,box,pipe}=deps;
 counter();mat(0xcbe5ee,0x498aa7);fabric(-1.045,.08,0xfffcf4);
 const dish=group(deck,-.089,.053,0);
 pottery(dish,0xfffcf0,[[0,0],[.34,0],[.444,.024],[.543,.098],[.551,.123],[.544,.13],[.498,.114],[.417,.047],[.315,.035],[0,.034]]);
 horizontal(dish,0x21507a,0,.126,0,.54,.007);
 horizontal(dish,0x488ca3,0,.12,0,.516,.004);
 shade(deck,-.069,.055,0,1.64,1.59,.48);
 const fork=group(deck,-.909,.144,.082);
 pipe(fork,0x829eaa,[[0,0,.397],[0,0,0],[0,.008,-.15]],.023);
 box(fork,0xabbdc9,0,.005,-.186,.104,.026,.102,.018);
 for(let i=0;i<4;i++)box(fork,0xabbdc9,(i-1.5)*.032,.011,-.286,.014,.024,.137,.007);
 batch(fork);batch(dish);
 const food=(color,watery)=>{
  const mound=group(deck);
  const a=pottery(mound,color,[[0,-.038],[.086,-.035],[.12,-.02],[.132,.004],[.131,.031],[.123,.042],[.083,.056],[.056,.071],[.022,.079],[0,.081]],32);
  const pos=a.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
   pos.setXYZ(i,x-.518*max(0,y),y+.031*x+.159*z+.004*sin(58*z)*cos(24*x),z+.083*x)
  }
  pos.needsUpdate=true;a.geometry.computeVertexNormals();
  a.scale.set(1.39,1,.978);
  const track=group(mound);
  for(let n=0;n<3;n++){
    const pts=[];
    for(let i=0;i<=14;i++){
     const x=(i-7)/7;
     pts.push([x*.107-.023,.079-.03*x*x-.009*n,.032*(n-1)+.014*x*x])
    }
    pipe(track,watery?0xf5c794:0xf9a347,pts,.008)
  }
  batch(mound);return mound
 };
 const utensil=spoon(deck),carrot=food(0xf39138,false),cream=food(0xf5c277,true);
 const trace=ball(utensil,0xf4a657,.063,-.028,.051,.041,.008,.024);
 const residue=ball(dish,0xe29d4f,-.062,.037,-.004,.303,.009,.221);
 const drip=group(deck);
 ball(drip,0xf8d595,0,0,0,.011,.036,.012);
 const dropShadow=shade(deck,0,.097,0,.66,.5,.5);
 const hand=hands.right;
 return function frame(camera,t,data){
  const sticky=data.sample==='sticky',mound=sticky?cream:carrot;
  const enter=smooth(t/.669),tilt=smooth((t-.805)/.948);
  const flick=sin(clamp((t-1.611)/.55)*PI*2)*.079;
  const fall=clamp((t-1.67)/.247),land=smooth((t-1.91)/.228);
  const back=sticky?0:smooth((t-2.116)/.794);
  carrot.visible=!sticky;cream.visible=residue.visible=sticky;
  look(camera,-.034,.383,.005,1.608-.276*enter,1.852-.215*enter,.164-.244*enter,.813-.328*enter+.21*back);
  const angle=(sticky?1.433:1.209)*tilt+flick-.938*back;
  const x=-.155-.13*(1-enter)+.298*back;
  const y=.53-.193*(1-enter)+.07*sin(PI*tilt)+.083*back;
  // La cuillère pivote dans l’axe du manche. La portion glisse sur le
  // bord puis tombe en un bloc sous l’effet de son poids.
  utensil.position.set(x,y,-.041-.183*back);
  utensil.rotation.set(angle,-.084+.071*back,.05,'YXZ');
  trace.visible=!sticky&&land>.41;
  const free=sticky?0:fall;
  const shift=sticky?.018*tilt:.146*smooth((t-1.48)/.285);
  const pivot=utensil.localToWorld(vec(0,.01,shift));
  deck.worldToLocal(pivot);
  mound.position.set(pivot.x*(1-free)-.154*free,
   pivot.y+(.124-pivot.y)*free*free,pivot.z*(1-free)+.081*free);
  mound.rotation.set(angle*(1-free),0,.05*(1-free));
  const flatten=sin(PI*land)*.175+.146*land;
  mound.scale.set(1+.36*flatten,1-flatten,1+.32*flatten);
  mound.position.y-=.029*flatten;
  dropShadow.position.set(mound.position.x,.096,mound.position.z);
  dropShadow.material.opacity=.196+.299*free;
  drip.visible=sticky&&tilt>.55&&t<2.376;
  if(drip.visible)drip.position.set(x,pivot.y-.1-.273*clamp((t-1.787)/.414)**2,pivot.z+.044);
  hand.place(utensil.localToWorld(vec(.686,.053,-.006)),{size:.371,angle:1.174-.17*tilt,grip:.976,point:.444,tilt:-.353-.196*tilt,roll:.396+.316*tilt,camera:camera.quaternion});
 }
}
function dessert({deck,deps,counter,mat,fabric,hands,spoon,pottery,horizontal,label,vec,look}){
 const {group,cyl,ball,shade,batch}=deps;
 counter();mat();fabric(1.006,.196);
 const spoon2=spoon(deck);spoon2.rotation.y=-PI/2-.117;spoon2.scale.setScalar(.626);
 spoon2.position.set(.888,.136,-.116);
 const pots=[-1,1].map((s,i)=>{
  const cup=group(deck,s*.345,.056,0),color=i?0x344c89:0x14776b;
  pottery(cup,0xfffcf0,[[0,0],[.184,0],[.208,.024],[.252,.34],[.263,.345],[.258,.358],[.231,.347],[.193,.036],[0,.032]]);
  horizontal(cup,color,0,.354,0,.249,.011);
  horizontal(cup,color,0,.075,0,.216,.009);
  for(let j=0;j<20;j++){
   const a=j*PI*.1;
   ball(cup,color,.218*sin(a),.115,.218*cos(a),.009,.013,.009)
  }
  if(i){
   cyl(cup,0xffdf83,0,.114,0,.211,.144,.184);
   ball(cup,0xffdf86,0,.183,0,.21,.019,.204);
   ball(cup,0xffedb5,-.076,.204,.023,.082,.009,.026).rotation.y=-.443;
   horizontal(cup,0xeeae4c,0,.199,0,.213,.008)
  }else{
   ball(cup,0xffe0a1,-.078,.034,.027,.077,.006,.02).rotation.y=.754;
   ball(cup,0xffe0a1,.077,.034,-.04,.045,.006,.031)
  }
  batch(cup);
  const marker=label(deck,.345*s,.055,.448,.549,.156,i?'½ pot pris':'1 pot pris','#fff',i?'#344c89':'#14776b');
  const shadow=shade(deck,s*.341,.054,.021,.862,.843,.58);
  return {cup,shadow,marker,s}
 });
 return function frame(camera,t){
  const move=smooth(t/.861);
  look(camera,0,.223,.031,1.861-.537*move,2.127-.34*move,-.258+.371*move,.553+.425*move);
  pots.forEach(({cup,shadow,s,marker},i)=>{
   const hand=i?hands.right:hands.left;
   const lift=smooth((t-.23-i*.679)/.51)-smooth((t-1.665-i*.417)/.553);
   const clear=smooth((t-2.231-i*.264)/.575);
   cup.position.set(.345*s,.056+.097*lift,-.041*lift);
   cup.rotation.set(.43*lift,0,-.137*lift*s);
   marker.visible=t>1.059+.566*i;
   shadow.material.opacity=.58-.365*lift;
   if(clear>.982){hand.hide();return}
   hand.place(cup.localToWorld(vec((.235+.794*clear)*s,.246-.207*clear,.062+.546*clear)),{size:.33,angle:1.05*s,grip:.847-.411*clear,tilt:-.619,point:.22,roll:s*.67,camera:camera.quaternion})
  })
 }
}
function tumbler({deck,deps,counter,mat,fabric,hands,pottery,horizontal,vec,look}){
 const {group,cyl,pipe,shade,batch,ball,box}=deps;
 counter();mat(0xe4f1d0,0x317a6f);fabric(-1.047,.082,0x206d89);
 const mug=group(deck);
 const ink=0x125272,sea=0x238493;
 pottery(mug,0xfffcf8,[[0,0],[.209,0],[.24,.037],[.264,.531],[.271,.539],[.269,.554],[.249,.565],[.238,.545],[.214,.054],[0,.049]]);
 horizontal(mug,sea,0,.554,0,.254,.014);
 horizontal(mug,ink,0,.048,0,.232,.014);
 horizontal(mug,0xf4bc5e,0,.465,0,.259,.009);
 cyl(mug,0x74c9db,0,.188,0,.222,.245,.21);
 const liquid=ball(mug,0x88d8e6,0,.311,0,.224,.009,.224);
 const highlight=ball(mug,0xd4f8fc,-.081,.32,.052,.054,.003,.013);
 for(const d of [-1,1]){
  pipe(mug,sea,[[.238*d,.426,0],[.39*d,.446,0],[.469*d,.383,0],[.472*d,.187,0],[.405*d,.098,0],[.229*d,.116,0]],.041);
  pipe(mug,ink,[[.458*d,.398,0],[.475*d,.338,0],[.47*d,.192,0],[.449*d,.149,0]],.044)
 }
 for(let i=0;i<5;i++){
  const y=.135+i*.062;
  box(mug,ink,-.02,y,.245+.047*(y-.084),i%2?.054:.108,.012,.007)
 }
 batch(mug,liquid,highlight);
 const shadow=shade(deck,0,.056,0,.988,.906,.51);
 const tracks=group(deck,.968,.067,.24);
 box(tracks,0xe4dbb8,0,0,0,.342,.023,.541,.01);
 box(tracks,0xfffaeb,0,.024,0,.342,.035,.532,.01);
 for(let i=0;i<=6;i++){
  box(tracks,0x66869b,.042*i-.126,.044,0,.003,.002,.25);
  box(tracks,0x66869b,0,.044,.042*i-.126,.25,.002,.003)
 }
 for(let [x,z] of [[1,2],[4,2],[2,5],[0,4],[4,1]])box(tracks,0x456783,.042*x-.105,.045,.042*z-.105,.042,.002,.042);
 box(tracks,0x1d7080,0,.044,-.188,.264,.006,.053);
 tracks.rotation.y=-.123;batch(tracks);
 return function frame(camera,t){
  const u=smooth((t-.168)/1.414),lower=smooth((t-1.159)/.798),clear=smooth((t-2.151)/.84);
  const x=-.22+.235*u,z=-.497+.59*u;
  look(camera,x*.737,.263,z*.626,1.959-.537*u,2.346-.622*u,-.374+.422*u,.503+.375*u);
  mug.position.set(x,.053+.166*(1-lower)+.04*sin(PI*u),z);
  mug.rotation.y=-.598*(1-u);
  liquid.rotation.x=highlight.rotation.x=.066*sin(13*t)*(1-smooth((t-1.37)/1.146));
  shadow.position.set(x,.055,z);shadow.material.opacity=.215+.376*lower;
  for(let i=0;i<2;i++){
   const h=i?hands.right:hands.left,s=i?1:-1;
   if(clear>.979){h.hide();continue}
   h.place(mug.localToWorld(vec((.472+.595*clear)*s,.303-.234*clear,.01+.576*clear)),{size:.374,angle:.914*s,grip:.89-.625*clear,point:.38,roll:.763*s,tilt:-.671,camera:camera.quaternion})
  }
 }
}
function digitalScale({deck,deps,ink,teal,counter,horizontal,look}){
 const {T,box,cyl,group,plane,paint,shade,batch}=deps;
 counter(0xe7be96);
 const scale=group(deck,0,.007,0);
 shade(deck,0,.004,.021,3.187,2.87,.47);
 box(scale,ink,0,.086,0,1.929,.127,1.826,.061);
 box(scale,0xe9f6f7,0,.152,0,1.895,.072,1.784,.036);
 box(scale,0x44748a,0,.189,-.569,1.049,.021,.449,.011);
 const display=paint(646,230,()=>{});
 plane(scale,display,0,.201,-.571,.988,.398).rotation.x=-PI/2;
 for(let s of [-1,1]){
  for(let i=0;i<=20;i++){
   const z=.814-i*.069;
   box(scale,0xd1e4e6,.62*s,.189,z,z<-.26?.133:.593,.005,.018)
  }
  box(scale,teal,.29*s,.19,.321,.031,.01,.535,.004);
  for(let i of [-1,1])box(scale,teal,.292*s,.19,.322+i*.252,.086,.01,.029,.005);
 }
 batch(scale);
 const feet=[-1,1].map(s=>{
  // Chaussettes antidérapantes et bas du pantalon dans la vue d’Alice.
  const leg=group(deck);
  const foot=group(leg);
  const verts=[
   [-.588,.124,.022,.018],[-.562,.117,.146,.069],[-.464,.122,.22,.11],
   [-.286,.124,.235,.122],[-.19,.132,.224,.127],[-.007,.161,.191,.144],
   [.164,.191,.184,.174],[.358,.204,.188,.196],[.469,.199,.158,.165],[.502,.172,.105,.112],[.528,.142,.023,.024]];
  const pts=[],index=[],n=24;
  for(const [j,[z,y,r,h]] of verts.entries()){
   for(let i=0;i<n;i++){
    const a=2*PI*i/n;
    pts.push(r*cos(a)+s*.051*z,max(.003,y+h*sin(a)),z);
    const k=j*n+i,m=j*n+(i+1)%n;
    if(j)index.push(k-n,m-n,k,m-n,m,k)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
  const sock=new T.Mesh(geo,new T.MeshLambertMaterial({color:0x516e8f}));
  sock.castShadow=sock.receiveShadow=true;foot.add(sock);
  cyl(foot,0x516e8f,0,.313,.288,.169,.418,.186).rotation.x=.296;
  for(let i=0;i<2;i++)horizontal(foot,0xafddde,0,.371+.05*i,.315+.009*i,.17,.012).rotation.x=-PI/2+.299;
  const trouser=group(leg,0,.468,.321);
  trouser.rotation.x=.541;
  cyl(trouser,0x263e59,0,1.063,0,.327,2.13,.221);
  cyl(trouser,0x3f5572,0,.049,0,.221,.104,.23);
  batch(leg);
  return {leg,s,shadow:shade(deck,0,.201,0,.736,1.448,.43)}
 });
 const g=display.map.image.getContext('2d');
 let last='';
 function digits(value){
  if(last===value)return;
  last=value;g.fillStyle='#ccdfcf';g.fillRect(0,0,646,230);
  g.fillStyle='#162d33';g.font='bold 171px monospace';g.textAlign='right';g.textBaseline='middle';
  g.fillText(value,490,123,459);
  g.font='bold 67px Arial';g.fillText('kg',608,152);
  delete display.map.userData.bytes;display.map.needsUpdate=true
 }
 return function frame(camera,t,data){
  const move=smooth((t-1.162)/1.217);
  look(camera,0,.221,-.018-.475*move,2.933-1.556*move,2.468-.472*move,.028*(1-move),1.396-.243*move);
  feet.forEach(({leg,s,shadow},i)=>{
   const u=smooth((t-.101-.816*i)/.765);
   const lift=sin(PI*u);
   leg.position.set(s*(.513+.141*(1-u)),.201*u+.259*lift,.271+1.489*(1-u));
   leg.rotation.set(.16*lift,-.066*s,0);
   shadow.position.set(leg.position.x,.201,leg.position.z-.047);shadow.visible=u>.68;shadow.material.opacity=u*.504;
  });
  digits(t<.768?'0,0':t<1.824?'– – –':data.weight);
 }
}
function glucometer({deck,deps,counter,mat,fabric,hands,vec,look,ink}){
 const {group,cyl,box,batch,ring,shade,plane,paint}=deps;
 counter();mat(0xc8e1e6,0x4599aa);fabric(-1.061,.048,0xffffff);
 const reader=group(deck);
 const shell=group(reader);
 box(shell,ink,0,0,0,.699,1.079,.217,.105);
 box(shell,0x1d7f98,0,0,.02,.69,1.045,.196,.097);
 box(shell,0xd7e9ef,0,.099,.114,.608,.692,.051,.025);
 box(shell,ink,0,.086,.14,.568,.616,.026,.013);
 const display=paint(480,514,()=>{});
 plane(shell,display,0,.087,.155,.53,.582);
 box(shell,ink,0,-.526,.027,.221,.038,.089,.009);
 box(shell,0xfcf7ed,0,-.643,.044,.133,.211,.022,.003);
 box(shell,0x458cb2,0,-.599,.063,.135,.037,.016,.004);
 box(shell,0xc3d1c9,0,-.716,.06,.114,.068,.015,.006);
 box(shell,0x87283a,0,-.731,.064,.019,.043,.015);
 for(let i of [-1,0,1]){
  const h=i?.047:.079;
  cyl(shell,0xf5ede0,i*.179,-.358,.116,h,.025).rotation.x=PI/2;
  if(i)box(shell,0x266385,i*.179,-.358,.133,.051,.009,.006);
  if(i>0)box(shell,0x266385,i*.179,-.358,.133,.009,.051,.006);
  if(!i)ring(shell,0x266385,0,-.359,.13,.041,.007)
 }
 batch(shell);
 const shadow=shade(deck,0,.053,.039,1.33,1.748,.63);
 const g=display.map.image.getContext('2d');
 let last='';
 function digits(value){
  if(last===value)return;
  last=value;g.fillStyle='#def1ee';g.fillRect(0,0,480,514);
  g.fillStyle='#124354';g.fillRect(0,0,480,102);
  g.font='bold 62px Arial';g.fillStyle='#fff';g.fillText('Glycémie',42,72);
  g.fillStyle='#142d3e';g.textAlign='right';g.textBaseline='middle';
  g.font='bold 149px Arial';g.fillText(value,433,267,402);
  g.font='bold 76px Arial';g.fillText('g/L',435,422);
  g.textAlign='left';g.textBaseline='alphabetic';
  delete display.map.userData.bytes;display.map.needsUpdate=true
 }
 return function frame(camera,t,data){
  const u=smooth(t/1.29),q=smooth((t-.3)/1.282);
  reader.position.set(.079*(1-u),.235+.602*u,-.146+.102*q);
  reader.rotation.set(-1.512+.769*u,-.124+.219*u,.366-.442*q,'YXZ');
  look(camera,0,.229+.514*u,-.064,2.249-.514*q,1.859-.387*q,.136,.756);
  shadow.material.opacity=.623-.306*u;
  digits(t<1.01?'· · ·':data.value);
  for(const [j,h] of [hands.left,hands.right].entries()){
   const side=j?1:-1,off=j?smooth((t-1.511)/.716):0;
   if(off>.982){h.hide();continue}
   h.place(reader.localToWorld(vec(side*(.297+.876*off),-.132-.552*off,.144+.11*off)),{size:.487,angle:side*.653,roll:side*1.772,point:.105,grip:.253-.143*off,tilt:-.656,anchor:'thumb',camera:camera.quaternion})
  }
 }
}
const views={cuillere:puree,complement:dessert,gobelet:tumbler,poids:digitalScale,glucose:glucometer};
export function mealTools(deps,parent,hands){
 const tools={};
 let active;
 function enter(data){
  if(active)active.deck.visible=false;
  active=null;
  if(!data||!views[data.role])return;
  if(!tools[data.role]){
   const setup=worktop(deps,parent,hands);
   tools[data.role]={deck:setup.deck,frame:views[data.role](setup)}
  }
  active=tools[data.role];active.deck.visible=true
 }
 return {enter,frame:(camera,t,data)=>active?.frame(camera,t,data)}
}
